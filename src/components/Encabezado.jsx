import { REPORTE } from '../data'
import { descargarCaptura } from '../utils/captura'

const CLASE_BOTON = 'hidden md:inline-flex items-center gap-2 rounded-md border border-slate-600 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-800 cursor-pointer print:hidden'

export default function Encabezado() {
  const meta = [
    REPORTE.fecha_corte && ['Fecha de corte', REPORTE.fecha_corte],
    REPORTE.elaboro    && ['Elaboró', REPORTE.elaboro],
  ].filter(Boolean)

  return (
    <header className="flex-shrink-0 bg-slate-900 text-white border-b-4 border-slate-700 print:bg-white print:text-slate-900 print:border-slate-900 print:border-b-2">
      <div className="flex items-center justify-between gap-4 px-4 md:px-6 py-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 print:text-slate-600">
            {REPORTE.tipo_documento} · {REPORTE.municipio}
          </p>
          <h1 className="text-base md:text-lg font-semibold leading-tight truncate">
            {REPORTE.titulo}
            <span className="font-normal text-slate-300 print:text-slate-600"> — {REPORTE.zona}</span>
          </h1>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          {meta.length > 0 && (
            <dl className="hidden lg:flex gap-5 mr-2 text-xs print:flex">
              {meta.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-slate-400 print:text-slate-600">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          <button type="button" onClick={descargarCaptura} className={CLASE_BOTON}>
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" />
            </svg>
            Descargar datos
          </button>
          <button type="button" onClick={() => window.print()} className={CLASE_BOTON}>
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9V2h12v7" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" />
            </svg>
            Imprimir / PDF
          </button>
        </div>
      </div>
    </header>
  )
}
