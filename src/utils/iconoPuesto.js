// Ícono de "local" para los puestos en vía pública (HTML para L.divIcon y la leyenda).
const GLIFO_LOCAL = `
  <path d="M3.5 4h17l-1.2 5.5H4.7z"/>
  <path d="M5 9.5V20h14V9.5"/>
  <path d="M10 20v-5h4v5"/>`

/**
 * @param {object} o
 * @param {string}  o.color        color de la organización
 * @param {boolean} o.habilitado   false = el puesto ya no se instala
 * @param {boolean} o.incidencia   muestra un punto rojo de alerta
 * @param {boolean} o.seleccionado resalta el ícono
 * @param {number}  o.tam          tamaño en px
 */
export function htmlIconoPuesto({ color, habilitado = true, incidencia = false, seleccionado = false, tam = 26 }) {
  const fondo  = habilitado ? color : '#ffffff'
  const trazo  = habilitado ? '#ffffff' : '#64748b'
  const borde  = seleccionado ? '#0f172a' : habilitado ? '#ffffff' : '#94a3b8'
  const glifo  = Math.round(tam * 0.62)
  return `
    <span class="icono-puesto${habilitado ? '' : ' icono-puesto--deshabilitado'}${seleccionado ? ' icono-puesto--seleccionado' : ''}"
          style="width:${tam}px;height:${tam}px;background:${fondo};border-color:${borde};">
      <svg viewBox="0 0 24 24" width="${glifo}" height="${glifo}" fill="none" stroke="${trazo}"
           stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
        ${GLIFO_LOCAL}
        ${habilitado ? '' : '<path d="M3 21 21 3" stroke="#b91c1c" stroke-width="2.4"/>'}
      </svg>
      ${incidencia && habilitado ? '<span class="icono-puesto__alerta"></span>' : ''}
    </span>`
}
