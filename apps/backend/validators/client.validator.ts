// Imports the referenced dependencies for this module.
import z from "zod";

// Makes this declaration or value available to other modules.
export const updateClientStatusSchema = z.object({
  // Sets the status field in the surrounding object or configuration.
  status: z.enum(["APPROVED", "REJECTED"]),
  // Sets the rejection reason field in the surrounding object or configuration.
  rejectionReason: z.string().min(1).optional(),
// Continues the implementation of the surrounding operation.
}).refine(
  // Continues the surrounding argument list, collection, or expression.
  (data) => data.status !== "REJECTED" || !!data.rejectionReason,
  // Continues the implementation of the surrounding operation.
  { message: "rejectionReason is required when status is REJECTED", path: ["rejectionReason"] }
// Closes the preceding block, collection, or call.
);