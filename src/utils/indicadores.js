// Todos los indicadores del reporte se calculan aquí a partir de los GeoJSON,
// para que el resumen se actualice solo cuando cambian los datos.
import corredorPenaflor     from '../data/corredor-penaflor.geojson'
import corredoresCercanos   from '../data/corredores-cercanos.geojson'
import tianguisCercanos     from '../data/tianguis-cercanos.geojson'
import puestosViaPublica    from '../data/puestos-via-publica.geojson'
import propuestaReubicacion from '../data/propuesta-reubicacion.geojson'
import PROBLEMATICAS_COMUNES from '../data/problematicas-comunes.json'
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

/**
 * Busca la problemática común (src/data/problematicas-comunes.json) a la que
 * corresponde el texto de incidencia de un puesto. Si ninguna coincide, se
 * devuelve una entrada con el texto tal cual.
 */
export function problematicaDe(texto) {
  const t = texto.trim().toLowerCase()
  return PROBLEMATICAS_COMUNES.find(p => p.palabras_clave.some(k => t.includes(k.toLowerCase())))
    ?? { titulo: texto.trim(), nota: '' }
}

export function normalizarIncidencia(texto) {
  return problematicaDe(texto).titulo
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

const problematicasComunes = contar(puestosIncidencia, f => normalizarIncidencia(f.properties.denuncia))
  .map(([titulo, puestos]) => ({ ...problematicaDe(titulo), titulo, puestos }))

const organizacionesIdentificadas = new Set(
  habilitados.map(f => f.properties.organizacion).filter(o => ORGANIZACIONES.some(x => x.clave === o)),
).size

// ── Predio ocupado y propuestas ──
const superficieOcupada = corredorPenaflor.features
  .reduce((s, f) => s + (f.properties.metros_cuadrados ?? 0), 0)

const predios = propuestas.map(f => ({
  feature: f,
  nombre:  f.properties.nombre.replace(/predio propuesto de reubicaci[oó]n/i, 'Predio'),
  m2:      f.properties.metros_cuadrados ?? null,
  enlace:  f.properties.imagen_url ?? null,
}))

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
  problematicasComunes,
  superficieOcupada,
  predios,
  zonasAtencion,
}

// ── Formato ──
const nf = new Intl.NumberFormat('es-MX')
export const num = n => nf.format(n)
export const pct = n => `${Math.round(n * 100)} %`
