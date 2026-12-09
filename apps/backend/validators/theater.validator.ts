// Imports the referenced dependencies for this module.
import z from "zod";

// Makes this declaration or value available to other modules.
export const createTheaterSchema = z.object({
    // Sets the name field in the surrounding object or configuration.
    name: z.string().min(1).max(200),
    // Sets the description field in the surrounding object or configuration.
    description: z.string().min(1).optional(),
    // Sets the city field in the surrounding object or configuration.
    city: z.string().min(1).max(100),
    // Sets the address field in the surrounding object or configuration.
    address: z.string().min(1).max(200),
    // Sets the state field in the surrounding object or configuration.
    state: z.string().min(1).max(200).optional(),
    // Sets the pincode field in the surrounding object or configuration.
    pincode: z.string().min(1).max(200).optional(),
    // Sets the latitude field in the surrounding object or configuration.
    latitude: z.number().optional(),
    // Sets the longitude field in the surrounding object or configuration.
    longitude: z.number().optional(),
    // Sets the total screens field in the surrounding object or configuration.
    totalScreens: z.number().int().positive().default(1),
    // Sets the amenities field in the surrounding object or configuration.
    amenities: z.array(z.string()).default([]),
    // Sets the is active field in the surrounding object or configuration.
    isActive: z.boolean().default(true),
// Closes the preceding block, collection, or call.
});
// Makes this declaration or value available to other modules.
export const updateTheaterSchema = createTheaterSchema.partial();
// Makes this declaration or value available to other modules.
export const getTheatersQuerySchema = z.object({
  // Sets the city field in the surrounding object or configuration.
  city: z.string().min(1).optional(),
  // Sets the pincode field in the surrounding object or configuration.
  pincode: z.string().min(1).optional(),
  // Sets the name field in the surrounding object or configuration.
  name: z.string().min(1).optional(),
  // Sets the limit field in the surrounding object or configuration.
  limit: z.coerce.number().int().positive().max(100).default(10),
  // Sets the offset field in the surrounding object or configuration.
  offset: z.coerce.number().int().nonnegative().default(0),
// Closes the preceding block, collection, or call.
});