import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'node:path'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png'],
      // The app shell (HTML/JS/CSS) is precached so the page itself opens
      // with zero network — the actual menu content comes from IndexedDB
      // (see src/lib/db.ts), not from this service worker's cache.
      manifest: {
        name: 'Paloma — Menu',
        short_name: 'Paloma',
        description: 'Browse our menu — coffee, tea, food, and pastries.',
        theme_color: '#A85E22',
        background_color: '#A85E22',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Belt-and-braces HTTP-level cache for the public menu endpoints,
        // behind the app's own IndexedDB sync layer — not the primary
        // offline mechanism, just a fallback if a request happens outside
        // the normal sync flow.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/api/menu'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'menu-api-cache',
              networkTimeoutSeconds: 4,
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 },
            },
          },
        ],
      },
      devOptions: {
        // Lets the service worker run under `vite dev` too, so offline
        // behavior can be tested without a full production build.
        enabled: true,
        type: 'module',
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
})
