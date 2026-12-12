import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function readRootViteEnv() {
  const rootEnvPath = path.resolve(__dirname, '../.env')
  const values = {}
  if (!fs.existsSync(rootEnvPath)) return values

  for (const rawLine of fs.readFileSync(rootEnvPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eqIndex = line.indexOf('=')
    if (eqIndex <= 0) continue
    const key = line.slice(0, eqIndex).trim()
    if (!key.startsWith('VITE_')) continue
    let val = line.slice(eqIndex + 1).trim()
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    values[key] = val
  }
  return values
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const rootEnv = mode === 'production' ? {} : readRootViteEnv()
  const apiUrl = process.env.VITE_API_URL ?? rootEnv.VITE_API_URL ?? ''
  const resumeUrl = process.env.VITE_RESUME_URL ?? rootEnv.VITE_RESUME_URL ?? ''

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
    define: {
      'import.meta.env.VITE_API_URL': JSON.stringify(apiUrl),
      'import.meta.env.VITE_RESUME_URL': JSON.stringify(resumeUrl),
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.js',
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            'icons-vendor': ['react-icons'],
            'motion-vendor': ['motion'],
            'gsap-vendor': ['gsap', '@gsap/react'],
            'three-vendor': ['three'],
          },
        },
      },
      chunkSizeWarningLimit: 700,
    },
  }
})
