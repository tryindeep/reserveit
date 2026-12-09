// Imports the referenced dependencies for this module.
import type { RequestHandler } from "express";
// Imports the referenced dependencies for this module.
import { asyncHandler } from "../utils/asyncHandler";
// Imports the referenced dependencies for this module.
import { sendError, sendSuccess } from "../utils/responseBody";
// Imports the referenced dependencies for this module.
import { handleServiceError } from "../utils/errorMap";
// Imports the referenced dependencies for this module.
import { ClientService } from "../services/client.service";
// Imports the referenced dependencies for this module.
import { updateClientStatusSchema } from "../validators/client.validator";

// Defines the type shape used to validate related values.
type ClientControllerType = {
  // Sets the get pending clients field in the surrounding object or configuration.
  getPendingClients: RequestHandler;
  // Sets the get client by id field in the surrounding object or configuration.
  getClientById: RequestHandler;
  // Sets the update client status field in the surrounding object or configuration.
  updateClientStatus: RequestHandler;
  // Sets the get my client field in the surrounding object or configuration.
  getMyClient: RequestHandler;
  // Sets the get my theaters field in the surrounding object or configuration.
  getMyTheaters: RequestHandler;
// Closes the preceding block, collection, or call.
};

// Makes this declaration or value available to other modules.
export const ClientController: ClientControllerType = {
  // Sets the get my client field in the surrounding object or configuration.
  getMyClient: asyncHandler(async (req, res) => {
    // Declares client for use in the surrounding operation.
    const client = await ClientService.getClientByUserId(req.user!.userId);
    // Selects the control-flow path for the stated condition or case.
    if (!client) return sendError(res, 404, "Client profile not found");
    // Returns the computed value or response from this operation.
    return sendSuccess(res, 200, client);
  // Continues the surrounding argument list, collection, or expression.
  }),
  // Sets the get my theaters field in the surrounding object or configuration.
  getMyTheaters: asyncHandler(async (req, res) => {
    // Declares theaters for use in the surrounding operation.
    const theaters = await ClientService.getTheatersByUserId(req.user!.userId);
    // Returns the computed value or response from this operation.
    return sendSuccess(res, 200, theaters);
  // Continues the surrounding argument list, collection, or expression.
  }),
  // Sets the get pending clients field in the surrounding object or configuration.
  getPendingClients: asyncHandler(async (req, res) => {
    // Declares clients for use in the surrounding operation.
    const clients = await ClientService.getPendingClients();
    // Returns the computed value or response from this operation.
    return sendSuccess(res, 200, clients);
  // Continues the surrounding argument list, collection, or expression.
  }),

  // Sets the get client by id field in the surrounding object or configuration.
  getClientById: asyncHandler(async (req, res) => {
    // Declares the surrounding operation for use in the surrounding operation.
    const { id } = req.params;
    // Selects the control-flow path for the stated condition or case.
    if (typeof id !== "string" || !id.trim()) return sendError(res, 400, "Invalid Client Id");
    // Declares client for use in the surrounding operation.
    const client = await ClientService.getClientById(id);
    // Selects the control-flow path for the stated condition or case.
    if (!client) return sendError(res, 404, "Client not found");
    // Returns the computed value or response from this operation.
    return sendSuccess(res, 200, client);
  // Continues the surrounding argument list, collection, or expression.
  }),

  // Sets the update client status field in the surrounding object or configuration.
  updateClientStatus: asyncHandler(async (req, res) => {
    // Declares the surrounding operation for use in the surrounding operation.
    const { id } = req.params;
    // Selects the control-flow path for the stated condition or case.
    if (typeof id !== "string" || !id.trim()) return sendError(res, 400, "Invalid Client Id");

    // Declares parsed for use in the surrounding operation.
    const parsed = updateClientStatusSchema.safeParse(req.body);
    // Selects the control-flow path for the stated condition or case.
    if (!parsed.success) return sendError(res, 400, "Invalid Input", parsed.error.issues);

    // Declares result for use in the surrounding operation.
    const result = await ClientService.updateClientStatus(id, req.user!.userId, parsed.data);
    // Selects the control-flow path for the stated condition or case.
    if ("error" in result) return handleServiceError(res, result.error ?? "Unknown Error");

    // Returns the computed value or response from this operation.
    return sendSuccess(res, 200, result.data, `Client ${parsed.data.status.toLowerCase()}`);
  // Continues the surrounding argument list, collection, or expression.
  }),
// Closes the preceding block, collection, or call.
};
