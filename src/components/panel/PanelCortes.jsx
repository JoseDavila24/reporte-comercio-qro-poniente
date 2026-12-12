import { useMemo, useState } from 'react'
import { crearCorte, nombreArchivoCorte, descargarJSON, leerCorte, compararConActual } from '../../utils/cortes'
import { num } from '../../utils/indicadores'
import { Seccion } from './ui'

const nombrePuesto = f => `Puesto ${f.properties.numero} · ${f.properties.giro}`

function Diferencia({ antes, despues }) {
  if (antes === null) return <span className="text-slate-400">—</span>
  const d = despues - antes
  if (d === 0) return <span className="text-slate-400">=</span>
  return <span className="font-medium text-slate-900">{d > 0 ? '+' : '−'}{num(Math.abs(d))}</span>
}

function Cambio({ cambio: c }) {
  // Listas: sólo lo que se agregó o quitó
  if (c.agregados) {
    return (
      <>
        <span className="text-slate-500">{c.campo}:</span>
        {c.agregados.map(x => <span key={`+${x}`} className="block pl-3 text-slate-900">+ {x}</span>)}
        {c.quitados.map(x => <span key={`-${x}`} className="block pl-3 text-slate-500 line-through decoration-slate-400">− {x}</span>)}
      </>
    )
  }
  return (
    <>
      <span className="text-slate-500">{c.campo}:</span>{' '}
      {c.antes && <><span className="line-through decoration-slate-400">{c.antes}</span> → </>}
      <span className="text-slate-900">{c.despues}</span>
    </>
  )
}

function ListaCambios({ cambios }) {
  return (
    <ul className="mt-1 space-y-0.5 text-xs text-slate-600">
      {cambios.map(c => <li key={c.campo}><Cambio cambio={c} /></li>)}
    </ul>
  )
}

