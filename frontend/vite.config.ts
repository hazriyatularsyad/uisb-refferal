// vite config: react + tailwind v4 plugin + "@" alias to src; /api goes to the backend in dev
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': 'http://localhost:3001' } },
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
})
