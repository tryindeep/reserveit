// Imports or re-exports a dependency used by this module.
import js from '@eslint/js'
// Imports or re-exports a dependency used by this module.
import globals from 'globals'
// Imports or re-exports a dependency used by this module.
import reactHooks from 'eslint-plugin-react-hooks'
// Imports or re-exports a dependency used by this module.
import reactRefresh from 'eslint-plugin-react-refresh'
// Imports or re-exports a dependency used by this module.
import tseslint from 'typescript-eslint'
// Imports or re-exports a dependency used by this module.
import { defineConfig, globalIgnores } from 'eslint/config'

// Performs the next step in this module’s existing behavior.
export default defineConfig([
  // Performs the next step in this module’s existing behavior.
  globalIgnores(['dist']),
  // Performs the next step in this module’s existing behavior.
  {
    // Performs the next step in this module’s existing behavior.
    files: ['**/*.{ts,tsx}'],
    // Performs the next step in this module’s existing behavior.
    extends: [
      // Performs the next step in this module’s existing behavior.
      js.configs.recommended,
      // Performs the next step in this module’s existing behavior.
      tseslint.configs.recommended,
      // Performs the next step in this module’s existing behavior.
      reactHooks.configs.flat.recommended,
      // Performs the next step in this module’s existing behavior.
      reactRefresh.configs.vite,
    // Closes or separates the surrounding expression.
    ],
    // Performs the next step in this module’s existing behavior.
    languageOptions: {
      // Performs the next step in this module’s existing behavior.
      globals: globals.browser,
    // Closes or separates the surrounding expression.
    },
  // Closes or separates the surrounding expression.
  },
// Closes or separates the surrounding expression.
])
