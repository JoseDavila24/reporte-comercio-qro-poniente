// Captura del reporte: un JSON con todos los datos e indicadores tal como están
// al momento de descargarlo, para compararlo después con otra captura.
import { REPORTE, ORGANIZACIONES, POLIGONOS, PUESTOS } from '../data'
import { OPCIONES_ORGANIZACION, organizacionDe } from './catalogos'
import { INDICADORES, estaHabilitado, tieneIncidencia } from './indicadores'

const dos = n => String(n).padStart(2, '0')

/** Fecha y hora local en ISO 8601 con zona horaria: "2026-12-12T15:30:00-06:00" */
function isoLocal(fecha) {
  const desfase = -fecha.getTimezoneOffset()
  const zona = `${desfase >= 0 ? '+' : '-'}${dos(Math.floor(Math.abs(desfase) / 60))}:${dos(Math.abs(desfase) % 60)}`
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`
    + `T${dos(fecha.getHours())}:${dos(fecha.getMinutes())}:${dos(fecha.getSeconds())}${zona}`
}

const formatoFechaHora = new Intl.DateTimeFormat('es-MX', { dateStyle: 'long', timeStyle: 'short' })

const coleccion = features => ({ type: 'FeatureCollection', features })

/** Puestos habilitados, deshabilitados y con incidencia de cada organización. */
function puestosPorOrganizacion() {
  return OPCIONES_ORGANIZACION
    .map(o => {
      const puestos = PUESTOS.filter(f => organizacionDe(f).id === o.id)
      const habilitados = puestos.filter(estaHabilitado)
      return {
        organizacion:   o.nombre,
        habilitados:    habilitados.length,
        deshabilitados: puestos.length - habilitados.length,
        con_incidencia: habilitados.filter(tieneIncidencia).length,
      }
    })
    .filter(o => o.habilitados + o.deshabilitados > 0)
}

export function crearCaptura(fecha = new Date()) {
  const I = INDICADORES
  return {
    encabezado: {
      generado:       isoLocal(fecha),
      generado_texto: formatoFechaHora.format(fecha),
      reporte:        REPORTE,
    },
    indicadores: {
      puestos_registrados:          I.puestosRegistrados,
      puestos_habilitados:          I.puestosHabilitados,
      puestos_deshabilitados:       I.puestosDeshabilitados,
      puestos_con_incidencia:       I.puestosConIncidencia,
      organizaciones_identificadas: I.organizacionesIdentificadas,
      superficie_ocupada_m2:        I.superficieOcupada,
      puestos_por_organizacion:     puestosPorOrganizacion(),
    },
    datos: {
      organizaciones:      ORGANIZACIONES,
      predio_ocupado:      coleccion(POLIGONOS.predioOcupado),
      tianguis:            coleccion(POLIGONOS.tianguis),
      predios_reubicacion: coleccion(POLIGONOS.prediosReubicacion),
      puestos:             coleccion(PUESTOS),
    },
  }
}

/** Descarga la captura actual como captura-reporte-AAAA-MM-DD-HHMM.json */
export function descargarCaptura() {
  const fecha = new Date()
  const nombre = `captura-reporte-${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`
    + `-${dos(fecha.getHours())}${dos(fecha.getMinutes())}.json`
  const url = URL.createObjectURL(new Blob([JSON.stringify(crearCaptura(fecha), null, 2)], { type: 'application/json' }))
  const enlace = Object.assign(document.createElement('a'), { href: url, download: nombre })
  enlace.click()
  URL.revokeObjectURL(url)
}
