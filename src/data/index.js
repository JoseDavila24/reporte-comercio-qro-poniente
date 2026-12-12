// Punto único de carga de los datos del reporte.
import corredorPenaflor     from './corredor-penaflor.geojson'
import tianguisCercanos     from './tianguis-cercanos.geojson'
import propuestaReubicacion from './propuesta-reubicacion.geojson'
import puestosViaPublica    from './puestos-via-publica.geojson'

export { default as PROBLEMATICAS_COMUNES } from './problematicas-comunes.json'

// Colecciones de polígonos, por id de capa (ver CAPAS_POLIGONO en utils/catalogos.js)
export const POLIGONOS = {
  corredorPrincipal: corredorPenaflor,
  tianguis:          tianguisCercanos,
  propuestas:        propuestaReubicacion,
}

export const PUESTOS = puestosViaPublica.features
