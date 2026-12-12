import { INDICADORES as I, num, pct } from '../../utils/indicadores'
import { infoTipo } from '../../utils/coloresOrganizaciones'
import { REPORTE } from '../../config/reporte'
import BarrasHorizontales from './BarrasHorizontales'
import { Seccion, Indicador, Etiqueta } from './Seccion'

export default function ResumenEjecutivo({ onSeleccionar }) {
  return (
    <div>
      <Seccion titulo="Indicadores clave">
        <div className="grid grid-cols-2 gap-2">
          <Indicador valor={num(I.totalPuestos)} etiqueta="Puestos habilitados" detalle={`${I.organizacionesIdentificadas} organizaciones identificadas`} />
          <Indicador valor={num(I.puestosDeshabilitados)} etiqueta="Puestos deshabilitados" detalle={`De ${num(I.puestosRegistrados)} registrados en total`} />
          <Indicador valor={num(I.puestosConIncidencia)} etiqueta="Puestos con incidencia" detalle={`${pct(I.pctIncidencia)} de los habilitados`} alerta />
          <Indicador valor={`${num(I.superficieOcupada)} m²`} etiqueta="Predio municipal ocupado" detalle="Destinado a área verde" alerta />
        </div>
      </Seccion>

      <Seccion titulo="Zonas de atención" nota="Ordenadas por número de quejas y problemáticas documentadas. Selecciona una para ver su ficha.">
        <ul className="divide-y divide-slate-100 -mx-2">
          {I.zonasAtencion.map(z => {
            const t = infoTipo(z.tipo)
            return (
              <li key={z.nombre}>
                <button
                  type="button"
                  onClick={() => onSeleccionar(z.feature)}
                  className="w-full text-left px-2 py-2 rounded hover:bg-slate-50 cursor-pointer flex items-start justify-between gap-3"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-slate-900 leading-snug">{z.nombre}</span>
                    <span className="mt-1 flex flex-wrap gap-1">
                      <Etiqueta color={t.color}>{t.corta}</Etiqueta>
                      {z.estatus === 'cerrado' && <Etiqueta>Inactivo</Etiqueta>}
                      {z.estatus === 'abierto' && <Etiqueta tono="ok">Activo</Etiqueta>}
                    </span>
                  </span>
                  <span className="text-right text-[11px] text-slate-500 leading-tight flex-shrink-0 tabular-nums">
                    {z.denuncias > 0 && <span className="block text-red-800 font-medium">{z.denuncias} quejas</span>}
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
        nota={`${num(I.totalPuestos)} puestos habilitados.${I.puestosDeshabilitados ? ` No incluye ${num(I.puestosDeshabilitados)} deshabilitados.` : ''}`}
      >
        <BarrasHorizontales
          filas={I.porOrganizacion.map(o => ({ etiqueta: o.nombre, valor: o.valor, punto: o.color }))}
          total={I.totalPuestos}
        />
      </Seccion>

      <Seccion
        titulo="Problemáticas comunes en puestos"
        nota={`${num(I.puestosConIncidencia)} de ${num(I.totalPuestos)} puestos habilitados tienen al menos una incidencia registrada.`}
      >
        <ol className="space-y-3">
          {I.problematicasComunes.map((x, i) => (
            <li key={x.titulo} className="flex gap-3">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-red-50 text-red-800 text-[11px] font-semibold flex items-center justify-center tabular-nums">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium text-slate-900 leading-snug">{x.titulo}</p>
                  <p className="flex-shrink-0 text-xs text-slate-500 tabular-nums">
                    {x.puestos} {x.puestos === 1 ? 'puesto' : 'puestos'}
                  </p>
                </div>
                {x.nota && <p className="mt-1 text-sm text-slate-700 leading-relaxed">{x.nota}</p>}
              </div>
            </li>
          ))}
        </ol>
      </Seccion>

      <Seccion titulo="Alternativas de reubicación" nota="Selecciona un predio para ubicarlo en el mapa.">
        <ul className="divide-y divide-slate-100 -mx-2">
          {I.predios.map(p => (
            <li key={p.nombre} className="flex items-center justify-between gap-3 px-2 py-2">
              <button
                type="button"
                onClick={() => onSeleccionar(p.feature)}
                className="text-left text-sm font-medium text-slate-900 hover:underline cursor-pointer"
              >
                {p.nombre}
              </button>
              <span className="flex items-center gap-4 flex-shrink-0">
                {p.m2 != null && <span className="text-sm tabular-nums text-slate-900">{num(p.m2)} m²</span>}
                {p.enlace && (
                  <a
                    href={p.enlace}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-slate-600 underline hover:text-slate-900 print:hidden"
                  >
                    Ver fotos ↗
                  </a>
                )}
              </span>
            </li>
          ))}
        </ul>
      </Seccion>

      {REPORTE.fuente && (
        <p className="px-5 py-3 text-[11px] text-slate-500"><span className="font-medium">Fuente:</span> {REPORTE.fuente}</p>
      )}
    </div>
  )
}
