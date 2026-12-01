import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/Business-Location-Intelligence-Studio/',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 900 },
})
