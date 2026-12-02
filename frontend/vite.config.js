import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// O proxy mantém front e API na mesma origem, então o cookie de sessão funciona sem CORS.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': process.env.API_URL ?? 'http://localhost:8080' } },
})
