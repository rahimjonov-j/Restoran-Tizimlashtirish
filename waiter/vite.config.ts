import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      // Never register the Workbox SW during `pnpm dev` — MSW's own service worker
      // is the only one active there. See packages/api-client/src/client.ts (isInlineMock)
      // and API_CONTRACT.md for why the two mock transports exist.
      devOptions: { enabled: false },
      includeAssets: ['icons/pwa-192.png', 'icons/pwa-512.png', 'icons/maskable-512.png'],
      manifest: {
        name: 'Afitsiant paneli',
        short_name: 'Afitsiant',
        description: 'Restoran afitsiantlari uchun mobil buyurtma paneli',
        theme_color: '#1B7A43',
        background_color: '#F6F7F8',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: 'icons/pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // /api/** is served by MSW (mock) or the real backend (real) — never cache it
        // or let Workbox intercept it, and never precache MSW's own worker script.
        globIgnores: ['**/mockServiceWorker.js'],
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            urlPattern: /^\/api\//,
            handler: 'NetworkOnly',
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5175,
  },
});
