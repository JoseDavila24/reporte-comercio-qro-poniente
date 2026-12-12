import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { MapContainer, TileLayer, GeoJSON, Marker, Tooltip, LayersControl, ScaleControl, useMap, useMapEvents } from 'react-leaflet'
import { POLIGONOS, PUESTOS } from '../../data'
import { CAPAS_POLIGONO, capaVisualDe, organizacionDe } from '../../utils/catalogos'
import { estaHabilitado, tieneIncidencia } from '../../utils/indicadores'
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

// Encuadre que abarca todos los elementos del reporte
const LIMITES = L.geoJSON({
  type: 'FeatureCollection',
  features: [...Object.values(POLIGONOS).flat(), ...PUESTOS],
}).getBounds()
const MARGEN_ENCUADRE = { padding: [24, 24] }

// Por debajo de este zoom las etiquetas de los polígonos se enciman
const ZOOM_ETIQUETAS = 17
const ZOOM_SELECCION = 18
const DURACION_VUELO = 0.6

// Fracción de la pantalla que cubre el panel expandido en móvil (h-[72dvh] en PanelLateral)
const PANEL_MOVIL = 0.72
// Panel como hoja inferior: pantalla angosta, salvo teléfono acostado (variante `horizontal` en index.css)
const esMovil = () => window.innerWidth < 768 && !(window.innerWidth > window.innerHeight && window.innerHeight <= 500)

const TAM_ICONO = 26
const TAM_ICONO_SELECCIONADO = 34

function estiloPoligono(feature, estado) {
  const { color, punteado } = capaVisualDe(feature)
  return {
    color,
    fillColor:   color,
    weight:      estado === 'seleccion' ? 4 : estado === 'hover' ? 3 : 2,
    fillOpacity: estado === 'seleccion' ? 0.4 : estado === 'hover' ? 0.3 : 0.18,
    dashArray:   punteado ? '6 5' : null,
  }
}

function CapaPoligonos({ data, seleccion, onSeleccionar }) {
  const capaRef = useRef(null)
  // Los manejadores de Leaflet se registran una sola vez; leen los valores actuales por ref
  const seleccionRef = useRef(seleccion)
  const onSeleccionarRef = useRef(onSeleccionar)

  useEffect(() => {
    seleccionRef.current = seleccion
    onSeleccionarRef.current = onSeleccionar
    capaRef.current?.eachLayer(capa => {
      const seleccionada = capa.feature === seleccion
      capa.setStyle(estiloPoligono(capa.feature, seleccionada ? 'seleccion' : null))
      if (seleccionada) capa.bringToFront()
    })
  }, [seleccion, onSeleccionar])

  function onEachFeature(feature, capa) {
    capa.bindTooltip(feature.properties.nombre, { permanent: true, direction: 'center', className: 'etiqueta-poligono' })
    capa.on({
      mouseover: () => { if (seleccionRef.current !== feature) capa.setStyle(estiloPoligono(feature, 'hover')) },
      mouseout:  () => { if (seleccionRef.current !== feature) capa.setStyle(estiloPoligono(feature, null)) },
      click:     () => onSeleccionarRef.current(feature),
    })
  }

  return (
    <GeoJSON
      ref={capaRef}
      data={data}
      style={f => estiloPoligono(f, f === seleccion ? 'seleccion' : null)}
      onEachFeature={onEachFeature}
      // El clic en un polígono no llega al mapa (que contrae el panel en móvil)
      bubblingMouseEvents={false}
    />
  )
}

/** Oculta las etiquetas de los polígonos cuando el zoom es bajo. */
function EtiquetasSegunZoom() {
  const map = useMap()
  useEffect(() => {
    const actualizar = () => map.getContainer().classList.toggle('sin-etiquetas', map.getZoom() < ZOOM_ETIQUETAS)
    actualizar()
    map.on('zoomend', actualizar)
    return () => map.off('zoomend', actualizar)
  }, [map])
  return null
}

