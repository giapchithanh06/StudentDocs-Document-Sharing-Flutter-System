import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const src = (p) => fileURLToPath(new URL(`./src/${p}`, import.meta.url))

// https://vite.dev/config/
// `npm run build:demo` builds the Live Demo (GitHub Pages): Firebase and the
// backend are replaced by sample data in src/demo, output goes to ../demo/admin.
export default defineConfig(({ mode }) => {
  const demo = mode === 'demo'

  return {
    plugins: [react()],
    base: demo ? './' : '/',
    resolve: {
      alias: [
        { find: '@demo-adapter', replacement: src(demo ? 'demo/mockAdapter.js' : 'demo/noopAdapter.js') },
        ...(demo ? [{ find: /^firebase\/(app|auth)$/, replacement: src('demo/firebaseMock.js') }] : []),
      ],
    },
    build: demo ? { outDir: '../demo/admin', emptyOutDir: true } : {},
  }
})
