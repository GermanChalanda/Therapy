import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import vuetify from 'vite-plugin-vuetify'

const BACKEND = process.env.VITE_BACKEND_URL ?? 'http://127.0.0.1:8010'

export default defineConfig({
  plugins: [
    vue(),
    vuetify({ autoImport: true }),
    VitePWA({
      registerType: 'autoUpdate',
      pwaAssets: { config: true },
      manifest: {
        name: 'Therapy · Consultorio de fisioterapia',
        short_name: 'Therapy',
        description: 'Pacientes, historia clínica, escalas y seguimiento.',
        lang: 'es-MX',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#F5EFEB',
        theme_color: '#F5EFEB',
      },
      workbox: {
        // Solo se guarda la "cáscara" de la app. Los datos clínicos NO se
        // guardan en caché (PLAN_PROYECTO.md §6, estrategia offline).
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallbackDenylist: [/^\/api\//, /^\/admin\//, /^\/static\//],
      },
      devOptions: { enabled: false },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5180,
    strictPort: true,
    // Mismo origen para la PWA y la API: la cookie de sesión funciona sin CORS.
    proxy: {
      '/api': BACKEND,
      '/admin': BACKEND,
      '/static': BACKEND,
    },
  },
})
