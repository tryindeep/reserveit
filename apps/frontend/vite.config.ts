// Imports or re-exports a dependency used by this module.
import { defineConfig } from 'vite'
// Imports or re-exports a dependency used by this module.
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// Performs the next step in this module’s existing behavior.
export default defineConfig({
  // Performs the next step in this module’s existing behavior.
  plugins: [react()],
// Closes or separates the surrounding expression.
})
