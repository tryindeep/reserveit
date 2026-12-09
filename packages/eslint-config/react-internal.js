// Imports a dependency used by this module.
import js from "@eslint/js";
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
import { config as baseConfig } from "./base.js";

/**
 * A custom ESLint configuration for libraries that use React.
 *
 * @type {import("eslint").Linter.Config[]} */
// Initializes config for the surrounding logic.
export const config = [
  // Adds the remaining values from the referenced configuration or collection.
  ...baseConfig,
  // Adds the next value or expression to the surrounding configuration.
  js.configs.recommended,
  // Adds the next value or expression to the surrounding configuration.
  eslintConfigPrettier,
  // Adds the remaining values from the referenced configuration or collection.
  ...tseslint.configs.recommended,
  // Adds the next value or expression to the surrounding configuration.
  pluginReact.configs.flat.recommended,
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the languageOptions property in the surrounding object or type.
    languageOptions: {
      // Adds the remaining values from the referenced configuration or collection.
      ...pluginReact.configs.flat.recommended.languageOptions,
      // Sets the globals property in the surrounding object or type.
      globals: {
        // Adds the remaining values from the referenced configuration or collection.
        ...globals.serviceworker,
        // Adds the remaining values from the referenced configuration or collection.
        ...globals.browser,
      // Closes the current block, expression, or collection.
      },
    // Closes the current block, expression, or collection.
    },
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the plugins property in the surrounding object or type.
    plugins: {
      // Adds the next value or expression to the surrounding configuration.
      "react-hooks": pluginReactHooks,
    // Closes the current block, expression, or collection.
    },
    // Sets the settings property in the surrounding object or type.
    settings: { react: { version: "detect" } },
    // Sets the rules property in the surrounding object or type.
    rules: {
      // Adds the remaining values from the referenced configuration or collection.
      ...pluginReactHooks.configs.recommended.rules,
      // React scope no longer necessary with new JSX transform.
      // Adds the next value or expression to the surrounding configuration.
      "react/react-in-jsx-scope": "off",
    // Closes the current block, expression, or collection.
    },
  // Closes the current block, expression, or collection.
  },
// Closes the current block, expression, or collection.
];
