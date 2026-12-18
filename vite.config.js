import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' makes the build work on any static host or sub-path (Render, GitHub Pages, Netlify...)
export default defineConfig({ base: './', plugins: [react()] })
