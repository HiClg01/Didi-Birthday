import { defineConfig } from 'vite'

export default defineConfig({
    root: '.',
    publicDir: 'public',
    build: {
        outDir: 'dist',
        assetsDir: 'assets',
        sourcemap: true,
    },
    assetsInclude: ['**/*.glsl'],   // lets Vite import .glsl shader files
    server: {
        port: 3000,
        open: true,
    },
})