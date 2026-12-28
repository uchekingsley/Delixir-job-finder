import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Use repo subpath automatically when building for GitHub Pages; root '/' everywhere else.
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/delixir-job-finder/' : '/',
  plugins: [react()],
})
