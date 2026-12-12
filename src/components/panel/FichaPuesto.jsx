import { organizacionDe } from '../../utils/catalogos'
import { estaHabilitado, tieneIncidencia, mes } from '../../utils/indicadores'
import { Seccion, Etiqueta, CabeceraFicha, ListaDatos, PuntoColor } from './ui'
import IconoPuesto from './IconoPuesto'

export default function FichaPuesto({ feature, onCerrar }) {
  const p = feature.properties
  const org = organizacionDe(feature)
  const habilitado = estaHabilitado(feature)
  const incidencia = tieneIncidencia(feature)
  const [lng, lat] = feature.geometry.coordinates

  const datos = [
    ['Organización', <span className="inline-flex items-center gap-1.5"><PuntoColor color={org.color} />{org.nombre}</span>],
    ['Giro', p.giro],
    ['Días', p.dias],
    ['Horario', `${p.hora_inicio} – ${p.hora_fin} h`],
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
  ]

  return (
    <div>
      <CabeceraFicha
        titulo={p.giro}
        subtitulo={`Puesto ${p.numero} · Puesto en vía pública`}
        icono={<IconoPuesto color={org.color} habilitado={habilitado} tam={30} />}
        onCerrar={onCerrar}
      >
        <div className="mt-2.5 flex flex-wrap gap-1">
          {habilitado
            ? <Etiqueta tono="ok">Habilitado</Etiqueta>
            : <Etiqueta>Deshabilitado desde {mes(p.fecha_baja)}</Etiqueta>}
          {incidencia && <Etiqueta tono="alerta">Con incidencia</Etiqueta>}
        </div>
      </CabeceraFicha>

      {(p.notas || !habilitado) && (
        <Seccion titulo="Notas">
          {p.notas
            ? <p className="text-sm text-slate-800 leading-relaxed">{p.notas}</p>
            : <p className="text-xs italic text-slate-500">Sin nota sobre el motivo del retiro.</p>}
        </Seccion>
      )}

      <Seccion titulo="Datos generales">
        <ListaDatos datos={datos} />
      </Seccion>

      {incidencia && (
        <Seccion titulo="Incidencia">
          <p className="text-sm text-red-800">{p.incidencia}</p>
          {!habilitado && <p className="mt-1 text-xs text-slate-500">Registrada cuando el puesto estaba habilitado.</p>}
        </Seccion>
      )}
    </div>
  )
}
