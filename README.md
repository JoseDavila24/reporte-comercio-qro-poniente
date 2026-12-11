# Comercio en vía pública — Zona 3 · Valle de Santiago – Ciudad del Sol

Diagnóstico territorial interactivo sobre el comercio en vía pública en la zona
poniente de Querétaro: predio municipal ocupado por el Corredor Peñaflor,
corredores y tianguis cercanos, puestos en vía pública por organización y
predios propuestos para reubicación.

## Contenido del reporte

- **Resumen**: indicadores clave, zonas de atención, puestos por organización,
  incidencias y comparación de los predios propuestos contra la superficie
  ocupada hoy.
- **Ficha**: datos de cada polígono (operación, problemáticas, quejas con folio,
  acciones, evidencia fotográfica).
- **Capas**: mostrar u ocultar polígonos y filtrar puestos por organización o
  por incidencia.
- **Imprimir / PDF**: versión imprimible del resumen y el mapa.

Todos los indicadores se calculan a partir de los archivos GeoJSON
(`src/utils/indicadores.js`); al actualizar los datos, el resumen se actualiza solo.

## Datos

| Archivo | Contenido |
|---|---|
| `src/data/corredor-penaflor.geojson` | Predio municipal ocupado |
| `src/data/corredores-cercanos.geojson` | Corredores gastronómicos cercanos |
| `src/data/tianguis-cercanos.geojson` | Tianguis cercanos |
| `src/data/propuesta-reubicacion.geojson` | Predios propuestos para reubicación |
| `src/data/puestos-via-publica.geojson` | Puestos (giro, organización, horario, incidencia) |

- Organizaciones y colores: `src/utils/coloresOrganizaciones.js`
- Fecha de corte, área responsable y fuente: `src/config/reporte.js`

## Desarrollo

```bash
npm install
npm run dev      # servidor local
npm run build    # versión de producción en dist/
npm run lint
```
