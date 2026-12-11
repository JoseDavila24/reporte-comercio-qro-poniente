import { INDICADORES as I, num, pct } from '../../utils/indicadores'
import { infoTipo } from '../../utils/coloresOrganizaciones'
import { REPORTE } from '../../config/reporte'
import BarrasHorizontales from './BarrasHorizontales'
import { Seccion, Indicador, Etiqueta } from './Seccion'

export default function ResumenEjecutivo({ onSeleccionar }) {
  const predioMayor = I.predios.reduce((a, b) => (b.m2 > a.m2 ? b : a), I.predios[0])

  return (
    <div>
      <Seccion titulo="Indicadores clave">
        <div className="grid grid-cols-2 gap-2">
          <Indicador valor={num(I.totalPuestos)} etiqueta="Puestos habilitados" detalle={`${I.organizacionesIdentificadas} organizaciones identificadas`} />
          <Indicador valor={num(I.puestosDeshabilitados)} etiqueta="Puestos deshabilitados" detalle={`De ${num(I.puestosRegistrados)} registrados en total`} />
          <Indicador valor={num(I.puestosConIncidencia)} etiqueta="Puestos con incidencia" detalle={`${pct(I.pctIncidencia)} de los habilitados`} alerta />
          <Indicador valor={`${num(I.superficieOcupada)} m²`} etiqueta="Predio municipal ocupado" detalle="Destinado a área verde" alerta />
          <Indicador valor={num(I.denunciasConFolio)} etiqueta="Quejas ciudadanas con folio" detalle="Sobre los polígonos de la zona" />
          <Indicador valor={`${num(I.superficiePropuesta)} m²`} etiqueta="Superficie propuesta para reubicación" detalle={`En ${I.predios.length} predios`} />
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

      <Seccion titulo="Incidencias en puestos" nota={`${num(I.puestosConIncidencia)} de ${num(I.totalPuestos)} puestos habilitados tienen al menos una incidencia registrada.`}>
        <BarrasHorizontales
          filas={I.incidenciasPorTipo.map(x => ({ etiqueta: x.etiqueta, valor: x.valor }))}
          total={I.puestosConIncidencia}
          color="#b91c1c"
        />
      </Seccion>

      <Seccion
        titulo="Alternativas de reubicación"
        nota={`${I.predios.length} predios propuestos, ${num(I.superficiePropuesta)} m² en total. El mayor (${predioMayor.nombre}) equivale al ${pct(predioMayor.pctOcupada)} de la superficie ocupada hoy.`}
      >
        <BarrasHorizontales
          filas={I.predios.map(p => ({
            etiqueta: p.dimensiones ? `${p.nombre} · ${p.dimensiones}` : p.nombre,
            valor: p.m2,
            nota: `${pct(p.pctOcupada)} de lo ocupado`,
          }))}
          formato={v => `${num(v)} m²`}
          referencia={{ valor: I.superficieOcupada, etiqueta: `Superficie ocupada actualmente: ${num(I.superficieOcupada)} m²` }}
          color="#0e7490"
        />
        <div className="mt-3 flex flex-wrap gap-1.5 print:hidden">
          {I.predios.map(p => (
            <button
              key={p.nombre}
              type="button"
              onClick={() => onSeleccionar(p.feature)}
              className="rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Ver {p.nombre.toLowerCase()}
            </button>
          ))}
        </div>
      </Seccion>

      {REPORTE.fuente && (
        <p className="px-5 py-3 text-[11px] text-slate-500"><span className="font-medium">Fuente:</span> {REPORTE.fuente}</p>
      )}
    </div>
  )
}
