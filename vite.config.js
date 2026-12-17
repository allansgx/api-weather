import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: [
            // O campo "browser" do lottie-react aponta para um build UMD, que chega
            // como objeto no import default. Força o build ESM.
            { find: /^lottie-react$/, replacement: 'lottie-react/build/index.es.js' },
            // Os imports diretos de ícones (@mui/icons-material/AccessTime) caem nos
            // arquivos CommonJS. Redireciona para a versão ESM do pacote.
            { find: /^@mui\/icons-material\/(?!esm\/)(.+)$/, replacement: '@mui/icons-material/esm/$1' },
        ],
    },
    server: {
        port: 3000,
        open: true,
    },
    build: {
        // Mantém a mesma pasta de saída do Create React App (usada pelo Netlify)
        outDir: 'build',
    },
})
