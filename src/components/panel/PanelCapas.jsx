import { CAPAS_POLIGONO, OPCIONES_ORGANIZACION } from '../../utils/catalogos'
import { INDICADORES as I } from '../../utils/indicadores'
import { Seccion, PuntoColor } from './ui'
import IconoPuesto from './IconoPuesto'

const COLOR_LEYENDA = '#475569'

function Casilla({ checked, onChange, children }) {
  return (
    <label className="flex items-center gap-2.5 py-1 text-sm text-slate-800 cursor-pointer select-none">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="w-4 h-4 accent-slate-800" />
      {children}
    </label>
  )
}

function BotonTexto({ onClick, children }) {
  return (
    <button type="button" onClick={onClick} className="text-slate-600 underline hover:text-slate-900 cursor-pointer">
      {children}
    </button>
  )
}

export default function PanelCapas({ filtros, setFiltros }) {
  const { poligonos, puestos } = filtros
  const hayPuestosVisibles = puestos.habilitados || puestos.deshabilitados

  const cambiarPoligono = (id, visible) =>
    setFiltros(f => ({ ...f, poligonos: { ...f.poligonos, [id]: visible } }))

  const cambiarPuestos = cambios =>
    setFiltros(f => ({ ...f, puestos: { ...f.puestos, ...cambios } }))

  const cambiarOrganizacion = (clave, visible) =>
    setFiltros(f => {
      const organizaciones = new Set(f.puestos.organizaciones)
      if (visible) organizaciones.add(clave)
      else organizaciones.delete(clave)
      return { ...f, puestos: { ...f.puestos, organizaciones } }
    })

  return (
    <div>
      <Seccion titulo="Polígonos">
        {CAPAS_POLIGONO.map(capa => (
          <Casilla key={capa.id} checked={poligonos[capa.id]} onChange={v => cambiarPoligono(capa.id, v)}>
            <span
              className="inline-block w-4 h-3 rounded-sm flex-shrink-0"
              style={{ backgroundColor: `${capa.color}33`, border: `2px ${capa.punteado ? 'dashed' : 'solid'} ${capa.color}` }}
            />
            {capa.etiqueta}
          </Casilla>
        ))}
      </Seccion>

      <Seccion titulo="Puestos en vía pública">
        <Casilla checked={puestos.habilitados} onChange={v => cambiarPuestos({ habilitados: v })}>
          <IconoPuesto color={COLOR_LEYENDA} />
          Puestos habilitados ({I.puestosHabilitados})
        </Casilla>
        <Casilla checked={puestos.deshabilitados} onChange={v => cambiarPuestos({ deshabilitados: v })}>
          <IconoPuesto color={COLOR_LEYENDA} habilitado={false} />
          Puestos deshabilitados ({I.puestosDeshabilitados})
        </Casilla>
        <Casilla checked={puestos.soloIncidencias} onChange={v => cambiarPuestos({ soloIncidencias: v })}>
          <IconoPuesto color={COLOR_LEYENDA} incidencia />
          Sólo habilitados con incidencia ({I.puestosConIncidencia})
        </Casilla>
        <p className="mt-1 text-[11px] text-slate-500 leading-snug">
          El color del ícono indica la organización. Un puesto deshabilitado se queda en el mapa
          como registro de que ahí hubo un puesto.
        </p>

        <div className="mt-3 flex items-center justify-between">
          <p className="text-xs font-medium text-slate-600">Organización</p>
          <div className="flex gap-2 text-[11px]">
            <BotonTexto onClick={() => cambiarPuestos({ organizaciones: new Set(OPCIONES_ORGANIZACION.map(o => o.clave)) })}>Todas</BotonTexto>
            <BotonTexto onClick={() => cambiarPuestos({ organizaciones: new Set() })}>Ninguna</BotonTexto>
          </div>
        </div>
        <div className={hayPuestosVisibles ? '' : 'opacity-50 pointer-events-none'}>
          {OPCIONES_ORGANIZACION.map(o => {
            const deshabilitados = I.deshabilitadosPorOrganizacion[o.clave]
            return (
              <Casilla key={o.clave} checked={puestos.organizaciones.has(o.clave)} onChange={v => cambiarOrganizacion(o.clave, v)}>
                <PuntoColor color={o.color} className="w-3 h-3" />
                <span className="flex-1">{o.nombre}</span>
                <span className="tabular-nums text-xs text-slate-500">
                  {I.habilitadosPorOrganizacion[o.clave] ?? 0}
                  {deshabilitados > 0 && <span className="text-slate-400"> +{deshabilitados} desh.</span>}
                </span>
              </Casilla>
            )
          })}
        </div>
      </Seccion>
    </div>
  )
}
