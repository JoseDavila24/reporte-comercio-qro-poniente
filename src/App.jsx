import { useCallback, useState } from 'react'
import Encabezado from './components/reporte/Encabezado'
import MapaReporte from './components/mapa/MapaReporte'
import PanelLateral from './components/mapa/PanelLateral'
import { ORGANIZACIONES, ORGANIZACION_DESCONOCIDA } from './utils/coloresOrganizaciones'

const FILTROS_INICIALES = {
  capas: { corredorPrincipal: true, tianguis: true, corredores: true, propuestas: true, puestos: true },
  organizaciones: new Set([...ORGANIZACIONES, ORGANIZACION_DESCONOCIDA].map(o => o.clave)),
  soloIncidencias: false,
  mostrarDeshabilitados: true,
}

export default function App() {
  const [seleccion, setSeleccion] = useState(null)
  const [pestana, setPestana] = useState('resumen')
  const [expandido, setExpandido] = useState(false)
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)
  const [vistaGeneral, setVistaGeneral] = useState(0)

  const seleccionar = useCallback(feature => {
    setSeleccion(feature)
    setPestana('ficha')
    setExpandido(true)
  }, [])

  const cerrarFicha = useCallback(() => {
    setSeleccion(null)
    setPestana('resumen')
  }, [])

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50 print:h-auto print:w-auto print:overflow-visible print:bg-white">
      <Encabezado />
      <div className="flex flex-1 min-h-0 print:flex-col">
        <PanelLateral
          pestana={pestana}
          setPestana={setPestana}
          seleccion={seleccion}
          onSeleccionar={seleccionar}
          onCerrarFicha={cerrarFicha}
          filtros={filtros}
          setFiltros={setFiltros}
          expandido={expandido}
          setExpandido={setExpandido}
        />
        <main className="flex-1 relative print:h-[160mm] print:flex-none print:break-before-page">
          <MapaReporte seleccion={seleccion} onSeleccionar={seleccionar} filtros={filtros} vistaGeneral={vistaGeneral} />
          <button
            type="button"
            onClick={() => { setSeleccion(null); setVistaGeneral(n => n + 1) }}
            className="absolute top-[10px] left-[54px] z-[1000] rounded border-2 border-black/20 bg-white bg-clip-padding px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer print:hidden"
          >
            Vista general
          </button>
        </main>
      </div>
    </div>
  )
}
