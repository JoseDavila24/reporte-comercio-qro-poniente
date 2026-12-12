import { capaVisualDe, organizacionDe } from '../../utils/catalogos'
import { num } from '../../utils/indicadores'
import { Seccion, Etiqueta, CabeceraFicha, ListaDatos } from './ui'

function ListaMarcada({ items, marca, claseMarca }) {
  return (
    <ul className="space-y-1.5">
      {items.map(texto => (
        <li key={texto} className="flex items-start gap-2 text-sm text-slate-800 leading-snug">
          <span className={`mt-0.5 flex-shrink-0 font-bold ${claseMarca}`}>{marca}</span>
          <span>{texto}</span>
        </li>
      ))}
    </ul>
  )
}

export default function FichaPoligono({ feature, onCerrar }) {
  const p = feature.properties
  const capa = capaVisualDe(feature)
  // Las zonas y los predios de reubicación comparten esta ficha; los campos
  // que un archivo no tiene simplemente no se muestran.
  const problematicas = p.problematicas ?? []
  const quejas = p.quejas ?? []
  const acciones = p.acciones ?? []

  const datos = [
    ['Organización', p.organizacion && organizacionDe(feature).nombre],
    ['Ubicación', p.ubicacion],
    ['Superficie', p.superficie_m2 != null && `${num(p.superficie_m2)} m²`],
    ['Medidas', p.medidas],
    ['Contacto', p.contacto],
  ]

  return (
    <div>
      <CabeceraFicha titulo={p.nombre} onCerrar={onCerrar}>
        <div className="mt-2 flex flex-wrap gap-1">
          <Etiqueta color={capa.color}>{capa.corta}</Etiqueta>
          {quejas.length > 0 && <Etiqueta tono="alerta">{quejas.length} quejas con folio</Etiqueta>}
        </div>
        {p.descripcion && <p className="mt-3 text-sm text-slate-700 leading-relaxed">{p.descripcion}</p>}
      </CabeceraFicha>

      {datos.some(([, valor]) => valor) && (
        <Seccion titulo="Datos generales">
          <ListaDatos datos={datos} />
        </Seccion>
      )}

      {p.operacion && (
        <Seccion titulo="Operación">
          <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">{p.operacion}</p>
        </Seccion>
      )}

      {problematicas.length > 0 && (
        <Seccion titulo="Problemáticas documentadas">
          <ListaMarcada items={problematicas} marca="•" claseMarca="text-red-700" />
        </Seccion>
      )}

      {quejas.length > 0 && (
        <Seccion titulo="Quejas ciudadanas">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500">
                <th className="pb-1 font-medium">Folio</th>
                <th className="pb-1 font-medium">Tipo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {quejas.map(q => (
                <tr key={q.folio}>
                  <td className="py-1.5 font-mono text-xs text-slate-900">{q.folio}</td>
                  <td className="py-1.5 text-slate-700">{q.tipo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Seccion>
      )}

      {(acciones.length > 0 || p.evaluacion) && (
        <Seccion titulo="Acciones y evaluación">
          {acciones.length > 0 && <ListaMarcada items={acciones} marca="✓" claseMarca="text-green-700" />}
          {p.evaluacion && <p className="mt-2 text-sm text-slate-800 leading-relaxed">{p.evaluacion}</p>}
        </Seccion>
      )}

      {p.fotos_url && (
        <div className="px-5 py-4 print:hidden">
          <a
            href={p.fotos_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full rounded-md border border-slate-300 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
            </svg>
            Ver evidencia fotográfica
          </a>
        </div>
      )}
    </div>
  )
}
