// Catálogo único de organizaciones: clave tal como aparece en el GeoJSON,
// nombre para mostrar y color en el mapa. El orden define el de la leyenda.
export const ORGANIZACIONES = [
  { clave: 'FECOPSE',              nombre: 'FECOPSE',              color: '#1e3a8a' }, // azul oscuro
  { clave: 'FETAQ',                nombre: 'FETAQ',                color: '#a855f7' }, // morado
  { clave: 'Ignacio Zaragoza',     nombre: 'Ignacio Zaragoza',     color: '#ca8a04' }, // amarillo
  { clave: 'Francisco Villa',      nombre: 'Francisco Villa',      color: '#dc2626' }, // rojo
  { clave: 'Queretaro de Arteaga', nombre: 'Querétaro de Arteaga', color: '#3b82f6' }, // azul claro
  { clave: '28 de Octubre',        nombre: '28 de Octubre',        color: '#15803d' }, // verde
]

export const ORGANIZACION_DESCONOCIDA = {
  clave: 'Desconocido', nombre: 'Sin identificar', color: '#6b7280',
}

const POR_CLAVE = Object.fromEntries(ORGANIZACIONES.map(o => [o.clave, o]))

/** Devuelve { clave, nombre, color } para la organización de un puesto. */
export function infoOrganizacion(clave) {
  return POR_CLAVE[clave] ?? { ...ORGANIZACION_DESCONOCIDA, clave: clave || 'Desconocido' }
}

export function getColorOrganizacion(clave) {
  return infoOrganizacion(clave).color
}

// Tipos de polígono: color, etiqueta y si el contorno va punteado
export const TIPOS_POLIGONO = {
  'corredor-principal':    { color: '#dc2626', etiqueta: 'Predio municipal ocupado',  corta: 'Predio ocupado' },
  'corredor':              { color: '#ea580c', etiqueta: 'Corredores cercanos',       corta: 'Corredor' },
  'tianguis':              { color: '#16a34a', etiqueta: 'Tianguis cercanos',         corta: 'Tianguis' },
  'propuesta-reubicacion': { color: '#0e7490', etiqueta: 'Predios propuestos para reubicación', corta: 'Propuesta de reubicación', punteado: true },
}

export const TIPO_DESCONOCIDO = { color: '#6b7280', etiqueta: 'Otro', corta: 'Otro' }

export function infoTipo(tipo) {
  return TIPOS_POLIGONO[tipo] ?? TIPO_DESCONOCIDO
}

// Capas de polígonos del mapa, en orden de dibujo
export const CAPAS_POLIGONO = [
  { id: 'corredorPrincipal', tipo: 'corredor-principal' },
  { id: 'tianguis',          tipo: 'tianguis' },
  { id: 'corredores',        tipo: 'corredor' },
  { id: 'propuestas',        tipo: 'propuesta-reubicacion' },
]
