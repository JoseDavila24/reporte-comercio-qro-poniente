// Catálogos visuales del reporte: organizaciones y capas de polígonos.

// Clave tal como aparece en el GeoJSON, nombre para mostrar y color en el mapa.
// El orden es el de la leyenda.
const ORGANIZACIONES = [
  { clave: 'FECOPSE',              nombre: 'FECOPSE',              color: '#1e3a8a' },
  { clave: 'FETAQ',                nombre: 'FETAQ',                color: '#a855f7' },
  { clave: 'Ignacio Zaragoza',     nombre: 'Ignacio Zaragoza',     color: '#ca8a04' },
  { clave: 'Francisco Villa',      nombre: 'Francisco Villa',      color: '#dc2626' },
  { clave: 'Queretaro de Arteaga', nombre: 'Querétaro de Arteaga', color: '#3b82f6' },
  { clave: '28 de Octubre',        nombre: '28 de Octubre',        color: '#15803d' },
]

export const ORGANIZACION_DESCONOCIDA = { clave: 'Desconocido', nombre: 'Sin identificar', color: '#6b7280' }

// Opciones del filtro por organización, en orden de leyenda
export const OPCIONES_ORGANIZACION = [...ORGANIZACIONES, ORGANIZACION_DESCONOCIDA]

const ORGANIZACION_POR_CLAVE = Object.fromEntries(ORGANIZACIONES.map(o => [o.clave, o]))

/** Organización de un puesto. Las que no están en el catálogo cuentan como "Sin identificar". */
export function organizacionDe(puesto) {
  return ORGANIZACION_POR_CLAVE[puesto.properties.organizacion] ?? ORGANIZACION_DESCONOCIDA
}

// Capas de polígonos, en orden de dibujo. `tipo` es el valor de properties.tipo.
export const CAPAS_POLIGONO = [
  { id: 'corredorPrincipal', tipo: 'corredor-principal',    color: '#dc2626', etiqueta: 'Predio municipal ocupado',            corta: 'Predio ocupado' },
  { id: 'tianguis',          tipo: 'tianguis',              color: '#16a34a', etiqueta: 'Tianguis cercanos',                   corta: 'Tianguis' },
  { id: 'propuestas',        tipo: 'propuesta-reubicacion', color: '#0e7490', etiqueta: 'Predios propuestos para reubicación', corta: 'Propuesta de reubicación', punteado: true },
]

const CAPA_POR_TIPO = Object.fromEntries(CAPAS_POLIGONO.map(c => [c.tipo, c]))
const TIPO_OTRO = { color: '#6b7280', etiqueta: 'Otro', corta: 'Otro' }

/** Color y etiquetas del tipo de un polígono. */
export function tipoDe(poligono) {
  return CAPA_POR_TIPO[poligono.properties.tipo] ?? TIPO_OTRO
}
