// Imports a dependency used by this module.
import "dotenv/config"
// Imports a dependency used by this module.
import { defineConfig } from "prisma/config";

// Adds the next value or expression to the surrounding configuration.
export default defineConfig({
  // Sets the schema property in the surrounding object or type.
  schema: "prisma/schema.prisma",
  // Sets the migrations property in the surrounding object or type.
  migrations: {
    // Sets the path property in the surrounding object or type.
    path: "prisma/migrations",
    // Sets the seed property in the surrounding object or type.
    seed: "bun ./prisma/seed.ts",
  // Closes the current block, expression, or collection.
  },
  // Sets the datasource property in the surrounding object or type.
  datasource: {
    // Sets the url property in the surrounding object or type.
    url: process.env["DATABASE_URL"],
  // Closes the current block, expression, or collection.
  },
// Closes the current block, expression, or collection.
});