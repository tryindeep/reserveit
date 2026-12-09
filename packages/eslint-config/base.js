// Imports a dependency used by this module.
import js from "@eslint/js";
// Imports a dependency used by this module.
import eslintConfigPrettier from "eslint-config-prettier";
// Imports a dependency used by this module.
import turboPlugin from "eslint-plugin-turbo";
// Imports a dependency used by this module.
import tseslint from "typescript-eslint";
// Imports a dependency used by this module.
import onlyWarn from "eslint-plugin-only-warn";

/**
 * A shared ESLint configuration for the repository.
 *
 * @type {import("eslint").Linter.Config[]}
 * */
// Initializes config for the surrounding logic.
export const config = [
  // Adds the next value or expression to the surrounding configuration.
  js.configs.recommended,
  // Adds the next value or expression to the surrounding configuration.
  eslintConfigPrettier,
  // Adds the remaining values from the referenced configuration or collection.
  ...tseslint.configs.recommended,
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the plugins property in the surrounding object or type.
    plugins: {
      // Sets the turbo property in the surrounding object or type.
      turbo: turboPlugin,
    // Closes the current block, expression, or collection.
    },
    // Sets the rules property in the surrounding object or type.
    rules: {
      // Adds the next value or expression to the surrounding configuration.
      "turbo/no-undeclared-env-vars": "warn",
    // Closes the current block, expression, or collection.
    },
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    // Sets the plugins property in the surrounding object or type.
    plugins: {
      // Adds the next value or expression to the surrounding configuration.
      onlyWarn,
    // Closes the current block, expression, or collection.
    },
  // Closes the current block, expression, or collection.
  },
  // Opens the block or collection that groups the following declarations or values.
  {
    ignores: ["dist/**"],
  },
];