/** Centra el mapa en el elemento seleccionado, dejando libre la zona que tapa el panel en móvil. */
function SeguirSeleccion({ seleccion }) {
  const map = useMap()
  useEffect(() => {
    if (!seleccion) return
    const movil = esMovil()

    if (seleccion.geometry.type === 'Point') {
      const [lng, lat] = seleccion.geometry.coordinates
      const zoom = Math.max(map.getZoom(), ZOOM_SELECCION)
      const desplazamiento = movil ? window.innerHeight * PANEL_MOVIL / 2 : 0
      const centro = map.unproject(map.project([lat, lng], zoom).add([0, desplazamiento]), zoom)
      map.flyTo(centro, zoom, { duration: DURACION_VUELO })
      return
    }

    map.flyToBounds(L.geoJSON(seleccion).getBounds(), {
      paddingTopLeft: [40, 40],
      paddingBottomRight: [40, movil ? window.innerHeight * PANEL_MOVIL : 40],
      maxZoom: ZOOM_SELECCION,
      duration: DURACION_VUELO,
    })
  }, [map, seleccion])
  return null
}

/** En móvil, tocar el mapa contrae el panel para dejarlo a la vista. */
function AlTocarMapa({ onTocar }) {
  useMapEvents({ click: onTocar })
  return null
}

// Un ícono por combinación de opciones, para no recrearlos en cada render
const cacheIconos = new Map()
function iconoPuesto(opciones) {
  const clave = JSON.stringify(opciones)
  if (!cacheIconos.has(clave)) {
    const tam = opciones.seleccionado ? TAM_ICONO_SELECCIONADO : TAM_ICONO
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
  const { giro } = feature.properties
  const habilitado = estaHabilitado(feature)
  const icono = iconoPuesto({
    color: organizacionDe(feature).color,
    habilitado,
    incidencia: tieneIncidencia(feature),
    seleccionado,
  })

  return (
    <Marker
      position={[lat, lng]}
      icon={icono}
      // Los deshabilitados quedan debajo de los habilitados; el seleccionado, encima de todos
      zIndexOffset={seleccionado ? 1000 : habilitado ? 0 : -500}
      eventHandlers={{ click: () => onSeleccionar(feature) }}
    >
      <Tooltip direction="top" offset={[0, -14]}>
        <span className="font-medium">{giro}</span>
        {!habilitado && <span className="text-slate-500"> · deshabilitado</span>}
      </Tooltip>
    </Marker>
  )
}

function puestoVisible(puesto, filtros) {
  const { habilitados, deshabilitados, soloIncidencias, organizaciones } = filtros
  if (!organizaciones.has(organizacionDe(puesto).id)) return false
  if (!estaHabilitado(puesto)) return deshabilitados
  return habilitados && (!soloIncidencias || tieneIncidencia(puesto))
}

export default function MapaReporte({ seleccion, onSeleccionar, onLimpiarSeleccion, onTocarMapa, filtros }) {
  const [mapa, setMapa] = useState(null)

  function vistaGeneral() {
    onLimpiarSeleccion()
    mapa?.flyToBounds(LIMITES, { ...MARGEN_ENCUADRE, duration: DURACION_VUELO })
  }

  // `isolate` contiene los z-index de Leaflet para que no se encimen al panel móvil
  return (
    <div className="relative isolate h-full">
      <MapContainer ref={setMapa} bounds={LIMITES} boundsOptions={MARGEN_ENCUADRE} className="h-full w-full">
        <LayersControl position="topright">
          {MAPAS_BASE.map((m, i) => (
            <LayersControl.BaseLayer key={m.nombre} name={m.nombre} checked={i === 0}>
              <TileLayer url={m.url} attribution={m.attribution} maxZoom={20} maxNativeZoom={19} />
            </LayersControl.BaseLayer>
          ))}
        </LayersControl>
        <ScaleControl position="bottomleft" imperial={false} />
        <EtiquetasSegunZoom />
        <SeguirSeleccion seleccion={seleccion} />
        <AlTocarMapa onTocar={onTocarMapa} />

        {CAPAS_POLIGONO.filter(c => filtros.poligonos[c.id]).map(c => (
          <CapaPoligonos key={c.id} data={POLIGONOS[c.id]} seleccion={seleccion} onSeleccionar={onSeleccionar} />
        ))}

        {PUESTOS.filter(f => puestoVisible(f, filtros.puestos)).map(f => (
          <MarcadorPuesto key={f.id ?? f.geometry.coordinates.join()} feature={f} seleccionado={f === seleccion} onSeleccionar={onSeleccionar} />
        ))}
      </MapContainer>

      <button
        type="button"
        onClick={vistaGeneral}
        className="absolute top-[10px] left-[54px] z-[1000] rounded border-2 border-black/20 bg-white bg-clip-padding px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer print:hidden"
      >
        Vista general
      </button>
    </div>
  )
}
