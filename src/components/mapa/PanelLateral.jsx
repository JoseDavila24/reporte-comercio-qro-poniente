import ResumenEjecutivo from '../reporte/ResumenEjecutivo'
import FichaDetalle from '../reporte/FichaDetalle'
import FichaPuesto from '../reporte/FichaPuesto'
import PanelCapas from '../reporte/PanelCapas'

const PESTANAS = [
  { id: 'resumen', etiqueta: 'Resumen' },
  { id: 'ficha',   etiqueta: 'Ficha' },
  { id: 'capas',   etiqueta: 'Capas' },
]

export default function PanelLateral({
  pestana, setPestana, seleccion, onSeleccionar, onCerrarFicha,
  filtros, setFiltros, expandido, setExpandido,
}) {
  return (
    <aside
      className={[
        'bg-white flex flex-col overflow-hidden z-[1000] border-slate-200',
        // Móvil: hoja inferior
        'fixed bottom-0 left-0 right-0 rounded-t-xl shadow-[0_-4px_20px_rgba(15,23,42,0.15)] transition-[height] duration-300 ease-in-out',
        // Escritorio: columna fija
        'md:static md:rounded-none md:shadow-none md:border-r md:w-[400px] lg:w-[440px] md:flex-shrink-0 md:h-full md:transition-none',
        expandido ? 'h-[72vh]' : 'h-[6.5rem]',
        // Impresión: flujo normal a todo el ancho
        'print:static print:h-auto print:w-full print:border-0 print:shadow-none print:overflow-visible',
      ].join(' ')}
    >
      {/* Asa táctil (móvil) */}
      <button
        type="button"
        aria-label={expandido ? 'Contraer panel' : 'Expandir panel'}
        className="md:hidden flex-shrink-0 flex justify-center py-2 cursor-pointer print:hidden"
        onClick={() => setExpandido(v => !v)}
      >
        <span className="w-10 h-1 bg-slate-300 rounded-full" />
      </button>

      <nav className="flex-shrink-0 flex border-b border-slate-200 px-3 print:hidden" role="tablist">
        {PESTANAS.map(p => {
          const deshabilitada = p.id === 'ficha' && !seleccion
          const activa = pestana === p.id
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={activa}
              disabled={deshabilitada}
              onClick={() => { setPestana(p.id); setExpandido(true) }}
              className={[
                'px-3 py-2.5 text-sm font-medium border-b-2 -mb-px cursor-pointer',
                activa ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800',
                deshabilitada && 'opacity-40 cursor-not-allowed hover:text-slate-500',
              ].filter(Boolean).join(' ')}
            >
              {p.etiqueta}
            </button>
          )
        })}
      </nav>

      <div className="flex-1 overflow-y-auto print:overflow-visible">
        {pestana === 'ficha' && seleccion
          ? seleccion.geometry?.type === 'Point'
            ? <FichaPuesto feature={seleccion} onCerrar={onCerrarFicha} />
            : <FichaDetalle feature={seleccion} onCerrar={onCerrarFicha} />
          : pestana === 'capas'
            ? <PanelCapas filtros={filtros} setFiltros={setFiltros} />
            : <ResumenEjecutivo onSeleccionar={onSeleccionar} />}
      </div>
    </aside>
  )
}
