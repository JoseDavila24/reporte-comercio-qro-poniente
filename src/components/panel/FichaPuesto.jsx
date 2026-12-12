import { organizacionDe } from '../../utils/catalogos'
import { estaHabilitado, tieneIncidencia, problematicaDe } from '../../utils/indicadores'
import { Seccion, Etiqueta, CabeceraFicha, ListaDatos, PuntoColor } from './ui'
import IconoPuesto from './IconoPuesto'

export default function FichaPuesto({ feature, onCerrar }) {
  const p = feature.properties
  const org = organizacionDe(feature)
  const habilitado = estaHabilitado(feature)
  const incidencia = tieneIncidencia(feature)
  const notas = p.notas?.trim()
  const [lng, lat] = feature.geometry.coordinates

  const datos = [
    ['Organización', <span className="inline-flex items-center gap-1.5"><PuntoColor color={org.color} />{org.nombre}</span>],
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
  ]

  return (
    <div>
      <CabeceraFicha
        titulo={p.giro || 'Sin giro registrado'}
        subtitulo={`${p.nombre} · Puesto en vía pública`}
        icono={<IconoPuesto color={org.color} habilitado={habilitado} tam={30} />}
        onCerrar={onCerrar}
      >
        <div className="mt-2.5 flex flex-wrap gap-1">
          {habilitado
            ? <Etiqueta tono="ok">Habilitado</Etiqueta>
            : <Etiqueta>Deshabilitado · ya no se instala</Etiqueta>}
          {incidencia && <Etiqueta tono="alerta">Con incidencia</Etiqueta>}
        </div>
      </CabeceraFicha>

      {(notas || !habilitado) && (
        <Seccion titulo="Notas">
          {notas
            ? <p className="text-sm text-slate-800 leading-relaxed">{notas}</p>
            : <p className="text-xs italic text-slate-500">Sin nota sobre el motivo del retiro.</p>}
        </Seccion>
      )}

      <Seccion titulo="Datos generales">
        <ListaDatos datos={datos} />
      </Seccion>

      {incidencia && (
        <Seccion titulo="Incidencia registrada">
          <p className="text-sm text-red-800">{problematicaDe(feature).titulo}</p>
          {!habilitado && <p className="mt-1 text-xs text-slate-500">Registrada cuando el puesto estaba habilitado.</p>}
        </Seccion>
      )}
    </div>
  )
}
