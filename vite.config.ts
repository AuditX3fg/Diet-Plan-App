import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Thousands of 3D files that never change while working.
  server: { watch: { ignored: ['**/exercise-data/**'] } },
})
