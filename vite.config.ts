import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative asset URLs: works at https://<user>.github.io/<any-repo-name>/
  // without editing this file. Safe because screens use the URL hash, not paths.
  base: './',
  plugins: [react(), tailwindcss()],
})
