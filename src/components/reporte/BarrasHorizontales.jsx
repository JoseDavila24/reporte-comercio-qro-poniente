// Barras horizontales en HTML: una sola serie, valor y porcentaje rotulados.
// La identidad (organización) se marca con un punto junto a la etiqueta, no
// pintando la barra, para no depender sólo del color.
export default function BarrasHorizontales({ filas, total, maximo, formato = v => v, color = '#2370cd' }) {
  const max = Math.max(maximo ?? 0, ...filas.map(f => f.valor)) || 1

  return (
    <div className="relative">
      <ul className="space-y-2.5">
        {filas.map(f => {
          const partes = [formato(f.valor)]
          if (total) partes.push(`${Math.round((f.valor / total) * 100)} %`)
          if (f.nota) partes.push(f.nota)
          return (
            <li key={f.etiqueta} className="group" title={`${f.etiqueta}: ${partes.join(' · ')}`}>
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="flex items-center gap-1.5 text-slate-700 min-w-0">
                  {f.punto && (
                    <span className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0 ring-1 ring-white" style={{ backgroundColor: f.punto }} />
                  )}
                  <span className="truncate">{f.etiqueta}</span>
                </span>
                <span className="tabular-nums text-slate-900 font-medium whitespace-nowrap">
                  {partes[0]}
                  {partes.length > 1 && <span className="text-slate-500 font-normal"> · {partes.slice(1).join(' · ')}</span>}
                </span>
              </div>
              <div className="relative mt-1 h-2 rounded-r bg-slate-100">
                <div
                  className="h-2 rounded-r transition-opacity group-hover:opacity-80"
                  style={{ width: `${(f.valor / max) * 100}%`, backgroundColor: color }}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
