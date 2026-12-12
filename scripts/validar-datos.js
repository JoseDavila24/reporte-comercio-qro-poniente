// Valida que los archivos de src/data cumplan su esquema.
// Uso: npm run validar  (también corre antes de `npm run dev` y `npm run build`)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const DIR = join(import.meta.dirname, '..', 'src', 'data')
const errores = []

// ── Tipos de campo ──
const esTexto = v => typeof v === 'string'
const TIPOS = {
  texto:         { ok: esTexto, msg: 'debe ser texto ("" si no hay dato)' },
  textoRequerido:{ ok: v => esTexto(v) && v.trim() !== '', msg: 'es obligatorio' },
  entero:        { ok: v => Number.isInteger(v) && v > 0, msg: 'debe ser un número entero positivo' },
  numeroOpcional:{ ok: v => v === null || (typeof v === 'number' && v > 0), msg: 'debe ser un número positivo o null' },
  url:           { ok: v => v === '' || /^https:\/\/\S+$/.test(v), msg: 'debe ser un enlace https:// o ""' },
  hora:          { ok: v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v), msg: 'debe tener formato HH:MM en 24 h (p. ej. "07:00")' },
  mes:           { ok: v => v === '' || /^\d{4}-(0[1-9]|1[0-2])$/.test(v), msg: 'debe tener formato AAAA-MM (p. ej. "2026-11") o ""' },
  estatus:       { ok: v => v === 'habilitado' || v === 'deshabilitado', msg: 'debe ser "habilitado" o "deshabilitado"' },
  color:         { ok: v => /^#[0-9a-f]{6}$/i.test(v), msg: 'debe ser un color hexadecimal (p. ej. "#1e3a8a")' },
  idCatalogo:    { ok: v => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), msg: 'debe ir en minúsculas, sin acentos ni espacios (p. ej. "fecopse")' },
  listaTexto:    { ok: v => Array.isArray(v) && v.every(x => esTexto(x) && x.trim()), msg: 'debe ser una lista de textos ([] si no hay)' },
  quejas:        {
    ok: v => Array.isArray(v) && v.every(q => q && esTexto(q.folio) && q.folio.trim() && esTexto(q.tipo)
      && Object.keys(q).sort().join() === 'folio,tipo'),
    msg: 'debe ser una lista de { "folio": "...", "tipo": "..." } ([] si no hay)',
  },
}

// ── Esquemas ──
const ESQUEMA_ZONA = {
  nombre: 'textoRequerido', organizacion: 'texto', ubicacion: 'texto', superficie_m2: 'numeroOpcional',
  descripcion: 'texto', operacion: 'texto', contacto: 'texto', fotos_url: 'url',
  problematicas: 'listaTexto', quejas: 'quejas', acciones: 'listaTexto', evaluacion: 'texto',
}

const CAPAS = {
  'predio-ocupado.geojson':      { geometria: 'Polygon', esquema: ESQUEMA_ZONA },
  'tianguis.geojson':            { geometria: 'Polygon', esquema: ESQUEMA_ZONA },
  'predios-reubicacion.geojson': {
    geometria: 'Polygon',
    esquema: { nombre: 'textoRequerido', ubicacion: 'texto', superficie_m2: 'numeroOpcional', medidas: 'texto', fotos_url: 'url' },
  },
  'puestos.geojson': {
    geometria: 'Point',
    esquema: {
      numero: 'entero', giro: 'textoRequerido', organizacion: 'texto', dias: 'textoRequerido',
      hora_inicio: 'hora', hora_fin: 'hora', estatus: 'estatus', fecha_baja: 'mes', incidencia: 'texto', notas: 'texto',
    },
  },
}

const ESQUEMA_ORGANIZACION = { id: 'idCatalogo', nombre: 'textoRequerido', color: 'color' }
const ESQUEMA_REPORTE = {
  tipo_documento: 'textoRequerido', titulo: 'textoRequerido', zona: 'textoRequerido', municipio: 'textoRequerido',
  fecha_corte: 'texto', elaboro: 'texto', fuente: 'texto',
}

// ── Utilidades ──
function leer(archivo) {
  try {
    return JSON.parse(readFileSync(join(DIR, archivo), 'utf8'))
  } catch (e) {
    errores.push(`${archivo}: no se pudo leer como JSON (${e.message})`)
    return null
  }
}

