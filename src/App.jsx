import { useCallback, useState } from 'react'
import Encabezado from './components/Encabezado'
import MapaReporte from './components/mapa/MapaReporte'
import PanelLateral from './components/panel/PanelLateral'
import { CAPAS_POLIGONO, OPCIONES_ORGANIZACION } from './utils/catalogos'

const FILTROS_INICIALES = {
  poligonos: Object.fromEntries(CAPAS_POLIGONO.map(c => [c.id, true])),
  puestos: {
    habilitados:     true,
    deshabilitados:  true,
    soloIncidencias: false,
    organizaciones:  new Set(OPCIONES_ORGANIZACION.map(o => o.id)),
  },
}

export default function App() {
  const [seleccion, setSeleccion] = useState(null)
  const [pestana, setPestana] = useState('resumen')
  const [expandido, setExpandido] = useState(false)
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)
  // Corte anterior cargado para comparar; vive aquí para conservarse al cambiar de pestaña
  const [corte, setCorte] = useState(null)

  const seleccionar = useCallback(feature => {
    setSeleccion(feature)
    setPestana('ficha')
    setExpandido(true)
  }, [])

  const limpiarSeleccion = useCallback(() => {
    setSeleccion(null)
    setPestana(actual => (actual === 'ficha' ? 'resumen' : actual))
  }, [])

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50 print:h-auto print:w-auto print:overflow-visible print:bg-white">
      <Encabezado />
      <div className="flex flex-1 min-h-0 print:flex-col">
        <PanelLateral
          pestana={pestana}
          setPestana={setPestana}
          expandido={expandido}
          setExpandido={setExpandido}
          seleccion={seleccion}
          onSeleccionar={seleccionar}
          onCerrarFicha={limpiarSeleccion}
          filtros={filtros}
          setFiltros={setFiltros}
          corte={corte}
          setCorte={setCorte}
        />
        <main className="flex-1 print:h-[160mm] print:flex-none print:break-before-page">
          <MapaReporte
            seleccion={seleccion}
            onSeleccionar={seleccionar}
            onLimpiarSeleccion={limpiarSeleccion}
            filtros={filtros}
          />
        </main>
      </div>
    </div>
  )
}
