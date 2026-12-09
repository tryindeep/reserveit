// Imports the referenced dependencies for this module.
import type { RequestHandler } from "express";
// Imports the referenced dependencies for this module.
import { asyncHandler } from "../utils/asyncHandler";
// Imports the referenced dependencies for this module.
import { sendError, sendSuccess } from "../utils/responseBody";
// Imports the referenced dependencies for this module.
import { handleServiceError } from "../utils/errorMap";
// Imports the referenced dependencies for this module.
import { ScreenService } from "../services/screen.service";
// Imports the referenced dependencies for this module.
import { createScreenSchema, updateScreenSchema } from "../validators/screen.validator";

// Defines the type shape used to validate related values.
type ScreenControllerType = {
  // Sets the create screen field in the surrounding object or configuration.
  createScreen: RequestHandler;
  // Sets the get screens by theater field in the surrounding object or configuration.
  getScreensByTheater: RequestHandler;
  // Sets the get screen by id field in the surrounding object or configuration.
  getScreenById: RequestHandler;
  // Sets the update screen field in the surrounding object or configuration.
  updateScreen: RequestHandler;
  // Sets the delete screen field in the surrounding object or configuration.
  deleteScreen: RequestHandler;
// Closes the preceding block, collection, or call.
};

// Makes this declaration or value available to other modules.
export const ScreenController: ScreenControllerType = {
  // Sets the create screen field in the surrounding object or configuration.
  createScreen: asyncHandler(async (req, res) => {
    // Declares the surrounding operation for use in the surrounding operation.
    const { theaterId } = req.params;
    // Selects the control-flow path for the stated condition or case.
    if (typeof theaterId !== "string" || !theaterId.trim()) return sendError(res, 400, "Invalid TheaterId");

    // Declares parsed for use in the surrounding operation.
    const parsed = createScreenSchema.safeParse(req.body);
    // Selects the control-flow path for the stated condition or case.
    if (!parsed.success) return sendError(res, 400, "Invalid Input", parsed.error.issues);

    // Declares result for use in the surrounding operation.
    const result = await ScreenService.createScreen(theaterId, req.client!.id, parsed.data);
    // Selects the control-flow path for the stated condition or case.
    if ("error" in result) return handleServiceError(res, result.error ?? "Unknown Error");
    // Returns the computed value or response from this operation.
    return sendSuccess(res, 201, result.data, "Screen Created");
  // Continues the surrounding argument list, collection, or expression.
  }),

  // Sets the get screens by theater field in the surrounding object or configuration.
  getScreensByTheater: asyncHandler(async (req, res) => {
    // Declares the surrounding operation for use in the surrounding operation.
    const { theaterId } = req.params;
    // Selects the control-flow path for the stated condition or case.
    if (typeof theaterId !== "string" || !theaterId.trim()) return sendError(res, 400, "Invalid TheaterId");
    // Declares result for use in the surrounding operation.
    const result = await ScreenService.getScreensByTheater(theaterId);
    // Returns the computed value or response from this operation.
    return sendSuccess(res, 200, result);
  // Continues the surrounding argument list, collection, or expression.
  }),

  // Sets the get screen by id field in the surrounding object or configuration.
  getScreenById: asyncHandler(async (req, res) => {
    // Declares the surrounding operation for use in the surrounding operation.
    const { id } = req.params;
    // Selects the control-flow path for the stated condition or case.
    if (typeof id !== "string" || !id.trim()) return sendError(res, 400, "Invalid ScreenId");
    // Declares screen for use in the surrounding operation.
    const screen = await ScreenService.getScreenById(id);
    // Selects the control-flow path for the stated condition or case.
    if (!screen) return sendError(res, 404, "Screen not Found");
    // Returns the computed value or response from this operation.
    return sendSuccess(res, 200, screen);
  // Continues the surrounding argument list, collection, or expression.
  }),

  // Sets the update screen field in the surrounding object or configuration.
  updateScreen: asyncHandler(async (req, res) => {
    // Declares the surrounding operation for use in the surrounding operation.
    const { id } = req.params;
    // Selects the control-flow path for the stated condition or case.
    if (typeof id !== "string" || !id.trim()) return sendError(res, 400, "Invalid ScreenId");

    // Declares parsed for use in the surrounding operation.
    const parsed = updateScreenSchema.safeParse(req.body);
    // Selects the control-flow path for the stated condition or case.
    if (!parsed.success) return sendError(res, 400, "Invalid Input", parsed.error.issues);

    // Declares result for use in the surrounding operation.
    const result = await ScreenService.updateScreen(id, req.client!.id, parsed.data);
    // Selects the control-flow path for the stated condition or case.
    if ("error" in result) return handleServiceError(res, result.error ?? "Unknown Error");
    // Returns the computed value or response from this operation.
    return sendSuccess(res, 200, result.data, "Screen Updated!");
  // Continues the surrounding argument list, collection, or expression.
  }),

  // Sets the delete screen field in the surrounding object or configuration.
  deleteScreen: asyncHandler(async (req, res) => {
    // Declares the surrounding operation for use in the surrounding operation.
    const { id } = req.params;
    // Selects the control-flow path for the stated condition or case.
    if (typeof id !== "string" || !id.trim()) return sendError(res, 400, "Invalid ScreenId");

    // Declares result for use in the surrounding operation.
    const result = await ScreenService.deleteScreen(id, req.client!.id);
    // Selects the control-flow path for the stated condition or case.
    if ("error" in result) return handleServiceError(res, result.error ?? "Unknown Error");
    // Returns the computed value or response from this operation.
    return sendSuccess(res, 200, result.data, "Screen Deleted Successfully!");
  // Continues the surrounding argument list, collection, or expression.
  }),
// Closes the preceding block, collection, or call.
};