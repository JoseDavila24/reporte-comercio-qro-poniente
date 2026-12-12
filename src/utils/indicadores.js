// Indicadores del reporte, calculados a partir de los datos para que el
// resumen se actualice solo cuando cambian los GeoJSON.
import { POLIGONOS, PUESTOS, PROBLEMATICAS_COMUNES } from '../data'
import { OPCIONES_ORGANIZACION, ORGANIZACION_DESCONOCIDA, organizacionDe } from './catalogos'

export function tieneIncidencia(puesto) {
  return Boolean(puesto.properties.denuncia?.trim())
}

/** Un puesto sin "estatus" se considera habilitado (p. ej. uno recién agregado). */
export function estaHabilitado(puesto) {
  return puesto.properties.estatus?.trim().toLowerCase() !== 'deshabilitado'
}

/**
 * Problemática común (data/problematicas-comunes.json) a la que corresponde la
 * incidencia de un puesto. Si ninguna coincide, se usa el texto tal cual.
 */
export function problematicaDe(puesto) {
  const texto = puesto.properties.denuncia.trim()
  const minusculas = texto.toLowerCase()
  return PROBLEMATICAS_COMUNES.find(p => p.palabras_clave.some(k => minusculas.includes(k.toLowerCase())))
    ?? { titulo: texto, nota: '' }
}

function contarPorOrganizacion(puestos) {
  const conteo = {}
  for (const f of puestos) {
    const { clave } = organizacionDe(f)
    conteo[clave] = (conteo[clave] ?? 0) + 1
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
const porOrganizacion = OPCIONES_ORGANIZACION
  .map(o => ({ ...o, puestos: habilitadosPorOrganizacion[o.clave] ?? 0 }))
  .filter(o => o.puestos > 0)
  .sort((a, b) =>
    (a.clave === ORGANIZACION_DESCONOCIDA.clave) - (b.clave === ORGANIZACION_DESCONOCIDA.clave)
    || b.puestos - a.puestos)

const problematicasPorTitulo = new Map()
for (const f of conIncidencia) {
  const p = problematicaDe(f)
  const grupo = problematicasPorTitulo.get(p.titulo) ?? { titulo: p.titulo, nota: p.nota, puestos: 0 }
  grupo.puestos += 1
  problematicasPorTitulo.set(p.titulo, grupo)
}

// ── Polígonos ──
const predioOcupado = POLIGONOS.corredorPrincipal.features

const zonasAtencion = [...predioOcupado, ...POLIGONOS.tianguis.features]
  .map(f => ({
    feature:       f,
    nombre:        f.properties.nombre,
    problematicas: f.properties.problematicas?.length ?? 0,
    quejas:        f.properties.denuncias?.length ?? 0,
  }))
  .sort((a, b) => (b.quejas - a.quejas) || (b.problematicas - a.problematicas))

const predios = POLIGONOS.propuestas.features.map(f => ({
  feature: f,
  nombre:  f.properties.nombre.replace(/predio propuesto de reubicaci[oó]n/i, 'Predio'),
  m2:      f.properties.metros_cuadrados ?? null,
  enlace:  f.properties.imagen_url ?? null,
}))

export const INDICADORES = {
  puestosRegistrados:    PUESTOS.length,
  puestosHabilitados:    habilitados.length,
  puestosDeshabilitados: deshabilitados.length,
  puestosConIncidencia:  conIncidencia.length,
  pctIncidencia:         habilitados.length ? conIncidencia.length / habilitados.length : 0,
  organizacionesIdentificadas: porOrganizacion.filter(o => o.clave !== ORGANIZACION_DESCONOCIDA.clave).length,
  porOrganizacion,
  habilitadosPorOrganizacion,
  deshabilitadosPorOrganizacion,
  problematicasComunes: [...problematicasPorTitulo.values()].sort((a, b) => b.puestos - a.puestos),
  superficieOcupada: predioOcupado.reduce((s, f) => s + (f.properties.metros_cuadrados ?? 0), 0),
  zonasAtencion,
  predios,
}

// ── Formato ──
const formatoNumero = new Intl.NumberFormat('es-MX')
export const num = n => formatoNumero.format(n)
export const pct = n => `${Math.round(n * 100)} %`
