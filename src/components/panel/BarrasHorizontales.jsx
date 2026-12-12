import { PuntoColor } from './ui'

const COLOR_BARRA = '#2370cd'

// Barras horizontales de una sola serie, con valor y porcentaje rotulados.
// La identidad de cada fila se marca con un punto de color junto a la etiqueta,
// no pintando la barra, para no depender sólo del color.
export default function BarrasHorizontales({ filas, total }) {
  const maximo = Math.max(...filas.map(f => f.valor), 1)

  return (
    <ul className="space-y-2.5">
      {filas.map(f => {
        const porcentaje = Math.round((f.valor / total) * 100)
        return (
          <li key={f.etiqueta} title={`${f.etiqueta}: ${f.valor} (${porcentaje} %)`}>
            <div className="flex items-baseline justify-between gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-slate-700 min-w-0">
                {f.color && <PuntoColor color={f.color} />}
                <span className="truncate">{f.etiqueta}</span>
              </span>
              <span className="tabular-nums whitespace-nowrap">
                <span className="font-medium text-slate-900">{f.valor}</span>
                <span className="text-slate-500"> · {porcentaje} %</span>
              </span>
            </div>
            <div className="mt-1 h-2 rounded-r bg-slate-100">
              <div className="h-2 rounded-r" style={{ width: `${(f.valor / maximo) * 100}%`, backgroundColor: COLOR_BARRA }} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
