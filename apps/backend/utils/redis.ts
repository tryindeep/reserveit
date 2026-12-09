// Imports the referenced dependencies for this module.
import Redis from "ioredis";

// Makes this declaration or value available to other modules.
export const redis = new Redis(process.env.REDIS_URL!)

// Performs the operation needed at this point in the request flow.
redis.on("connect", () => console.log("✅ Redis connected"));
// Performs the operation needed at this point in the request flow.
redis.on("error", (err) => console.error("❌ Redis error: ", err));
