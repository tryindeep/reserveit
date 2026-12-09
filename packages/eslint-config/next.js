// Imports a dependency used by this module.
import js from "@eslint/js";
// Imports a dependency used by this module.
import { globalIgnores } from "eslint/config";
// Imports a dependency used by this module.
import eslintConfigPrettier from "eslint-config-prettier";
// Imports a dependency used by this module.
import tseslint from "typescript-eslint";
// Imports a dependency used by this module.
import pluginReactHooks from "eslint-plugin-react-hooks";
// Imports a dependency used by this module.
import pluginReact from "eslint-plugin-react";
// Imports a dependency used by this module.
import globals from "globals";
// Imports a dependency used by this module.
import pluginNext from "@next/eslint-plugin-next";
// Imports a dependency used by this module.
import { config as baseConfig } from "./base.js";

/**
 * A custom ESLint configuration for libraries that use Next.js.
 *
 * @type {import("eslint").Linter.Config[]}
 * */
// Initializes nextJsConfig for the surrounding logic.
export const nextJsConfig = [
  // Adds the remaining values from the referenced configuration or collection.
  ...baseConfig,
  // Adds the next value or expression to the surrounding configuration.
  js.configs.recommended,
  // Adds the next value or expression to the surrounding configuration.
  eslintConfigPrettier,
  // Adds the remaining values from the referenced configuration or collection.
  ...tseslint.configs.recommended,
  // Adds the next value or expression to the surrounding configuration.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    ...pluginReact.configs.flat.recommended,
    languageOptions: {
      ...pluginReact.configs.flat.recommended.languageOptions,
      globals: {
        ...globals.serviceworker,
      },
    },
  },
  {
    plugins: {
      "@next/next": pluginNext,
    },
    rules: {
      ...pluginNext.configs.recommended.rules,
      ...pluginNext.configs["core-web-vitals"].rules,
    },
  },
  {
    plugins: {
      "react-hooks": pluginReactHooks,
    },
    settings: { react: { version: "detect" } },
    rules: {
      ...pluginReactHooks.configs.recommended.rules,
      // React scope no longer necessary with new JSX transform.
      "react/react-in-jsx-scope": "off",
    },
  },
];
