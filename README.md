# Comercio en vía pública — Zona 3 · Valle de Santiago – Ciudad del Sol

Diagnóstico territorial interactivo sobre el comercio en vía pública en la zona
poniente de Querétaro: predio municipal ocupado por el Corredor Peñaflor,
tianguis cercanos, puestos en vía pública por organización y
predios propuestos para reubicación.

## Contenido del reporte

- **Resumen**: indicadores clave, zonas de atención, puestos por organización y
  predios propuestos para reubicación.
- **Ficha**: datos de cada polígono o puesto seleccionado.
- **Capas**: mostrar u ocultar polígonos y filtrar puestos por organización,
  estatus o incidencia.
- **Imprimir / PDF**: versión imprimible del resumen y el mapa.

Todos los indicadores se calculan a partir de los datos
(`src/utils/indicadores.js`); al actualizarlos, el resumen se actualiza solo.

## Datos

`src/data/` es la fuente de verdad del reporte. Todo lo que se edita está ahí:

| Archivo | Contenido |
|---|---|
| `reporte.json` | Datos del documento: fecha de corte, elaboró, fuente |
| `organizaciones.json` | Catálogo de organizaciones |
| `predio-ocupado.geojson` | Predio municipal ocupado (Corredor Peñaflor) |
| `tianguis.geojson` | Tianguis cercanos |
| `predios-reubicacion.geojson` | Predios propuestos para reubicación |
| `puestos.geojson` | Puestos en vía pública |

### Reglas

- Cada archivo define qué son sus elementos: no hay campo `tipo`.
- Todos los elementos de un archivo llevan **los mismos campos**. Un dato que
  no se tiene se deja vacío, nunca se borra el campo: texto `""`, lista `[]`,
  número `null`.
- Cada elemento de un `.geojson` tiene un `id` único (geojson.io lo genera).
- Claves en español, en minúsculas, sin acentos y con guion bajo; la unidad va
  en el nombre (`superficie_m2`).
- Horas en formato 24 h (`"07:00"`); meses como `"AAAA-MM"` (`"2026-11"`).

### Validación

```bash
npm run validar
```

Revisa todos los archivos contra los esquemas de abajo: campos faltantes o de
más, tipos, formatos de hora y mes, organizaciones que no existen en el
catálogo, `id` y `numero` repetidos y polígonos abiertos. Indica el archivo, el
elemento y el campo de cada error. Corre automáticamente antes de
`npm run dev` y `npm run build`, así que la página no se genera con datos
inválidos.

### `reporte.json`

| Campo | Tipo | Descripción |
|---|---|---|
| `tipo_documento`, `titulo`, `zona`, `municipio` | texto | Encabezado del reporte |
| `fecha_corte` | texto | Mes o fecha de los datos, p. ej. `"Diciembre 2026"` |
| `elaboro` | texto | Área o dependencia responsable |
| `fuente` | texto | Origen de los datos |

Los campos vacíos no se muestran.

### `organizaciones.json`

```json
{ "id": "fecopse", "nombre": "FECOPSE", "color": "#1e3a8a" }
```

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | texto | Minúsculas, sin acentos ni espacios. Es lo que se escribe en `organizacion` |
| `nombre` | texto | Cómo se muestra |
| `color` | texto | Color hexadecimal en el mapa y la leyenda |

### `puestos.geojson`

```json
{
  "type": "Feature",
  "id": "EgfIujXNtr5a8DIhv5Ou6mKLT7PDgc8e",
  "properties": {
    "numero": 1,
    "giro": "Tacos de mixiote",
    "organizacion": "fetaq",
    "dias": "Lunes a domingo",
    "hora_inicio": "07:00",
    "hora_fin": "15:00",
    "estatus": "habilitado",
    "fecha_baja": "",
    "incidencia": "",
    "notas": ""
  },
  "geometry": { "type": "Point", "coordinates": [-100.49996, 20.63925] }
}
```

