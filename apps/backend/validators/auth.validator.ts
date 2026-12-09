// Imports the referenced dependencies for this module.
import z from "zod";

// Makes this declaration or value available to other modules.
export const registerSchema = z.object({
    // Sets the email field in the surrounding object or configuration.
    email : z.string().min(1).max(200).email("Invalid Email address"),
    // Sets the password field in the surrounding object or configuration.
    password : z.string().min(12).max(200),
    // Sets the name field in the surrounding object or configuration.
    name: z.string().min(1).max(200),
    // Sets the phone field in the surrounding object or configuration.
    phone: z.string().trim().regex(/^\+?[1-9]\d{7,14}$/, "Enter a valid phone number with 8 to 15 digits"),
// Closes the preceding block, collection, or call.
});

// Makes this declaration or value available to other modules.
export const registerClientSchema = registerSchema.extend({
    // Sets the business name field in the surrounding object or configuration.
    businessName : z.string().min(2).max(300)
// Closes the preceding block, collection, or call.
});

// Makes this declaration or value available to other modules.
export const loginSchema = z.object({
  // Sets the email field in the surrounding object or configuration.
  email: z.string().email(),
  // Sets the password field in the surrounding object or configuration.
  password: z.string().min(1),
// Closes the preceding block, collection, or call.
});
