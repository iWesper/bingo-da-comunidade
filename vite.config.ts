import { readFileSync } from 'node:fs'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(version) },
  test: { include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.mjs'] },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Never swap versions behind the operator's back mid-game: updates wait for an explicit click.
      registerType: 'prompt',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Bingo da Comunidade',
        short_name: 'Bingo',
        description: 'Bingo para projetar no palco, com temas.',
        lang: 'pt-PT',
        display: 'fullscreen',
        orientation: 'landscape',
        background_color: '#1b100a',
        theme_color: '#1b100a',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache everything, including every theme's lazy 3D scene (three.js is ~1MB) and all fonts.
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,woff}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
      },
    }),
  ],
})
