import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' makes the build use relative asset paths, so it works
// straight out of the box on GitHub Pages (project or user site) without
// needing to hardcode your repo name here.
export default defineConfig({
  plugins: [react()],
  base: './',
})
