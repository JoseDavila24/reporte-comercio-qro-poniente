// Piezas de interfaz compartidas por las vistas del panel.

export function Seccion({ titulo, nota, children }) {
  return (
    <section className="px-5 py-4 border-b border-slate-200 break-inside-avoid">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">{titulo}</h3>
      {nota && <p className="mt-1 text-xs text-slate-500 leading-snug">{nota}</p>}
      <div className="mt-3">{children}</div>
    </section>
  )
}

export function Indicador({ valor, etiqueta, detalle, alerta }) {
  return (
    <div className={`rounded-md border px-3 py-2.5 ${alerta ? 'border-red-200 bg-red-50/60' : 'border-slate-200 bg-white'}`}>
      <p className={`text-2xl font-semibold tabular-nums leading-none ${alerta ? 'text-red-800' : 'text-slate-900'}`}>{valor}</p>
      <p className="mt-1.5 text-xs font-medium text-slate-700 leading-snug">{etiqueta}</p>
      {detalle && <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">{detalle}</p>}
    </div>
  )
}

const TONOS = {
  neutro: 'bg-slate-100 text-slate-700',
  alerta: 'bg-red-50 text-red-800',
  ok:     'bg-green-50 text-green-800',
}

export function Etiqueta({ children, color, tono = 'neutro' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[11px] font-medium ${TONOS[tono]}`}>
      {color && <span className="inline-block w-2 h-2 rounded-sm" style={{ backgroundColor: color }} />}
      {children}
    </span>
  )
}

/** Cabecera de una ficha: título, botón para volver al resumen y etiquetas o descripción. */
export function CabeceraFicha({ titulo, subtitulo, icono, onCerrar, children }) {
  return (
    <div className="px-5 pt-4 pb-3 border-b border-slate-200">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          {icono}
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900 leading-snug">{titulo}</h2>
            {subtitulo && <p className="text-xs text-slate-500">{subtitulo}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={onCerrar}
          className="flex-shrink-0 rounded px-2 py-0.5 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer print:hidden"
        >
          ← Resumen
        </button>
      </div>
      {children}
    </div>
  )
}

/** Lista de pares etiqueta–valor; omite los valores vacíos. */
export function ListaDatos({ datos }) {
  return (
    <dl className="grid grid-cols-[7.5rem_1fr] gap-x-3 gap-y-2 text-sm">
      {datos.filter(([, valor]) => valor).map(([etiqueta, valor]) => (
        <div key={etiqueta} className="contents">
          <dt className="text-slate-500">{etiqueta}</dt>
          <dd className="text-slate-900">{valor}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Indicador de color de una organización junto a su nombre. */
export function PuntoColor({ color, className = 'w-2.5 h-2.5' }) {
  return <span className={`inline-block rounded-full flex-shrink-0 ${className}`} style={{ backgroundColor: color }} />
}
