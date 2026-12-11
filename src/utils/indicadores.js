// Todos los indicadores del reporte se calculan aquí a partir de los GeoJSON,
// para que el resumen se actualice solo cuando cambian los datos.
import corredorPenaflor     from '../data/corredor-penaflor.geojson'
import corredoresCercanos   from '../data/corredores-cercanos.geojson'
import tianguisCercanos     from '../data/tianguis-cercanos.geojson'
import puestosViaPublica    from '../data/puestos-via-publica.geojson'
import propuestaReubicacion from '../data/propuesta-reubicacion.geojson'
import { ORGANIZACIONES, ORGANIZACION_DESCONOCIDA, infoOrganizacion } from './coloresOrganizaciones'

export const DATOS = {
  corredorPrincipal: corredorPenaflor,
  corredores:        corredoresCercanos,
  tianguis:          tianguisCercanos,
  propuestas:        propuestaReubicacion,
  puestos:           puestosViaPublica,
}

const puestos    = puestosViaPublica.features
const zonas      = [...corredorPenaflor.features, ...tianguisCercanos.features, ...corredoresCercanos.features]
const propuestas = propuestaReubicacion.features

/** Las problemáticas que empiezan con "Por confirmar" son pendientes, no hallazgos. */
export function esPendiente(texto) {
  return /^por confirmar/i.test(texto.trim())
}

/** Agrupa las variantes de redacción de las incidencias levantadas en campo. */
export function normalizarIncidencia(texto) {
  const t = texto.trim().toLowerCase()
  if (t.includes('basura'))          return 'Deja basura'
  if (t.includes('metraje'))         return 'Excede el metraje'
  if (t.includes('estacionamiento')) return 'Obstruye cajón de estacionamiento'
  return texto.trim()
}

export function tieneIncidencia(feature) {
  return Boolean(feature.properties.denuncia?.trim())
}

/** Un puesto sin "estatus" se considera habilitado (p. ej. uno recién agregado). */
export function estaHabilitado(feature) {
  return feature.properties.estatus?.trim().toLowerCase() !== 'deshabilitado'
}

function contar(items, clave) {
  const m = new Map()
  for (const it of items) {
    const k = clave(it)
    m.set(k, (m.get(k) ?? 0) + 1)
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1])
}

// ── Puestos ──
// Los indicadores se calculan sobre los puestos habilitados; los deshabilitados
// se conservan en el mapa como registro histórico.
const habilitados        = puestos.filter(estaHabilitado)
const totalPuestos       = habilitados.length
const puestosIncidencia  = habilitados.filter(tieneIncidencia)

const porOrganizacion = contar(habilitados, f => f.properties.organizacion || 'Desconocido')
  .map(([clave, valor]) => ({ ...infoOrganizacion(clave), valor }))
  // "Sin identificar" siempre al final
  .sort((a, b) => (a.color === ORGANIZACION_DESCONOCIDA.color) - (b.color === ORGANIZACION_DESCONOCIDA.color) || b.valor - a.valor)

const incidenciasPorTipo = contar(puestosIncidencia, f => normalizarIncidencia(f.properties.denuncia))
  .map(([etiqueta, valor]) => ({ etiqueta, valor }))

const organizacionesIdentificadas = new Set(
  habilitados.map(f => f.properties.organizacion).filter(o => ORGANIZACIONES.some(x => x.clave === o)),
).size

// ── Predio ocupado y propuestas ──
const superficieOcupada = corredorPenaflor.features
  .reduce((s, f) => s + (f.properties.metros_cuadrados ?? 0), 0)

const predios = propuestas.map(f => ({
  feature:    f,
  nombre:     f.properties.nombre.replace(/predio propuesto de reubicaci[oó]n/i, 'Predio'),
  m2:         f.properties.metros_cuadrados ?? 0,
  dimensiones: f.properties.dimensiones,
  pctOcupada: superficieOcupada ? (f.properties.metros_cuadrados ?? 0) / superficieOcupada : null,
}))

const superficiePropuesta = predios.reduce((s, p) => s + p.m2, 0)

// ── Zonas de atención (polígonos con actividad) ──
const zonasAtencion = zonas.map(f => {
  const p = f.properties
  return {
    feature:       f,
    nombre:        p.nombre,
    tipo:          p.tipo,
    estatus:       p.estatus,
    problematicas: (p.problematicas ?? []).filter(x => !esPendiente(x)).length,
    denuncias:     p.denuncias?.length ?? 0,
  }
}).sort((a, b) => (b.denuncias - a.denuncias) || (b.problematicas - a.problematicas))

const denunciasConFolio = zonas.reduce((s, f) => s + (f.properties.denuncias?.length ?? 0), 0)

export const INDICADORES = {
  totalPuestos,
  puestosRegistrados: puestos.length,
  puestosDeshabilitados: puestos.length - habilitados.length,
  deshabilitadosPorOrganizacion: Object.fromEntries(
    contar(puestos.filter(f => !estaHabilitado(f)), f => f.properties.organizacion || 'Desconocido'),
  ),
  puestosConIncidencia: puestosIncidencia.length,
  pctIncidencia: totalPuestos ? puestosIncidencia.length / totalPuestos : 0,
  organizacionesIdentificadas,
  porOrganizacion,
  incidenciasPorTipo,
  superficieOcupada,
  superficiePropuesta,
  predios,
  zonasAtencion,
  denunciasConFolio,
}

// ── Formato ──
const nf = new Intl.NumberFormat('es-MX')
export const num = n => nf.format(n)
export const pct = n => `${Math.round(n * 100)} %`
