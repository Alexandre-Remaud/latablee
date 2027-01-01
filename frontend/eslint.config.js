import js from "@eslint/js"
import globals from "globals"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import tseslint from "typescript-eslint"
import { defineConfig, globalIgnores } from "eslint/config"

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser
    },
    rules: {
      // The pages load their data in an effect: there is no query library here
      "react-hooks/set-state-in-effect": "off"
    }
  },
  {
    // The router plugin handles the refresh of these files, which export a route
    files: ["src/routes/**/*.tsx"],
    rules: {
      "react-refresh/only-export-components": "off"
    }
  }
])
