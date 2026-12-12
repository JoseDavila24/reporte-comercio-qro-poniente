import { capaVisualDe } from '../../utils/catalogos'
import { INDICADORES as I, num, pct } from '../../utils/indicadores'
import { REPORTE } from '../../data'
import BarrasHorizontales from './BarrasHorizontales'
import { Seccion, Indicador, Etiqueta } from './ui'

export default function ResumenEjecutivo({ onSeleccionar }) {
  return (
    <div>
      <Seccion titulo="Indicadores clave">
        <div className="grid grid-cols-2 gap-2">
          <Indicador valor={num(I.puestosHabilitados)} etiqueta="Puestos habilitados" detalle={`${I.organizacionesIdentificadas} organizaciones identificadas`} />
          <Indicador valor={num(I.puestosDeshabilitados)} etiqueta="Puestos deshabilitados" detalle={`De ${num(I.puestosRegistrados)} registrados en total`} />
          <Indicador valor={num(I.puestosConIncidencia)} etiqueta="Puestos con incidencia" detalle={`${pct(I.pctIncidencia)} de los habilitados`} alerta />
          <Indicador valor={`${num(I.superficieOcupada)} m²`} etiqueta="Predio municipal ocupado" detalle="Destinado a área verde" alerta />
        </div>
      </Seccion>

      <Seccion titulo="Zonas de atención" nota="Ordenadas por número de quejas y problemáticas documentadas. Selecciona una para ver su ficha.">
        <ul className="divide-y divide-slate-100 -mx-2">
          {I.zonasAtencion.map(z => {
            const capa = capaVisualDe(z.feature)
            return (
              <li key={z.feature.id}>
                <button
                  type="button"
                  onClick={() => onSeleccionar(z.feature)}
                  className="w-full text-left px-2 py-2 rounded hover:bg-slate-50 cursor-pointer flex items-start justify-between gap-3"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-slate-900 leading-snug">{z.nombre}</span>
                    <span className="mt-1 inline-flex">
                      <Etiqueta color={capa.color}>{capa.corta}</Etiqueta>
                    </span>
                  </span>
                  <span className="text-right text-[11px] text-slate-500 leading-tight flex-shrink-0 tabular-nums">
                    {z.quejas > 0 && <span className="block text-red-800 font-medium">{z.quejas} quejas</span>}
                    <span className="block">{z.problematicas} problemáticas</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </Seccion>

      <Seccion
        titulo="Puestos por organización"
        nota={`${num(I.puestosHabilitados)} puestos habilitados.${I.puestosDeshabilitados ? ` No incluye ${num(I.puestosDeshabilitados)} deshabilitados.` : ''}`}
      >
        <BarrasHorizontales
          filas={I.porOrganizacion.map(o => ({ etiqueta: o.nombre, valor: o.puestos, color: o.color }))}
          total={I.puestosHabilitados}
        />
      </Seccion>

      <Seccion titulo="Alternativas de reubicación" nota="Selecciona un predio para ubicarlo en el mapa.">
        <ul className="divide-y divide-slate-100 -mx-2">
          {I.prediosReubicacion.map(predio => {
            const { nombre, superficie_m2: m2, fotos_url: fotos } = predio.properties
            return (
              <li key={predio.id} className="flex items-center justify-between gap-3 px-2 py-2">
                <button
                  type="button"
                  onClick={() => onSeleccionar(predio)}
                  className="text-left text-sm font-medium text-slate-900 hover:underline cursor-pointer"
                >
                  {nombre}
                </button>
                <span className="flex items-center gap-4 flex-shrink-0">
                  {m2 != null && <span className="text-sm tabular-nums text-slate-900">{num(m2)} m²</span>}
                  {fotos && (
                    <a
                      href={fotos}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-slate-600 underline hover:text-slate-900 print:hidden"
                    >
                      Ver fotos ↗
                    </a>
                  )}
                </span>
              </li>
            )
          })}
        </ul>
      </Seccion>

      {REPORTE.fuente && (
        <p className="px-5 py-3 text-[11px] text-slate-500"><span className="font-medium">Fuente:</span> {REPORTE.fuente}</p>
      )}
    </div>
  )
}
