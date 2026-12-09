// Imports the referenced dependencies for this module.
import type { Request, Response, NextFunction } from "express";
// Imports the referenced dependencies for this module.
import { db } from "@repo/db";
// Imports the referenced dependencies for this module.
import { sendError } from "../utils/responseBody";

// Makes this declaration or value available to other modules.
export const requireApprovedClient = async (req: Request, res: Response, next: NextFunction) => {
  // Selects the control-flow path for the stated condition or case.
  if (!req.user) return sendError(res, 401, "Not authenticated");
  // Declares client for use in the surrounding operation.
  const client = await db.client.findUnique({ where: { userId: req.user.userId } });
  // Selects the control-flow path for the stated condition or case.
  if (!client) return sendError(res, 404, "Client profile not found");
  // Selects the control-flow path for the stated condition or case.
  if (client.status !== "APPROVED") return sendError(res, 403, `Your client account is ${client.status.toLowerCase()}`);
  // Completes a statement in the surrounding operation.
  req.client = client;
  // Performs the operation needed at this point in the request flow.
  next();
// Closes the preceding block, collection, or call.
};