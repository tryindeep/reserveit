// Imports the referenced dependencies for this module.
import type { RequestHandler } from "express"
// Imports the referenced dependencies for this module.
import { asyncHandler } from "../utils/asyncHandler"
// Imports the referenced dependencies for this module.
import { sendError, sendSuccess } from "../utils/responseBody"
// Imports the referenced dependencies for this module.
import { loginSchema, registerSchema, registerClientSchema } from "../validators/auth.validator"
// Imports the referenced dependencies for this module.
import { AuthService } from "../services/auth.service"


// Defines the type shape used to validate related values.
type authControllerType = {
    // Sets the register field in the surrounding object or configuration.
    register : RequestHandler,
    // Sets the register client field in the surrounding object or configuration.
    registerClient : RequestHandler,
    // Sets the login field in the surrounding object or configuration.
    login : RequestHandler
// Closes the preceding block, collection, or call.
}
// Makes this declaration or value available to other modules.
export const authController : authControllerType = {
    // Retains the existing note about register as a customer.
    // register as a CUSTOMER
    // Sets the register field in the surrounding object or configuration.
    register :  asyncHandler(async(req , res) => {
        // Declares parsed for use in the surrounding operation.
        const parsed = registerSchema.safeParse(req.body);
        // Begins a callable operation for the surrounding feature.
        if(!parsed.success){
            // Returns the computed value or response from this operation.
            return sendError(res, 400 , "Invalid Input" , parsed.error.issues)
        // Closes the preceding block, collection, or call.
        }
        // Declares result for use in the surrounding operation.
        const result = await AuthService.register(parsed.data);
        // Begins a callable operation for the surrounding feature.
        if("error" in result){
            // Returns the computed value or response from this operation.
            return sendError( res, 409, "An Account with this email already exists")
        // Closes the preceding block, collection, or call.
        }
        // Returns the computed value or response from this operation.
        return sendSuccess(res,201,result.data, "Registered SuccessFully")
    // Continues the surrounding argument list, collection, or expression.
    }),

    // Retains the existing note about register as a client.
    // REGISTER as a CLIENT
    // Sets the register client field in the surrounding object or configuration.
    registerClient :  asyncHandler(async(req , res) => {
        // Declares parsed for use in the surrounding operation.
        const parsed = registerClientSchema.safeParse(req.body);
        // Begins a callable operation for the surrounding feature.
        if(!parsed.success){
            // Returns the computed value or response from this operation.
            return sendError(res, 400 , "Invalid Input" , parsed.error.issues)
        // Closes the preceding block, collection, or call.
        }
        // Declares client data for use in the surrounding operation.
        const clientData = { ...parsed.data, phone: parsed.data.phone ?? "" };
        // Declares result for use in the surrounding operation.
        const result = await AuthService.registerClient(clientData);
        // Selects the control-flow path for the stated condition or case.
        if ("error" in result) return sendError(res, 409, "An account with this email already exists");
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 201, result.data, "Client account created, pending admin approval");
    // Continues the surrounding argument list, collection, or expression.
    }),
    // Retains the existing note about logging in.
    // logging In
    // Sets the login field in the surrounding object or configuration.
    login :  asyncHandler(async(req , res) => {
        // Declares parsed for use in the surrounding operation.
        const parsed = loginSchema.safeParse(req.body);
        // Begins a callable operation for the surrounding feature.
        if(!parsed.success){
            // Returns the computed value or response from this operation.
            return sendError(res, 400 , "Invalid Input" , parsed.error.issues)
        // Closes the preceding block, collection, or call.
        }
        // Declares result for use in the surrounding operation.
        const result = await AuthService.login(parsed.data.email , parsed.data.password);
        // Selects the control-flow path for the stated condition or case.
        if ("error" in result) return sendError(res, 401, "Invalid Email or Password");
        // Returns the computed value or response from this operation.
        return sendSuccess(res, 200, result.data, "Logged in SuccessFully");
    // Continues the surrounding argument list, collection, or expression.
    }),
// Closes the preceding block, collection, or call.
};