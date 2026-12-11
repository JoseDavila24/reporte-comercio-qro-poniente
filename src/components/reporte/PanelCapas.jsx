import { ORGANIZACIONES, ORGANIZACION_DESCONOCIDA, TIPOS_POLIGONO, CAPAS_POLIGONO } from '../../utils/coloresOrganizaciones'
import { INDICADORES as I } from '../../utils/indicadores'
import { Seccion } from './Seccion'
import IconoPuesto from './IconoPuesto'

function Casilla({ checked, onChange, children }) {
  return (
    <label className="flex items-center gap-2.5 py-1 text-sm text-slate-800 cursor-pointer select-none">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="w-4 h-4 accent-slate-800" />
      {children}
    </label>
  )
}

export default function PanelCapas({ filtros, setFiltros }) {
  const conteo = Object.fromEntries(I.porOrganizacion.map(o => [o.clave, o.valor]))
  const orgs = [...ORGANIZACIONES, ORGANIZACION_DESCONOCIDA]

  const set = (k, v) => setFiltros(f => ({ ...f, [k]: v }))
  const toggleOrg = (clave, on) => setFiltros(f => {
    const s = new Set(f.organizaciones)
    on ? s.add(clave) : s.delete(clave)
    return { ...f, organizaciones: s }
  })

  return (
    <div>
      <Seccion titulo="Polígonos">
        {CAPAS_POLIGONO.map(({ id, tipo }) => {
          const t = TIPOS_POLIGONO[tipo]
          return (
            <Casilla key={id} checked={filtros.capas[id]} onChange={v => set('capas', { ...filtros.capas, [id]: v })}>
              <span
                className="inline-block w-4 h-3 rounded-sm flex-shrink-0"
                style={{ backgroundColor: t.color + '33', border: `2px ${t.punteado ? 'dashed' : 'solid'} ${t.color}` }}
              />
              {t.etiqueta}
            </Casilla>
          )
        })}
      </Seccion>

      <Seccion titulo="Puestos en vía pública">
        <Casilla checked={filtros.capas.puestos} onChange={v => set('capas', { ...filtros.capas, puestos: v })}>
          <IconoPuesto color="#475569" />
          Puestos habilitados ({I.totalPuestos})
        </Casilla>
        <Casilla checked={filtros.mostrarDeshabilitados} onChange={v => set('mostrarDeshabilitados', v)}>
          <IconoPuesto color="#475569" habilitado={false} />
          Puestos deshabilitados ({I.puestosDeshabilitados})
        </Casilla>
        <Casilla checked={filtros.soloIncidencias} onChange={v => set('soloIncidencias', v)}>
          <IconoPuesto color="#475569" incidencia />
          Sólo habilitados con incidencia ({I.puestosConIncidencia})
        </Casilla>
        <p className="mt-1 text-[11px] text-slate-500 leading-snug">
          El color del ícono indica la organización. Un puesto deshabilitado se queda en el mapa
          como registro de que ahí hubo un puesto.
        </p>

        <div className="mt-3 flex items-center justify-between">
          <p className="text-xs font-medium text-slate-600">Organización</p>
          <div className="flex gap-2 text-[11px]">
            <button type="button" className="text-slate-600 underline hover:text-slate-900 cursor-pointer" onClick={() => set('organizaciones', new Set(orgs.map(o => o.clave)))}>Todas</button>
            <button type="button" className="text-slate-600 underline hover:text-slate-900 cursor-pointer" onClick={() => set('organizaciones', new Set())}>Ninguna</button>
          </div>
        </div>
        <div className={filtros.capas.puestos ? '' : 'opacity-50 pointer-events-none'}>
          {orgs.map(o => (
            <Casilla key={o.clave} checked={filtros.organizaciones.has(o.clave)} onChange={v => toggleOrg(o.clave, v)}>
              <span className="inline-block w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: o.color }} />
              <span className="flex-1">{o.nombre}</span>
              <span className="tabular-nums text-xs text-slate-500">
                {conteo[o.clave] ?? 0}
                {I.deshabilitadosPorOrganizacion[o.clave] > 0 && <span className="text-slate-400"> +{I.deshabilitadosPorOrganizacion[o.clave]} desh.</span>}
              </span>
            </Casilla>
          ))}
        </div>
      </Seccion>
    </div>
  )
}
