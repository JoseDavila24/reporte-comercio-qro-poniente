import ResumenEjecutivo from './ResumenEjecutivo'
import FichaPoligono from './FichaPoligono'
import FichaPuesto from './FichaPuesto'
import PanelCapas from './PanelCapas'
import PanelCortes from './PanelCortes'

const PESTANAS = [
  { id: 'resumen', etiqueta: 'Resumen' },
  { id: 'ficha',   etiqueta: 'Ficha' },
  { id: 'capas',   etiqueta: 'Capas' },
  { id: 'cortes',  etiqueta: 'Cortes' },
]

function Contenido({ pestana, seleccion, onSeleccionar, onCerrarFicha, filtros, setFiltros, corte, setCorte }) {
  if (pestana === 'ficha' && seleccion) {
    return seleccion.geometry.type === 'Point'
      ? <FichaPuesto feature={seleccion} onCerrar={onCerrarFicha} />
      : <FichaPoligono feature={seleccion} onCerrar={onCerrarFicha} />
  }
  if (pestana === 'capas') return <PanelCapas filtros={filtros} setFiltros={setFiltros} />
  if (pestana === 'cortes') return <PanelCortes corte={corte} setCorte={setCorte} onSeleccionar={onSeleccionar} />
  return <ResumenEjecutivo onSeleccionar={onSeleccionar} />
}

export default function PanelLateral({ pestana, setPestana, expandido, setExpandido, ...props }) {
  return (
    <aside
      className={[
        'bg-white flex flex-col overflow-hidden z-[1000] border-slate-200',
        // Móvil: hoja inferior. La altura expandida debe coincidir con PANEL_MOVIL en MapaReporte.
        'fixed bottom-0 left-0 right-0 rounded-t-xl shadow-[0_-4px_20px_rgba(15,23,42,0.15)] transition-[height] duration-300 ease-in-out',
        expandido ? 'h-[72vh]' : 'h-[6.5rem]',
        // Escritorio: columna fija
        'md:static md:rounded-none md:shadow-none md:border-r md:w-[400px] lg:w-[440px] md:flex-shrink-0 md:h-full md:transition-none',
        // Impresión: flujo normal a todo el ancho
        'print:static print:h-auto print:w-full print:border-0 print:shadow-none print:overflow-visible',
      ].join(' ')}
    >
      <button
        type="button"
        aria-label={expandido ? 'Contraer panel' : 'Expandir panel'}
        className="md:hidden flex-shrink-0 flex justify-center py-2 cursor-pointer print:hidden"
        onClick={() => setExpandido(v => !v)}
      >
        <span className="w-10 h-1 bg-slate-300 rounded-full" />
      </button>

      <nav className="flex-shrink-0 flex border-b border-slate-200 px-3 print:hidden" role="tablist">
        {PESTANAS.map(({ id, etiqueta }) => {
          const activa = pestana === id
          const deshabilitada = id === 'ficha' && !props.seleccion
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activa}
              disabled={deshabilitada}
              onClick={() => { setPestana(id); setExpandido(true) }}
              className={[
                'px-3 py-2.5 text-sm font-medium border-b-2 -mb-px cursor-pointer',
                'disabled:opacity-40 disabled:cursor-not-allowed',
                activa ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 enabled:hover:text-slate-800',
              ].join(' ')}
            >
              {etiqueta}
            </button>
          )
        })}
      </nav>

      <div className="flex-1 overflow-y-auto print:overflow-visible">
        <Contenido pestana={pestana} {...props} />
      </div>
    </aside>
  )
}
