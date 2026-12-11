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

export function Etiqueta({ children, color, tono = 'neutro' }) {
  const tonos = {
    neutro: 'bg-slate-100 text-slate-700',
    alerta: 'bg-red-50 text-red-800',
    ok:     'bg-green-50 text-green-800',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[11px] font-medium ${tonos[tono]}`}>
      {color && <span className="inline-block w-2 h-2 rounded-sm" style={{ backgroundColor: color }} />}
      {children}
    </span>
  )
}
