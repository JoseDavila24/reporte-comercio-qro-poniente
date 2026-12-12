// Punto único de carga de los datos del reporte.
// El esquema de cada archivo está documentado en el README y lo comprueba scripts/validar-datos.js.
import predioOcupado      from './predio-ocupado.geojson'
import tianguis           from './tianguis.geojson'
import prediosReubicacion from './predios-reubicacion.geojson'
import puestos            from './puestos.geojson'

export { default as REPORTE } from './reporte.json'
export { default as ORGANIZACIONES } from './organizaciones.json'

// Polígonos por id de capa. El archivo define a qué capa pertenece cada polígono.
export const POLIGONOS = {
  predioOcupado:      predioOcupado.features,
  tianguis:           tianguis.features,
  prediosReubicacion: prediosReubicacion.features,
}

export const PUESTOS = puestos.features

const CAPA_POR_POLIGONO = new Map(
  Object.entries(POLIGONOS).flatMap(([capa, features]) => features.map(f => [f, capa])),
)

/** Id de la capa a la que pertenece un polígono. */
export function capaDe(poligono) {
  return CAPA_POR_POLIGONO.get(poligono)
}
