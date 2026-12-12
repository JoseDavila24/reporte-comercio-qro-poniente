// Indicadores del reporte, calculados a partir de los datos para que el
// resumen se actualice solo cuando cambian los archivos de src/data.
import { POLIGONOS, PUESTOS } from '../data'
import { OPCIONES_ORGANIZACION, ORGANIZACION_DESCONOCIDA, organizacionDe } from './catalogos'

export function tieneIncidencia(puesto) {
  return puesto.properties.incidencia.trim() !== ''
}

export function estaHabilitado(puesto) {
  return puesto.properties.estatus === 'habilitado'
}

function contarPorOrganizacion(puestos) {
  const conteo = {}
  for (const f of puestos) {
    const { id } = organizacionDe(f)
    conteo[id] = (conteo[id] ?? 0) + 1
  }
  return conteo
}

// ── Puestos ──
// Los indicadores se calculan sobre los puestos habilitados; los deshabilitados
// se conservan en el mapa como registro histórico.
const habilitados    = PUESTOS.filter(estaHabilitado)
const deshabilitados = PUESTOS.filter(f => !estaHabilitado(f))
const conIncidencia  = habilitados.filter(tieneIncidencia)

const habilitadosPorOrganizacion    = contarPorOrganizacion(habilitados)
const deshabilitadosPorOrganizacion = contarPorOrganizacion(deshabilitados)

// "Sin identificar" va al final aunque tenga más puestos
const esDesconocida = o => o.id === ORGANIZACION_DESCONOCIDA.id
const porOrganizacion = OPCIONES_ORGANIZACION
  .map(o => ({ ...o, puestos: habilitadosPorOrganizacion[o.id] ?? 0 }))
  .filter(o => o.puestos > 0)
  .sort((a, b) => esDesconocida(a) - esDesconocida(b) || b.puestos - a.puestos)

// ── Polígonos ──
const zonasAtencion = [...POLIGONOS.predioOcupado, ...POLIGONOS.tianguis]
  .map(f => ({
    feature:       f,
    nombre:        f.properties.nombre,
    problematicas: f.properties.problematicas.length,
    quejas:        f.properties.quejas.length,
  }))
  .sort((a, b) => (b.quejas - a.quejas) || (b.problematicas - a.problematicas))

export const INDICADORES = {
  puestosRegistrados:    PUESTOS.length,
  puestosHabilitados:    habilitados.length,
  puestosDeshabilitados: deshabilitados.length,
  puestosConIncidencia:  conIncidencia.length,
  pctIncidencia:         habilitados.length ? conIncidencia.length / habilitados.length : 0,
  organizacionesIdentificadas: porOrganizacion.filter(o => !esDesconocida(o)).length,
  porOrganizacion,
  habilitadosPorOrganizacion,
  deshabilitadosPorOrganizacion,
  superficieOcupada: POLIGONOS.predioOcupado.reduce((s, f) => s + (f.properties.superficie_m2 ?? 0), 0),
  zonasAtencion,
  prediosReubicacion: POLIGONOS.prediosReubicacion,
}

// ── Formato ──
const formatoNumero = new Intl.NumberFormat('es-MX')
const formatoMes = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export const num = n => formatoNumero.format(n)
export const pct = n => `${Math.round(n * 100)} %`
/** "2026-11" → "noviembre de 2026" */
export const mes = aaaaMm => formatoMes.format(new Date(`${aaaaMm}-01T00:00:00Z`))
