import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// We pass base at build time in the GitHub Action, so we keep default here.
export default defineConfig({
  plugins: [react()],
})
