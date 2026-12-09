// Imports a dependency used by this module.
import "dotenv/config";
// Imports a dependency used by this module.
import { PrismaClient } from "./generated/prisma/client";
// Imports a dependency used by this module.
import { PrismaPg } from "@prisma/adapter-pg";
// Re-exports the generated client API.
export * from "./generated/prisma/client";

// Initializes globalForPrisma for the surrounding logic.
const globalForPrisma = globalThis as unknown as {
  // Sets the prisma property in the surrounding object or type.
  prisma: PrismaClient | undefined;
// Closes the current block, expression, or collection.
};

// Initializes adapter for the surrounding logic.
const adapter = new PrismaPg({
  // Sets the connectionString property in the surrounding object or type.
  connectionString: process.env.DATABASE_URL!,
// Closes the current block, expression, or collection.
});

// Initializes db for the surrounding logic.
export const db =
  // Adds the next value or expression to the surrounding configuration.
  globalForPrisma.prisma ?? new PrismaClient({ adapter });

// Branches on the condition to select the applicable behavior.
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

// Re-exports the generated client API.
export * from "./generated/prisma/client";