import { useEffect, useMemo, useRef } from 'react'
import L from 'leaflet'
import { MapContainer, TileLayer, GeoJSON, Marker, Tooltip, LayersControl, ScaleControl, useMap } from 'react-leaflet'
import { infoOrganizacion, infoTipo, CAPAS_POLIGONO } from '../../utils/coloresOrganizaciones'
import { DATOS, tieneIncidencia, estaHabilitado } from '../../utils/indicadores'
import { htmlIconoPuesto } from '../../utils/iconoPuesto'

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
    if (!seleccion) return
    const movil = window.innerWidth < 768
    if (seleccion.geometry?.type === 'Point') {
      const [lng, lat] = seleccion.geometry.coordinates
      const zoom = Math.max(map.getZoom(), 18)
      // En móvil el panel tapa la parte baja: se desplaza el centro hacia abajo
      const centro = movil
        ? map.unproject(map.project([lat, lng], zoom).add([0, window.innerHeight * 0.3]), zoom)
        : [lat, lng]
      map.flyTo(centro, zoom, { duration: 0.6 })
      return
    }
    map.flyToBounds(L.geoJSON(seleccion).getBounds(), {
      paddingTopLeft: [40, 40],
      paddingBottomRight: [40, movil ? window.innerHeight * 0.72 : 40],
      maxZoom: 18,
      duration: 0.6,
    })
  }, [map, seleccion])

  return null
}

// Se cachean los íconos para no recrearlos en cada render
const cacheIconos = new Map()
function iconoPuesto(opciones) {
  const clave = JSON.stringify(opciones)
  if (!cacheIconos.has(clave)) {
    const tam = opciones.seleccionado ? 34 : 26
    cacheIconos.set(clave, L.divIcon({
      html: htmlIconoPuesto({ ...opciones, tam }),
      className: 'marcador-puesto',
      iconSize: [tam, tam],
      iconAnchor: [tam / 2, tam / 2],
    }))
  }
  return cacheIconos.get(clave)
}

function MarcadorPuesto({ feature, seleccionado, onSeleccionar }) {
  const [lng, lat] = feature.geometry.coordinates
  const p = feature.properties
  const habilitado = estaHabilitado(feature)
  const org = infoOrganizacion(p.organizacion)
  return (
    <Marker
      position={[lat, lng]}
      icon={iconoPuesto({ color: org.color, habilitado, incidencia: tieneIncidencia(feature), seleccionado })}
      zIndexOffset={seleccionado ? 1000 : habilitado ? 0 : -500}
      eventHandlers={{ click: () => onSeleccionar(feature) }}
      keyboard
      title={p.giro}
    >
      <Tooltip direction="top" offset={[0, -14]}>
        <span className="font-medium">{p.giro || p.nombre}</span>
        {!habilitado && <span className="text-slate-500"> · deshabilitado</span>}
      </Tooltip>
    </Marker>
  )
}

export default function MapaReporte({ seleccion, onSeleccionar, filtros, vistaGeneral }) {
  const limites = useMemo(() => L.geoJSON({
    type: 'FeatureCollection',
    features: Object.values(DATOS).flatMap(d => d.features),
  }).getBounds(), [])

  const puestos = DATOS.puestos.features.filter(f => {
    if (!filtros.organizaciones.has(f.properties.organizacion || 'Desconocido')) return false
    if (!estaHabilitado(f)) return filtros.mostrarDeshabilitados
    return !filtros.soloIncidencias || tieneIncidencia(f)
  })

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

      {filtros.capas.puestos && puestos.map(f => (
        <MarcadorPuesto key={f.id ?? f.geometry.coordinates.join(',')} feature={f} seleccionado={f === seleccion} onSeleccionar={onSeleccionar} />
      ))}
    </MapContainer>
  )
}
