import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Permite importar archivos .geojson como módulos JSON
const geojson = {
  name: 'geojson',
  transform(src, id) {
    if (id.endsWith('.geojson')) return { code: `export default ${src}`, map: null }
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss(), geojson],
})
