import { fileURLToPath } from 'node:url'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendUrl = env.VITE_PHP_BACKEND_URL || 'http://localhost/factscanai_backend'
  const parsedBackend = new URL(backendUrl)
  const proxyPrefix = env.VITE_API_BASE_URL || '/factscanai_backend'

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        [proxyPrefix]: {
          target: parsedBackend.origin,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})
