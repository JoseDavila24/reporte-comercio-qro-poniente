# Comercio en vía pública — Zona 3 · Valle de Santiago – Ciudad del Sol

Diagnóstico territorial interactivo sobre el comercio en vía pública en la zona
poniente de Querétaro: predio municipal ocupado por el Corredor Peñaflor,
tianguis cercanos, puestos en vía pública por organización y
predios propuestos para reubicación.

## Contenido del reporte

- **Resumen**: indicadores clave, zonas de atención, puestos por organización,
  problemáticas comunes y predios propuestos para reubicación.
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
| `src/data/tianguis-cercanos.geojson` | Tianguis cercanos |
| `src/data/propuesta-reubicacion.geojson` | Predios propuestos para reubicación |
| `src/data/puestos-via-publica.geojson` | Puestos (giro, organización, horario, incidencia) |
| `src/data/problematicas-comunes.json` | Catálogo de problemáticas comunes y sus notas |

### Actualización mensual de puestos

Cada puesto en `puestos-via-publica.geojson` lleva estos campos:

```json
"estatus": "habilitado",
"notas": ""
```

- **Puesto que ya no se instala:** cambia `estatus` a `"deshabilitado"` y escribe
  en `notas` el motivo, en una o dos líneas (p. ej. `"Retirado en operativo de
  noviembre 2026"`). No lo borres: se queda en el mapa con el ícono tachado como
  registro de que ahí hubo un puesto, y deja de contarse en los indicadores.
- **Puesto nuevo:** agrégalo con los mismos campos que los demás. Si le falta
  `estatus`, se considera habilitado.
- Actualiza la **fecha de corte** en `src/config/reporte.js`.

### Problemáticas comunes

`src/data/problematicas-comunes.json` agrupa las incidencias de los puestos
(campo `denuncia`) en problemáticas comunes. Cada una tiene:

- `titulo`: cómo aparece en el reporte.
- `palabras_clave`: si el texto de `denuncia` de un puesto contiene alguna, se
  cuenta en esta problemática (p. ej. `"basura"` agrupa "Deja basura" y "Dejan basura").
- `nota`: descripción detallada de la problemática; se muestra debajo del título.

Una incidencia que no coincide con ninguna aparece en la lista con su texto tal cual.

### Organizaciones

Las organizaciones, sus nombres y colores están en `src/utils/catalogos.js`. Un
puesto cuya organización no esté en el catálogo se cuenta como "Sin identificar".

## Estructura

```
src/
├── config/reporte.js       Fecha de corte, área responsable y fuente
├── data/                   GeoJSON, catálogo de problemáticas e index.js que los carga
├── utils/
│   ├── catalogos.js        Organizaciones y capas de polígonos (colores y etiquetas)
│   ├── indicadores.js      Cálculo de todos los indicadores del resumen
│   └── iconoPuesto.js      Ícono de local de los puestos
└── components/
    ├── Encabezado.jsx
    ├── mapa/MapaReporte.jsx
    └── panel/              Panel lateral: resumen, fichas, capas y piezas de interfaz
```

## Desarrollo

```bash
npm install
npm run dev      # servidor local
npm run build    # versión de producción en dist/
npm run lint
```