| Campo | Tipo | Descripción |
|---|---|---|
| `numero` | entero | Número del puesto, único. Se muestra como "Puesto 1" |
| `giro` | texto | Qué vende |
| `organizacion` | texto | `id` de `organizaciones.json`; `""` = sin identificar |
| `dias` | texto | Días de instalación, p. ej. `"Lunes a domingo"`, `"Fines de semana"` |
| `hora_inicio`, `hora_fin` | texto | `"HH:MM"` en 24 h |
| `estatus` | texto | `"habilitado"` o `"deshabilitado"` |
| `fecha_baja` | texto | Mes en que se deshabilitó (`"2026-11"`). Obligatorio si está deshabilitado, vacío si está habilitado |
| `incidencia` | texto | Incidencia registrada; `""` si no tiene |
| `notas` | texto | Nota breve, p. ej. el motivo del retiro |

### `predio-ocupado.geojson` y `tianguis.geojson`

Ambos usan el mismo esquema de zona; la geometría es un `Polygon`.

| Campo | Tipo | Descripción |
|---|---|---|
| `nombre` | texto | Nombre de la zona |
| `organizacion` | texto | `id` de `organizaciones.json`; `""` = sin identificar |
| `ubicacion` | texto | Dirección o referencia |
| `superficie_m2` | número o `null` | Superficie en m² |
| `descripcion` | texto | Descripción general |
| `operacion` | texto | Días, horarios y actividades. Admite saltos de línea (`\n`) |
| `contacto` | texto | Responsables y teléfonos |
| `fotos_url` | texto | Enlace a la evidencia fotográfica |
| `problematicas` | lista de textos | Problemáticas documentadas |
| `quejas` | lista | Quejas con folio: `[{ "folio": "VP/609/2025", "tipo": "Queja ciudadana" }]` |
| `acciones` | lista de textos | Medidas implementadas |
| `evaluacion` | texto | Evaluación del estado actual |

### `predios-reubicacion.geojson`

| Campo | Tipo | Descripción |
|---|---|---|
| `nombre` | texto | p. ej. `"Predio 1"` |
| `ubicacion` | texto | Dirección o referencia |
| `superficie_m2` | número o `null` | Superficie en m² |
| `medidas` | texto | p. ej. `"15 × 139 m"`; `""` si no se conocen |
| `fotos_url` | texto | Enlace a la evidencia fotográfica |

## Actualización mensual

1. **Puesto que ya no se instala:** cambia `estatus` a `"deshabilitado"`,
   escribe el mes en `fecha_baja` y el motivo en `notas`. No lo borres: se queda
   en el mapa con el ícono tachado como registro de que ahí hubo un puesto, y
   deja de contarse en los indicadores.
2. **Puesto nuevo:** copia uno existente, cambia `id`, `numero`, coordenadas y
   datos.
3. **Incidencia:** escríbela en `incidencia`; bórrala (`""`) cuando ya no aplique.
4. Actualiza `fecha_corte` en `reporte.json`.
5. Corre `npm run validar`.
6. Abre el reporte y usa **Descargar datos** para guardar la captura del mes.

## Captura de datos

El botón **Descargar datos** (junto a *Imprimir / PDF*) descarga
`captura-reporte-AAAA-MM-DD-HHMM.json` con la fecha y hora del momento:

- `encabezado`: `generado` (ISO), `generado_texto` (legible) y los datos de `reporte.json`.
- `indicadores`: totales y `puestos_por_organizacion` (habilitados,
  deshabilitados y con incidencia por organización).
- `datos`: catálogo de organizaciones y todas las capas completas, tal como
  están en `src/data`.

Dos capturas de meses distintos se pueden comparar entre sí (a mano o con IA).

## Estructura del código

```
scripts/validar-datos.js    Validador de src/data
src/
├── data/                   Fuente de verdad (ver arriba) e index.js que la carga
├── utils/
│   ├── catalogos.js        Organizaciones y capas: colores y etiquetas
│   ├── indicadores.js      Cálculo de los indicadores del resumen
│   └── iconoPuesto.js      Ícono de local de los puestos
└── components/
    ├── Encabezado.jsx
    ├── mapa/MapaReporte.jsx
    └── panel/              Panel lateral: resumen, fichas, capas y piezas de interfaz
```

## Desarrollo

```bash
npm install
npm run dev       # servidor local (valida los datos antes)
npm run build     # versión de producción en dist/ (valida los datos antes)
npm run validar   # sólo validar los datos
npm run lint
```
