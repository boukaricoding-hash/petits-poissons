import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Configuration de Vite : React, Tailwind et application installable (PWA)
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // La nouvelle version attend que le client accepte (message "Nouvelle version disponible")
      registerType: 'prompt',
      includeAssets: ['icones/icone-apple-180.png'],
      manifest: {
        id: '/',
        name: 'Petits Poissons',
        short_name: 'Petits Poissons',
        description: 'Commandez vos petits poissons frais, discutez avec le vendeur et faites-vous livrer.',
        lang: 'fr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#0b4f6c',
        background_color: '#f6f1e7',
        icons: [
          { src: '/icones/icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icones/icone-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/icones/icone-masquable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Ouvre toujours index.html pour les pages de l'application (evite les 404 hors ligne)
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,html,png,svg,ico,woff2}'],
        runtimeCaching: [
          {
            // Photos publiques du stockage Supabase : gardees sur le telephone (jamais les videos)
            urlPattern: ({ url }) =>
              url.hostname.endsWith('.supabase.co') &&
              url.pathname.startsWith('/storage/v1/object/public/') &&
              /\.(png|jpe?g|webp|gif|avif|svg)$/i.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'photos-supabase',
              expiration: { maxEntries: 150, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})