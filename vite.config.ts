import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ command, isPreview }) => ({
  // Yayındaki adres: ensargnc.github.io/kimde-kaldi/
  base: command === 'build' || isPreview ? '/kimde-kaldi/' : '/',
  // GitHub Pages siteyi docs klasöründen yayınlıyor
  build: { outDir: 'docs' },
  plugins: [react(), tailwindcss()],
}))
