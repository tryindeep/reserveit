// Imports the referenced dependencies for this module.
import { Router } from "express";
// Imports the referenced dependencies for this module.
import express from "express";
// Imports the referenced dependencies for this module.
import { handleRazorpayWebHook } from "../webhooks/razorpay.webhook";

// Makes this declaration or value available to other modules.
export const webhookRouter = Router();

// Begins the block or object that implements the preceding declaration.
webhookRouter.post("/razorpay" , express.raw({
    // Sets the type field in the surrounding object or configuration.
    type:"application/json"
// Continues the implementation of the surrounding operation.
}) , handleRazorpayWebHook)