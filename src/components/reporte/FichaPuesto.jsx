import { infoOrganizacion } from '../../utils/coloresOrganizaciones'
import { estaHabilitado, tieneIncidencia, normalizarIncidencia } from '../../utils/indicadores'
import { Seccion, Etiqueta } from './Seccion'
import IconoPuesto from './IconoPuesto'

export default function FichaPuesto({ feature, onCerrar }) {
  const p = feature.properties
  const org = infoOrganizacion(p.organizacion)
  const habilitado = estaHabilitado(feature)
  const incidencia = tieneIncidencia(feature)
  const [lng, lat] = feature.geometry.coordinates

  const datos = [
    ['Organización', (
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: org.color }} />{org.nombre}
      </span>
    )],
    ['Giro', p.giro],
    ['Horario', p.horario],
    ['Días', p.dias],
    ['Ubicación', (
      <a
        href={`https://www.google.com/maps?q=${lat},${lng}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-slate-700 underline hover:text-slate-900"
      >
        {lat.toFixed(5)}, {lng.toFixed(5)}
      </a>
    )],
  ].filter(([, v]) => v)

  return (
    <div>
      <div className="px-5 pt-4 pb-3 border-b border-slate-200">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <IconoPuesto color={org.color} habilitado={habilitado} tam={30} />
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900 leading-snug">{p.giro || 'Sin giro registrado'}</h2>
              <p className="text-xs text-slate-500">{p.nombre} · Puesto en vía pública</p>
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
        <div className="mt-2.5 flex flex-wrap gap-1">
          {habilitado
            ? <Etiqueta tono="ok">Habilitado</Etiqueta>
            : <Etiqueta>Deshabilitado · ya no se instala</Etiqueta>}
          {incidencia && <Etiqueta tono="alerta">Con incidencia</Etiqueta>}
        </div>
      </div>

      {(p.notas?.trim() || !habilitado) && (
        <Seccion titulo="Notas">
          {p.notas?.trim()
            ? <p className="text-sm text-slate-800 leading-relaxed">{p.notas}</p>
            : <p className="text-xs italic text-slate-500">Sin nota sobre el motivo del retiro.</p>}
        </Seccion>
      )}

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

      {incidencia && (
        <Seccion titulo="Incidencia registrada">
          <p className="text-sm text-red-800">{normalizarIncidencia(p.denuncia)}</p>
          {!habilitado && <p className="mt-1 text-xs text-slate-500">Registrada cuando el puesto estaba habilitado.</p>}
        </Seccion>
      )}
    </div>
  )
}
