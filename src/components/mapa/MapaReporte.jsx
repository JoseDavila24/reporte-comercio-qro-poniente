import { useEffect, useMemo, useRef } from 'react'
import L from 'leaflet'
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Popup, LayersControl, ScaleControl, useMap } from 'react-leaflet'
import { infoOrganizacion, infoTipo, CAPAS_POLIGONO } from '../../utils/coloresOrganizaciones'
import { DATOS, tieneIncidencia, normalizarIncidencia } from '../../utils/indicadores'

const MAPAS_BASE = [
  {
    nombre: 'Calles',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
  {
    nombre: 'Satélite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri — Esri, Maxar, Earthstar Geographics',
  },
]

function estilo(feature, estado) {
  const p = feature.properties
  const t = infoTipo(p.tipo)
  const inactivo = p.estatus === 'cerrado'
  return {
    color:       t.color,
    fillColor:   t.color,
    weight:      estado === 'seleccion' ? 4 : estado === 'hover' ? 3 : 2,
    opacity:     inactivo && !estado ? 0.6 : 1,
    fillOpacity: estado === 'seleccion' ? 0.4 : estado === 'hover' ? 0.3 : inactivo ? 0.08 : 0.18,
    dashArray:   t.punteado ? '6 5' : inactivo ? '2 5' : null,
  }
}

function CapaPoligonos({ data, seleccion, onSeleccionar }) {
  const capaRef = useRef(null)
  const seleccionRef = useRef(seleccion)
  const onSeleccionarRef = useRef(onSeleccionar)

  // Reaplica estilos cuando cambia la selección (incluida la de otras capas)
  useEffect(() => {
    seleccionRef.current = seleccion
    onSeleccionarRef.current = onSeleccionar
    capaRef.current?.eachLayer(l => {
      const sel = l.feature === seleccion
      l.setStyle(estilo(l.feature, sel ? 'seleccion' : null))
      if (sel) l.bringToFront()
    })
  }, [seleccion, onSeleccionar])

  function onEachFeature(feature, layer) {
    if (feature.properties?.nombre) {
      layer.bindTooltip(feature.properties.nombre, { permanent: true, direction: 'center', className: 'etiqueta-poligono' })
    }
    layer.on({
      mouseover: e => { if (seleccionRef.current !== feature) e.target.setStyle(estilo(feature, 'hover')) },
      mouseout:  e => { if (seleccionRef.current !== feature) e.target.setStyle(estilo(feature, null)) },
      click:     () => onSeleccionarRef.current(feature),
    })
  }

  return <GeoJSON ref={capaRef} data={data} style={f => estilo(f, f === seleccion ? 'seleccion' : null)} onEachFeature={onEachFeature} />
}

// Por debajo de este zoom las etiquetas de los polígonos se enciman
const ZOOM_ETIQUETAS = 17

function ControlVista({ limites, seleccion, vistaGeneral }) {
  const map = useMap()

  useEffect(() => {
    const actualizar = () => map.getContainer().classList.toggle('sin-etiquetas', map.getZoom() < ZOOM_ETIQUETAS)
    actualizar()
    map.on('zoomend', actualizar)
    return () => map.off('zoomend', actualizar)
  }, [map])

  useEffect(() => {
    map.fitBounds(limites, { padding: [24, 24] })
  }, [map, limites, vistaGeneral])

  useEffect(() => {
    if (!seleccion || seleccion.geometry?.type === 'Point') return
    const movil = window.innerWidth < 768
    map.flyToBounds(L.geoJSON(seleccion).getBounds(), {
      paddingTopLeft: [40, 40],
      paddingBottomRight: [40, movil ? window.innerHeight * 0.72 : 40],
      maxZoom: 18,
      duration: 0.6,
    })
  }, [map, seleccion])

  return null
}

function PopupPuesto({ p, color, org }) {
  return (
    <div className="text-xs leading-relaxed min-w-[170px]">
      <p className="font-semibold text-sm text-slate-900">{p.giro || 'Sin giro registrado'}</p>
      <p className="text-slate-500 mb-1.5">{p.nombre}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5">
        <dt className="text-slate-500">Organización</dt>
        <dd className="flex items-center gap-1">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />{org}
        </dd>
        {p.horario && <><dt className="text-slate-500">Horario</dt><dd>{p.horario}</dd></>}
        {p.dias && <><dt className="text-slate-500">Días</dt><dd>{p.dias}</dd></>}
      </dl>
      {tieneIncidencia({ properties: p }) && (
        <p className="mt-1.5 rounded bg-red-50 px-1.5 py-1 font-medium text-red-800">
          Incidencia: {normalizarIncidencia(p.denuncia)}
        </p>
      )}
    </div>
  )
}

export default function MapaReporte({ seleccion, onSeleccionar, filtros, vistaGeneral }) {
  const limites = useMemo(() => L.geoJSON({
    type: 'FeatureCollection',
    features: Object.values(DATOS).flatMap(d => d.features),
  }).getBounds(), [])

  const puestos = DATOS.puestos.features.filter(f =>
    filtros.organizaciones.has(f.properties.organizacion || 'Desconocido')
    && (!filtros.soloIncidencias || tieneIncidencia(f)),
  )

  return (
    <MapContainer center={limites.getCenter()} zoom={16} className="h-full w-full" scrollWheelZoom>
      <LayersControl position="topright">
        {MAPAS_BASE.map((m, i) => (
          <LayersControl.BaseLayer key={m.nombre} name={m.nombre} checked={i === 0}>
            <TileLayer url={m.url} attribution={m.attribution} maxZoom={20} maxNativeZoom={19} />
          </LayersControl.BaseLayer>
        ))}
      </LayersControl>
      <ScaleControl position="bottomleft" imperial={false} />
      <ControlVista limites={limites} seleccion={seleccion} vistaGeneral={vistaGeneral} />

      {CAPAS_POLIGONO.filter(c => filtros.capas[c.id]).map(c => (
        <CapaPoligonos key={c.id} data={DATOS[c.id]} seleccion={seleccion} onSeleccionar={onSeleccionar} />
      ))}

      {filtros.capas.puestos && puestos.map(f => {
        const [lng, lat] = f.geometry.coordinates
        const org = infoOrganizacion(f.properties.organizacion)
        const incidencia = tieneIncidencia(f)
        return (
          <CircleMarker
            key={f.id ?? `${lat},${lng}`}
            center={[lat, lng]}
            radius={incidencia ? 7 : 6}
            pathOptions={{
              color:       incidencia ? '#0f172a' : '#ffffff',
              weight:      incidencia ? 2.5 : 1.5,
              fillColor:   org.color,
              fillOpacity: 0.9,
            }}
          >
            <Popup><PopupPuesto p={f.properties} color={org.color} org={org.nombre} /></Popup>
          </CircleMarker>
        )
      })}
    </MapContainer>
  )
}