/** Grupo de elementos de un mismo tipo de cambio. `nombre` da el texto de cada elemento. */
function Grupo({ titulo, nota, items, nombre, onSeleccionar, conCambios }) {
  if (!items.length) return null
  return (
    <div className="mt-3 first:mt-0">
      <p className="text-xs font-semibold text-slate-700">{titulo} ({items.length})</p>
      {nota && <p className="text-[11px] text-slate-500 leading-snug">{nota}</p>}
      <ul className="mt-1 divide-y divide-slate-100">
        {items.map(item => {
          const elemento = conCambios ? item.elemento : item
          return (
            <li key={elemento.id} className="py-1.5">
              {onSeleccionar
                ? (
                  <button type="button" onClick={() => onSeleccionar(elemento)} className="text-left text-sm text-slate-900 hover:underline cursor-pointer">
                    {nombre(elemento)}
                  </button>
                )
                : <span className="text-sm text-slate-700">{nombre(elemento)}</span>}
              {conCambios && <ListaCambios cambios={item.cambios} />}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function ResultadoComparacion({ comparacion: c, onSeleccionar }) {
  const poligonosConCambios = c.poligonos.filter(p => p.nuevos.length || p.eliminados.length || p.modificados.length)
  const organizaciones = c.organizaciones
  const nombreProp = x => x.properties.nombre

  return (
    <>
      <Seccion titulo="Indicadores">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500">
              <th className="pb-1 font-medium">Indicador</th>
              <th className="pb-1 font-medium text-right">Antes</th>
              <th className="pb-1 font-medium text-right">Ahora</th>
              <th className="pb-1 font-medium text-right">Cambio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 tabular-nums">
            {c.indicadores.map(i => (
              <tr key={i.etiqueta}>
                <td className="py-1.5 text-slate-700">{i.etiqueta}</td>
                <td className="py-1.5 text-right text-slate-500">{i.antes === null ? '—' : num(i.antes)}</td>
                <td className="py-1.5 text-right text-slate-900">{num(i.despues)}</td>
                <td className="py-1.5 text-right"><Diferencia antes={i.antes} despues={i.despues} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Seccion>

      {c.totalCambios === 0 && (
        <Seccion titulo="Datos">
          <p className="text-sm text-slate-700">Sin cambios en puestos, polígonos ni organizaciones.</p>
        </Seccion>
      )}

      {Object.values(c.puestos).some(l => l.length) && (
        <Seccion titulo="Puestos" nota="Selecciona un puesto para verlo en el mapa.">
          <Grupo titulo="Nuevos" items={c.puestos.nuevos} nombre={nombrePuesto} onSeleccionar={onSeleccionar} />
          <Grupo titulo="Deshabilitados" items={c.puestos.deshabilitados} nombre={nombrePuesto} onSeleccionar={onSeleccionar} conCambios />
          <Grupo titulo="Rehabilitados" items={c.puestos.rehabilitados} nombre={nombrePuesto} onSeleccionar={onSeleccionar} conCambios />
          <Grupo titulo="Con cambios" items={c.puestos.modificados} nombre={nombrePuesto} onSeleccionar={onSeleccionar} conCambios />
          <Grupo
            titulo="Eliminados del registro"
            nota="Ya no están en los datos. Lo recomendable es deshabilitarlos en lugar de borrarlos."
            items={c.puestos.eliminados}
            nombre={nombrePuesto}
          />
        </Seccion>
      )}

      {poligonosConCambios.length > 0 && (
        <Seccion titulo="Polígonos">
          {poligonosConCambios.map(p => (
            <div key={p.capa.id} className="mt-3 first:mt-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{p.capa.etiqueta}</p>
              <Grupo titulo="Nuevos" items={p.nuevos} nombre={nombreProp} onSeleccionar={onSeleccionar} />
              <Grupo titulo="Con cambios" items={p.modificados} nombre={nombreProp} onSeleccionar={onSeleccionar} conCambios />
              <Grupo titulo="Eliminados" items={p.eliminados} nombre={nombreProp} />
            </div>
          ))}
        </Seccion>
      )}

      {(organizaciones.nuevos.length || organizaciones.eliminados.length || organizaciones.modificados.length) > 0 && (
        <Seccion titulo="Organizaciones">
          <Grupo titulo="Nuevas" items={organizaciones.nuevos} nombre={nombreProp} />
          <Grupo titulo="Con cambios" items={organizaciones.modificados} nombre={nombreProp} conCambios />
          <Grupo titulo="Eliminadas" items={organizaciones.eliminados} nombre={nombreProp} />
        </Seccion>
      )}
    </>
  )
}

export default function PanelCortes({ corte, setCorte, onSeleccionar }) {
  const [descargado, setDescargado] = useState(null)
  const [error, setError] = useState(null)
  const comparacion = useMemo(() => corte && compararConActual(corte), [corte])

  function guardar() {
    const ahora = new Date()
    const nombre = nombreArchivoCorte(ahora)
    descargarJSON(crearCorte(ahora), nombre)
    setDescargado(nombre)
  }

  async function cargar(e) {
    const archivo = e.target.files[0]
    e.target.value = '' // permite volver a elegir el mismo archivo
    if (!archivo) return
    try {
      setCorte(leerCorte(await archivo.text()))
      setError(null)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <Seccion
        titulo="Guardar corte"
        nota="Descarga un archivo JSON con todos los datos e indicadores del reporte tal como están ahora, con la fecha y hora de generación. Guárdalo para compararlo en el futuro."
      >
        <button
          type="button"
          onClick={guardar}
          className="w-full rounded-md bg-slate-900 py-2 text-sm font-medium text-white hover:bg-slate-800 cursor-pointer"
        >
          Guardar corte actual
        </button>
        {descargado && <p className="mt-2 text-xs text-slate-500">Se descargó <span className="font-mono">{descargado}</span></p>}
      </Seccion>

      <Seccion titulo="Comparar con un corte anterior">
        {corte ? (
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm text-slate-800">
              Comparando con el corte del <span className="font-medium">{comparacion.generado}</span>
            </p>
            <button
              type="button"
              onClick={() => setCorte(null)}
              className="flex-shrink-0 rounded px-2 py-0.5 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
            >
              Quitar
            </button>
          </div>
        ) : (
          <label className="block w-full rounded-md border border-slate-300 py-2 text-center text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer">
            Seleccionar archivo de corte…
            <input type="file" accept=".json,application/json" onChange={cargar} className="sr-only" />
          </label>
        )}
        {error && <p className="mt-2 text-xs text-red-800">{error}</p>}
      </Seccion>

      {comparacion && <ResultadoComparacion comparacion={comparacion} onSeleccionar={onSeleccionar} />}
    </div>
  )
}
