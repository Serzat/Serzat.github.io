import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // NIEUW: Verbindt de React-frontend met de ASP.NET API.
  server: {
    port: 5173,
    strictPort: true,

    // NIEUW: Stuurt API-verzoeken door naar de backend.
    proxy: {
      "/api": {
        target: "https://localhost:7185",
        changeOrigin: true,

        // NIEUW: Accepteert het lokale ontwikkelcertificaat.
        secure: false
      }
    }
  }
})