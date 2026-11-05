import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { fetchLiveLotteryData } from './src/lib/lottery-parser'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'lottery-api-dev-middleware',
      configureServer(server) {
        server.middlewares.use('/api/lottery', async (req, res) => {
          const url = new URL(req.url || '', `http://${req.headers.host}`)
          const type = url.searchParams.get('type') || 'pl5'
          try {
            const data = await fetchLiveLotteryData(type)
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.setHeader('Access-Control-Allow-Origin', '*')
            res.end(JSON.stringify(data))
          } catch (err: any) {
            res.statusCode = 500
            res.end(JSON.stringify({ success: false, error: err?.message || String(err) }))
          }
        })
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'build',
    emptyOutDir: true,
  },
})
