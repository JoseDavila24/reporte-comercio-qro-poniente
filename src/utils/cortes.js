// Cortes del reporte: una fotografía en JSON de todos los datos e indicadores
// en un momento dado, para compararla con el estado actual más adelante.
import { REPORTE, ORGANIZACIONES, POLIGONOS, PUESTOS } from '../data'
import { CAPAS_POLIGONO } from './catalogos'
import { INDICADORES } from './indicadores'

const TIPO_CORTE = 'corte-reporte-comercio'
const VERSION_CORTE = 1

// Claves de las capas de polígonos dentro del corte (mismo nombre que su archivo)
const CAPAS_EN_CORTE = {
  predio_ocupado:      'predioOcupado',
  tianguis:            'tianguis',
  predios_reubicacion: 'prediosReubicacion',
}

// ── Crear y descargar ──

const dos = n => String(n).padStart(2, '0')

/** Fecha y hora local en ISO 8601 con zona horaria: "2026-12-12T15:30:00-06:00" */
function isoLocal(fecha) {
  const desfase = -fecha.getTimezoneOffset()
  const signo = desfase >= 0 ? '+' : '-'
  const zona = `${signo}${dos(Math.floor(Math.abs(desfase) / 60))}:${dos(Math.abs(desfase) % 60)}`
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`
    + `T${dos(fecha.getHours())}:${dos(fecha.getMinutes())}:${dos(fecha.getSeconds())}${zona}`
}

const formatoFechaHora = new Intl.DateTimeFormat('es-MX', { dateStyle: 'long', timeStyle: 'short' })

const coleccion = features => ({ type: 'FeatureCollection', features })

function indicadoresDelCorte() {
  const I = INDICADORES
  return {
    puestos_registrados:          I.puestosRegistrados,
    puestos_habilitados:          I.puestosHabilitados,
    puestos_deshabilitados:       I.puestosDeshabilitados,
    puestos_con_incidencia:       I.puestosConIncidencia,
    organizaciones_identificadas: I.organizacionesIdentificadas,
    superficie_ocupada_m2:        I.superficieOcupada,
    puestos_habilitados_por_organizacion: Object.fromEntries(I.porOrganizacion.map(o => [o.id || 'sin-identificar', o.puestos])),
  }
}

/** Corte con el estado actual del reporte. */
export function crearCorte(fecha = new Date()) {
  return {
    encabezado: {
      tipo:           TIPO_CORTE,
      version:        VERSION_CORTE,
      generado:       isoLocal(fecha),
      generado_texto: formatoFechaHora.format(fecha),
      reporte:        REPORTE,
    },
    indicadores: indicadoresDelCorte(),
    datos: {
      organizaciones: ORGANIZACIONES,
      ...Object.fromEntries(Object.entries(CAPAS_EN_CORTE).map(([clave, capa]) => [clave, coleccion(POLIGONOS[capa])])),
      puestos: coleccion(PUESTOS),
    },
  }
}

/** "corte-2026-12-12-1530.json" */
export function nombreArchivoCorte(fecha = new Date()) {
  return `corte-${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}-${dos(fecha.getHours())}${dos(fecha.getMinutes())}.json`
}

export function descargarJSON(objeto, nombreArchivo) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(objeto, null, 2)], { type: 'application/json' }))
  const enlace = Object.assign(document.createElement('a'), { href: url, download: nombreArchivo })
  enlace.click()
  URL.revokeObjectURL(url)
}

// ── Leer ──

/** Interpreta el texto de un archivo de corte; lanza un Error con un mensaje legible si no es válido. */
export function leerCorte(texto) {
  let corte
  try {
    corte = JSON.parse(texto)
  } catch {
    throw new Error('El archivo no es un JSON válido.')
  }
  if (corte?.encabezado?.tipo !== TIPO_CORTE) throw new Error('El archivo no es un corte de este reporte.')
  if (corte.encabezado.version !== VERSION_CORTE) {
    throw new Error(`El corte es de la versión ${corte.encabezado.version} y esta página lee la versión ${VERSION_CORTE}.`)
  }
  const capasFaltantes = ['organizaciones', 'puestos', ...Object.keys(CAPAS_EN_CORTE)].filter(c => !corte.datos?.[c])
  if (capasFaltantes.length) throw new Error(`Al corte le faltan datos: ${capasFaltantes.join(', ')}.`)
  return corte
}

// ── Comparar ──

const ETIQUETAS_CAMPO = {
  numero: 'Número', giro: 'Giro', organizacion: 'Organización', dias: 'Días',
  hora_inicio: 'Hora de inicio', hora_fin: 'Hora de fin', estatus: 'Estatus', fecha_baja: 'Fecha de baja',
  incidencia: 'Incidencia', notas: 'Notas',
  nombre: 'Nombre', ubicacion: 'Ubicación', superficie_m2: 'Superficie (m²)', medidas: 'Medidas',
  descripcion: 'Descripción', operacion: 'Operación', contacto: 'Contacto', fotos_url: 'Fotos',
  problematicas: 'Problemáticas', quejas: 'Quejas', acciones: 'Acciones', evaluacion: 'Evaluación',
  color: 'Color',
}

const ETIQUETAS_INDICADOR = {
  puestos_registrados:          'Puestos registrados',
  puestos_habilitados:          'Puestos habilitados',
  puestos_deshabilitados:       'Puestos deshabilitados',
  puestos_con_incidencia:       'Puestos con incidencia',
  organizaciones_identificadas: 'Organizaciones identificadas',
  superficie_ocupada_m2:        'Predio ocupado (m²)',
}

const iguales = (a, b) => JSON.stringify(a) === JSON.stringify(b)

function textoValor(campo, valor, nombresOrganizacion) {
  if (valor === null || valor === undefined) return '—'
  if (campo === 'organizacion') return valor ? nombresOrganizacion[valor] ?? valor : 'Sin identificar'
  if (valor === '') return '(vacío)'
  return String(valor)
}

// Elementos de una lista como texto: las quejas se identifican por folio
const textoElemento = x => (typeof x === 'object' && x !== null ? `${x.folio} (${x.tipo})` : String(x))

/** Elementos agregados y quitados entre dos versiones de una lista. */
function diferenciaListas(antes = [], despues = []) {
  const a = antes.map(textoElemento)
  const d = despues.map(textoElemento)
  return { agregados: d.filter(x => !a.includes(x)), quitados: a.filter(x => !d.includes(x)) }
}

/** Distancia aproximada en metros entre dos posiciones [lng, lat]. */
function distanciaMetros([lng1, lat1], [lng2, lat2]) {
  const rad = Math.PI / 180
  const x = (lng2 - lng1) * rad * Math.cos(((lat1 + lat2) / 2) * rad)
  const y = (lat2 - lat1) * rad
  return Math.round(Math.hypot(x, y) * 6371000)
}

/** Cambios campo por campo entre dos versiones de un mismo elemento. */
function cambiosEntre(antes, despues, nombres) {
  const cambios = []
  const campos = new Set([...Object.keys(antes.properties ?? {}), ...Object.keys(despues.properties ?? {})])
  for (const campo of campos) {
    const a = antes.properties?.[campo]
    const d = despues.properties?.[campo]
    if (iguales(a, d)) continue
    const etiqueta = ETIQUETAS_CAMPO[campo] ?? campo
    if (Array.isArray(a) || Array.isArray(d)) {
      const { agregados, quitados } = diferenciaListas(a, d)
      // Un cambio sólo de orden no se reporta
      if (agregados.length || quitados.length) cambios.push({ campo: etiqueta, agregados, quitados })
    } else {
      cambios.push({
        campo: etiqueta,
        antes: textoValor(campo, a, nombres.antes),
        despues: textoValor(campo, d, nombres.despues),
      })
    }
  }
  if (antes.geometry && !iguales(antes.geometry, despues.geometry)) {
    const detalle = despues.geometry.type === 'Point'
      ? `se movió ${distanciaMetros(antes.geometry.coordinates, despues.geometry.coordinates)} m`
      : 'cambió la forma'
    cambios.push({ campo: 'Ubicación en el mapa', antes: '', despues: detalle })
  }
  return cambios
}

/** Compara dos listas de elementos por id. */
function compararPorId(anteriores, actuales, nombres) {
  const porIdAnterior = new Map(anteriores.map(x => [x.id, x]))
  const idsActuales = new Set(actuales.map(x => x.id))
  const resultado = { nuevos: [], eliminados: [], modificados: [] }

  for (const actual of actuales) {
    const anterior = porIdAnterior.get(actual.id)
    if (!anterior) resultado.nuevos.push(actual)
    else {
      const cambios = cambiosEntre(anterior, actual, nombres)
      if (cambios.length) resultado.modificados.push({ elemento: actual, anterior, cambios })
    }
  }
  resultado.eliminados = anteriores.filter(x => !idsActuales.has(x.id))
  return resultado
}

// Las organizaciones del catálogo no son features: se adaptan para compararlas igual
const comoElemento = o => ({ id: o.id, properties: { nombre: o.nombre, color: o.color } })

/**
 * Compara un corte anterior con el estado actual. Los elementos "actuales" del
 * resultado son los mismos objetos que usa el mapa, para poder seleccionarlos.
 */
export function compararConActual(corte) {
  const anterior = corte.datos
  const nombres = {
    antes:   Object.fromEntries(anterior.organizaciones.map(o => [o.id, o.nombre])),
    despues: Object.fromEntries(ORGANIZACIONES.map(o => [o.id, o.nombre])),
  }

  // Puestos: los cambios de estatus se separan del resto de modificaciones
  const puestos = compararPorId(anterior.puestos.features, PUESTOS, nombres)
  const cambioEstatus = estatus => m => m.anterior.properties.estatus !== estatus && m.elemento.properties.estatus === estatus
  const deshabilitados = puestos.modificados.filter(cambioEstatus('deshabilitado'))
  const rehabilitados = puestos.modificados.filter(cambioEstatus('habilitado'))

  const poligonos = CAPAS_POLIGONO.map(capa => {
    const clave = Object.keys(CAPAS_EN_CORTE).find(k => CAPAS_EN_CORTE[k] === capa.id)
    return { capa, ...compararPorId(anterior[clave].features, POLIGONOS[capa.id], nombres) }
  })

  const organizaciones = compararPorId(
    anterior.organizaciones.map(comoElemento), ORGANIZACIONES.map(comoElemento), nombres,
  )

  const actuales = indicadoresDelCorte()
  const indicadores = Object.entries(ETIQUETAS_INDICADOR).map(([clave, etiqueta]) => ({
    etiqueta,
    antes: corte.indicadores?.[clave] ?? null,
    despues: actuales[clave],
  }))

  const totalCambios = puestos.nuevos.length + puestos.eliminados.length + puestos.modificados.length
    + poligonos.reduce((s, p) => s + p.nuevos.length + p.eliminados.length + p.modificados.length, 0)
    + organizaciones.nuevos.length + organizaciones.eliminados.length + organizaciones.modificados.length

  return {
    generado: corte.encabezado.generado_texto,
    indicadores,
    puestos: {
      nuevos: puestos.nuevos,
      deshabilitados,
      rehabilitados,
      modificados: puestos.modificados.filter(m => !deshabilitados.includes(m) && !rehabilitados.includes(m)),
      eliminados: puestos.eliminados,
    },
    poligonos,
    organizaciones,
    totalCambios,
  }
}
