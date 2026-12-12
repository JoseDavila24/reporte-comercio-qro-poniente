// Cómo se presentan las organizaciones y las capas de polígonos.
import { ORGANIZACIONES, capaDe } from '../data'

export const ORGANIZACION_DESCONOCIDA = { id: '', nombre: 'Sin identificar', color: '#6b7280' }

// Opciones del filtro por organización, en orden de leyenda
export const OPCIONES_ORGANIZACION = [...ORGANIZACIONES, ORGANIZACION_DESCONOCIDA]

const ORGANIZACION_POR_ID = Object.fromEntries(ORGANIZACIONES.map(o => [o.id, o]))

/** Organización de un puesto o zona; vacía o fuera del catálogo cuenta como "Sin identificar". */
export function organizacionDe(feature) {
  return ORGANIZACION_POR_ID[feature.properties.organizacion] ?? ORGANIZACION_DESCONOCIDA
}

// Capas de polígonos, en orden de dibujo. `id` coincide con las claves de POLIGONOS.
export const CAPAS_POLIGONO = [
  { id: 'predioOcupado',      color: '#dc2626', etiqueta: 'Predio municipal ocupado',            corta: 'Predio ocupado' },
  { id: 'tianguis',           color: '#16a34a', etiqueta: 'Tianguis cercanos',                   corta: 'Tianguis' },
  { id: 'prediosReubicacion', color: '#0e7490', etiqueta: 'Predios propuestos para reubicación', corta: 'Propuesta de reubicación', punteado: true },
]

const CAPA_POR_ID = Object.fromEntries(CAPAS_POLIGONO.map(c => [c.id, c]))

/** Color y etiquetas de la capa de un polígono. */
export function capaVisualDe(poligono) {
  return CAPA_POR_ID[capaDe(poligono)]
}
