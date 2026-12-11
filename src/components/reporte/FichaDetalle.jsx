import { infoTipo } from '../../utils/coloresOrganizaciones'
import { esPendiente, num } from '../../utils/indicadores'
import { Seccion, Etiqueta } from './Seccion'

function Lista({ items, marca, claseMarca }) {
  return (
    <ul className="space-y-1.5">
      {items.map((x, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-slate-800 leading-snug">
          <span className={`mt-0.5 flex-shrink-0 font-bold ${claseMarca}`}>{marca}</span>
          <span>{x}</span>
        </li>
      ))}
    </ul>
  )
}

export default function FichaDetalle({ feature, onCerrar }) {
  const p = feature.properties
  const t = infoTipo(p.tipo)
  const problematicas = (p.problematicas ?? []).filter(x => !esPendiente(x))
  const pendientes    = (p.problematicas ?? []).filter(esPendiente)
  const medidas       = p.estado_actual?.medidas_implementadas ?? []

  const datos = [
    ['Organización', p.organizacion],
    ['Ubicación', p.ubicacion],
    ['Superficie', p.metros_cuadrados != null ? `${num(p.metros_cuadrados)} m²` : null],
    ['Medidas', p.dimensiones],
    ['Puestos', p.total_puestos != null ? num(p.total_puestos) : null],
    ['Tipo de comercio', p.tipo_comercio === 'establecido' ? 'Establecido (predio delimitado)' : null],
    ['Contacto', p.contacto],
  ].filter(([, v]) => v)

  return (
    <div>
      <div className="px-5 pt-4 pb-3 border-b border-slate-200">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 leading-snug">{p.nombre}</h2>
          <button
            type="button"
            onClick={onCerrar}
            className="flex-shrink-0 rounded px-2 py-0.5 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer print:hidden"
          >
            ← Resumen
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          <Etiqueta color={t.color}>{t.corta}</Etiqueta>
          {p.estatus === 'cerrado' && <Etiqueta>Inactivo</Etiqueta>}
          {p.estatus === 'abierto' && <Etiqueta tono="ok">Activo</Etiqueta>}
          {p.denuncias?.length > 0 && <Etiqueta tono="alerta">{p.denuncias.length} quejas con folio</Etiqueta>}
        </div>
        {p.descripcion && <p className="mt-3 text-sm text-slate-700 leading-relaxed">{p.descripcion}</p>}
      </div>

      {datos.length > 0 && (
        <Seccion titulo="Datos generales">
          <dl className="grid grid-cols-[7.5rem_1fr] gap-x-3 gap-y-2 text-sm">
            {datos.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-slate-500">{k}</dt>
                <dd className="text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
        </Seccion>
      )}

      {p.horario && (
        <Seccion titulo="Operación">
          <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">{p.horario}</p>
        </Seccion>
      )}

      {(problematicas.length > 0 || pendientes.length > 0) && (
        <Seccion titulo="Problemáticas documentadas">
          {problematicas.length > 0 && <Lista items={problematicas} marca="•" claseMarca="text-red-700" />}
          {pendientes.length > 0 && (
            <p className="mt-2 text-xs italic text-slate-500">Pendiente: {pendientes.join('; ')}</p>
          )}
        </Seccion>
      )}

      {p.denuncias?.length > 0 && (
        <Seccion titulo="Quejas ciudadanas">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500">
                <th className="pb-1 font-medium">Folio</th>
                <th className="pb-1 font-medium">Tipo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {p.denuncias.map(d => (
                <tr key={d.folio}>
                  <td className="py-1.5 font-mono text-xs text-slate-900">{d.folio}</td>
                  <td className="py-1.5 text-slate-700">{d.tipo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Seccion>
      )}

      {(medidas.length > 0 || p.estado_actual?.evaluacion) && (
        <Seccion titulo="Acciones y evaluación">
          {medidas.length > 0 && <Lista items={medidas} marca="✓" claseMarca="text-green-700" />}
          {p.estado_actual?.evaluacion && (
            <p className="mt-2 text-sm text-slate-800 leading-relaxed">{p.estado_actual.evaluacion}</p>
          )}
        </Seccion>
      )}

      {p.analisis_propuesta && (
        <Seccion titulo="Análisis de la propuesta">
          <p className="text-sm text-slate-800 leading-relaxed">{p.analisis_propuesta}</p>
        </Seccion>
      )}

      {p.imagen_url && (
        <div className="px-5 py-4 print:hidden">
          <a
            href={p.imagen_url}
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
