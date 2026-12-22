import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import studio from './scripts/studio.mjs'
export default defineConfig({
  plugins: [
    react(),
    studio(),
    {
      name: 'visible-only',
      apply: 'build',
      enforce: 'pre',
      load(id) {
        if (!id.replaceAll('\\', '/').endsWith('/content.json')) return
        const data = JSON.parse(readFileSync(id, 'utf8'))
        data.projects = data.projects.filter((p) => !p.hidden)
        return JSON.stringify(data)
      },
    },
  ],
  server: { host: '127.0.0.1', cors: false, watch: { ignored: ['**/.studio/**'] } },
  build: { copyPublicDir: false },
})
