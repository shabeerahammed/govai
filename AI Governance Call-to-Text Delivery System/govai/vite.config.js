import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Avoid esbuild child-process usage in restricted environments
  esbuild: false,
  build: {
    rollupOptions: {
      external: []
    }
  }
})
