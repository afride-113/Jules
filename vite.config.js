import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg', 'quran-text.json'],
      manifest: {
        name: 'Hifz Quran Mushaf',
        short_name: 'Hifz Quran',
        description: 'Premium 15-line Hafizi Quran Mushaf for Hifz students.',
        theme_color: '#064e3b',
        background_color: '#fffbeb',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/onlinequran\.pk\/images\/quran\/.*\.png$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'quran-images',
              expiration: {
                maxEntries: 700,
                maxAgeSeconds: 60 * 60 * 24 * 365
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      }
    })
  ]
})
