import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { visualizer } from 'rollup-plugin-visualizer'

const DAY_IN_SECONDS = 60 * 60 * 24

export default defineConfig({
    plugins: [
        react(),
        // `npm run analyze` abre um mapa do que pesa em cada bloco do bundle
        process.env.ANALYZE ? visualizer({ filename: 'build/stats.html', gzipSize: true, open: true }) : null,
        // Torna o app instalável e utilizável offline (service worker gerado pelo Workbox)
        VitePWA({
            registerType: 'autoUpdate',
            // Também gera o service worker no `npm start`, para dar para instalar e testar o PWA
            // sem precisar do build. Em desenvolvimento ele não guarda os arquivos do app em cache.
            devOptions: {
                enabled: true,
                type: 'module',
            },
            includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
            manifest: {
                name: 'Weather · Forecast dashboard',
                short_name: 'Weather',
                description: 'Live conditions, hourly and 10-day forecasts, air quality and rain radar.',
                theme_color: '#0d1430',
                background_color: '#0d1430',
                display: 'standalone',
                start_url: '/',
                icons: [
                    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
                    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
                    { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
                ],
            },
            workbox: {
                globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
                maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
                runtimeCaching: [
                    {
                        // Previsão: rede primeiro; sem conexão, a última resposta salva
                        urlPattern: /^https:\/\/api\.weatherapi\.com\//,
                        handler: 'NetworkFirst',
                        options: {
                            cacheName: 'weather-api',
                            networkTimeoutSeconds: 8,
                            expiration: { maxEntries: 30, maxAgeSeconds: DAY_IN_SECONDS },
                            cacheableResponse: { statuses: [200] },
                        },
                    },
                    {
                        urlPattern: /^https:\/\/cdn\.weatherapi\.com\//,
                        handler: 'CacheFirst',
                        options: {
                            cacheName: 'weather-icons',
                            expiration: { maxEntries: 200, maxAgeSeconds: 30 * DAY_IN_SECONDS },
                            cacheableResponse: { statuses: [0, 200] },
                        },
                    },
                    {
                        urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\//,
                        handler: 'CacheFirst',
                        options: {
                            cacheName: 'google-fonts',
                            expiration: { maxEntries: 20, maxAgeSeconds: 365 * DAY_IN_SECONDS },
                            cacheableResponse: { statuses: [0, 200] },
                        },
                    },
                    {
                        // Estilo, fontes e tiles vetoriais do OpenFreeMap
                        urlPattern: /^https:\/\/tiles\.openfreemap\.org\//,
                        handler: 'StaleWhileRevalidate',
                        options: {
                            cacheName: 'map-tiles',
                            expiration: { maxEntries: 600, maxAgeSeconds: 14 * DAY_IN_SECONDS },
                            cacheableResponse: { statuses: [0, 200] },
                        },
                    },
                ],
            },
        }),
    ],
    resolve: {
        alias: [
            { find: /^@\//, replacement: fileURLToPath(new URL('./src/', import.meta.url)) },
            // O campo "browser" do lottie-react aponta para um build UMD, que chega
            // como objeto no import default. Força o build ESM.
            { find: /^lottie-react$/, replacement: 'lottie-react/build/index.es.js' },
            // Os imports diretos de ícones (@mui/icons-material/AccessTime) caem nos
            // arquivos CommonJS. Redireciona para a versão ESM do pacote.
            { find: /^@mui\/icons-material\/(?!esm\/)(.+)$/, replacement: '@mui/icons-material/esm/$1' },
        ],
    },
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: ['./src/test/setup.ts'],
        css: false,
        coverage: { provider: 'v8', include: ['src/**/*.{ts,tsx}'], exclude: ['src/test/**', 'src/**/*.d.ts'] },
    },
    server: {
        port: 3000,
        open: true,
    },
    worker: {
        // O worker do MapLibre é um módulo ES (ele cria o Worker com type: 'module')
        format: 'es',
    },
    build: {
        // Mantém a mesma pasta de saída do Create React App (usada pelo Netlify)
        outDir: 'build',
        rolldownOptions: {
            output: {
                // Bibliotecas em blocos próprios: mudam pouco, então o navegador reaproveita o cache entre deploys
                advancedChunks: {
                    groups: [
                        { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
                        { name: 'vendor-mui', test: /node_modules[\\/](@mui|@emotion)[\\/]/ },
                        {
                            name: 'vendor-charts',
                            test: /node_modules[\\/](recharts|d3-[^\\/]+|victory-vendor|es-toolkit)[\\/]/,
                        },
                        {
                            name: 'vendor-motion',
                            test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/,
                        },
                        { name: 'vendor-lottie', test: /node_modules[\\/](lottie-react|lottie-web)[\\/]/ },
                    ],
                },
            },
        },
    },
})
