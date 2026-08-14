import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { transcribePlugin } from './server/transcribe-plugin.js'

export default defineConfig({
  plugins: [react(), transcribePlugin()],
})