function validarObjeto(obj, esquema, donde) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    errores.push(`${donde}: debe ser un objeto`)
    return
  }
  for (const campo of Object.keys(esquema)) {
    if (!(campo in obj)) errores.push(`${donde}: falta el campo "${campo}"`)
    else if (!TIPOS[esquema[campo]].ok(obj[campo])) errores.push(`${donde} › ${campo}: ${TIPOS[esquema[campo]].msg}`)
  }
  for (const campo of Object.keys(obj)) {
    if (!(campo in esquema)) errores.push(`${donde}: campo desconocido "${campo}"`)
  }
}

const esPosicion = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)

function validarGeometria(g, tipo, donde) {
  if (!g || g.type !== tipo) {
    errores.push(`${donde} › geometry: debe ser de tipo ${tipo}`)
    return
  }
  if (tipo === 'Point' && !esPosicion(g.coordinates)) errores.push(`${donde} › geometry: coordenadas inválidas`)
  if (tipo === 'Polygon') {
    const anillo = g.coordinates?.[0]
    if (!Array.isArray(anillo) || anillo.length < 4 || !anillo.every(esPosicion)) {
      errores.push(`${donde} › geometry: el polígono necesita al menos 4 puntos`)
    } else if (anillo[0].join() !== anillo.at(-1).join()) {
      errores.push(`${donde} › geometry: el polígono no está cerrado (el último punto debe ser igual al primero)`)
    }
  }
}

function buscarDuplicados(valores, etiqueta, archivo) {
  const vistos = new Set()
  for (const v of valores) {
    if (vistos.has(v)) errores.push(`${archivo}: ${etiqueta} repetido "${v}"`)
    vistos.add(v)
  }
}

// ── Catálogos ──
const organizaciones = leer('organizaciones.json')
if (organizaciones && !Array.isArray(organizaciones)) errores.push('organizaciones.json: debe ser una lista')
const listaOrganizaciones = Array.isArray(organizaciones) ? organizaciones : []
listaOrganizaciones.forEach((o, i) => validarObjeto(o, ESQUEMA_ORGANIZACION, `organizaciones.json › elemento ${i + 1}`))
buscarDuplicados(listaOrganizaciones.map(o => o.id), 'id', 'organizaciones.json')
const idsOrganizacion = new Set(listaOrganizaciones.map(o => o.id))

const reporte = leer('reporte.json')
if (reporte) validarObjeto(reporte, ESQUEMA_REPORTE, 'reporte.json')

// ── Capas ──
const todosLosIds = []
for (const [archivo, { geometria, esquema }] of Object.entries(CAPAS)) {
  const datos = leer(archivo)
  if (!datos) continue
  if (datos.type !== 'FeatureCollection' || !Array.isArray(datos.features)) {
    errores.push(`${archivo}: debe ser un FeatureCollection con una lista "features"`)
    continue
  }

  datos.features.forEach((f, i) => {
    const p = f.properties ?? {}
    const nombre = p.numero ? `Puesto ${p.numero}` : p.nombre || `elemento ${i + 1}`
    const donde = `${archivo} › ${nombre}`

    if (f.type !== 'Feature') errores.push(`${donde}: "type" debe ser "Feature"`)
    if (typeof f.id !== 'string' || !f.id.trim()) errores.push(`${donde}: falta el "id"`)
    else todosLosIds.push(f.id)

    validarGeometria(f.geometry, geometria, donde)
    validarObjeto(f.properties, esquema, donde)

    if ('organizacion' in esquema && p.organizacion && !idsOrganizacion.has(p.organizacion)) {
      errores.push(`${donde} › organizacion: "${p.organizacion}" no existe en organizaciones.json ("" = sin identificar)`)
    }
    if (archivo === 'puestos.geojson') {
      if (p.estatus === 'deshabilitado' && !p.fecha_baja) errores.push(`${donde} › fecha_baja: obligatoria si el puesto está deshabilitado`)
      if (p.estatus === 'habilitado' && p.fecha_baja) errores.push(`${donde} › fecha_baja: debe ir vacía si el puesto está habilitado`)
    }
  })

  if (archivo === 'puestos.geojson') buscarDuplicados(datos.features.map(f => f.properties?.numero), 'numero', archivo)
}
buscarDuplicados(todosLosIds, 'id', 'src/data')

// ── Resultado ──
if (errores.length) {
  console.error(`\n✖ Datos con ${errores.length} ${errores.length === 1 ? 'error' : 'errores'}:\n`)
  for (const e of errores) console.error(`  • ${e}`)
  console.error('')
  process.exit(1)
}
console.log('✓ Datos válidos')
