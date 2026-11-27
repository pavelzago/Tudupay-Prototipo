import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Rutas relativas: funciona en GitHub Pages (/Tudupay-Prototipo/) y en cualquier hosting estático.
  base: './',
  plugins: [react(), tailwindcss()],
})
