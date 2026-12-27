import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  server: {
    host: true,
    port: 5178,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3137',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:3137',
        changeOrigin: true,
      },
    },
  },
})
