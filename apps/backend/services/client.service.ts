// Imports the referenced dependencies for this module.
import { db } from "@repo/db";

// Makes this declaration or value available to other modules.
export const ClientService = {
  // Sets the get client by user id field in the surrounding object or configuration.
  getClientByUserId: async (userId: string) => db.client.findUnique({
    // Sets the where field in the surrounding object or configuration.
    where: { userId },
    // Sets the include field in the surrounding object or configuration.
    include: { user: { select: { id: true, email: true, name: true, phone: true } } },
  // Continues the surrounding argument list, collection, or expression.
  }),
  // Sets the get theaters by user id field in the surrounding object or configuration.
  getTheatersByUserId: async (userId: string) => {
    // Declares client for use in the surrounding operation.
    const client = await db.client.findUnique({ where: { userId }, select: { id: true } });
    // Selects the control-flow path for the stated condition or case.
    if (!client) return [];
    // Returns the computed value or response from this operation.
    return db.theater.findMany({ where: { clientId: client.id }, include: { screens: true }, orderBy: { createdAt: "desc" } });
  // Continues the surrounding argument list, collection, or expression.
  },
  // Retains the existing note about list clients awaiting approval.
  // List clients awaiting approval
  // Sets the get pending clients field in the surrounding object or configuration.
  getPendingClients: async () => {
    // Returns the computed value or response from this operation.
    return db.client.findMany({
      // Sets the where field in the surrounding object or configuration.
      where: { status: "PENDING" },
      // Sets the include field in the surrounding object or configuration.
      include: { user: { select: { id: true, email: true, name: true, phone: true, createdAt: true } } },
      // Sets the order by field in the surrounding object or configuration.
      orderBy: { createdAt: "asc" },
    // Closes the preceding block, collection, or call.
    });
  // Continues the surrounding argument list, collection, or expression.
  },

  // Retains the existing note about get a single client detail view before approving.
  // Get a single client (detail view before approving)
  // Sets the get client by id field in the surrounding object or configuration.
  getClientById: async (id: string) => {
    // Returns the computed value or response from this operation.
    return db.client.findUnique({
      // Sets the where field in the surrounding object or configuration.
      where: { id },
      // Sets the include field in the surrounding object or configuration.
      include: { user: { select: { id: true, email: true, name: true, phone: true } } },
    // Closes the preceding block, collection, or call.
    });
  // Continues the surrounding argument list, collection, or expression.
  },

  // Retains the existing note about approve or reject a pending client.
  // Approve or reject a pending client
  // Sets the update client status field in the surrounding object or configuration.
  updateClientStatus: async (
    // Sets the client id field in the surrounding object or configuration.
    clientId: string,
    // Sets the admin id field in the surrounding object or configuration.
    adminId: string,
    // Sets the data field in the surrounding object or configuration.
    data: { status: "APPROVED" | "REJECTED"; rejectionReason?: string }
  // Begins the block or object that implements the preceding declaration.
  ) => {
    // Declares client for use in the surrounding operation.
    const client = await db.client.findUnique({ where: { id: clientId } });
    // Selects the control-flow path for the stated condition or case.
    if (!client) return { error: "CLIENT_NOT_FOUND" as const };
    // Selects the control-flow path for the stated condition or case.
    if (client.status !== "PENDING") return { error: "ALREADY_PROCESSED" as const };

    // Declares updated for use in the surrounding operation.
    const updated = await db.client.update({
      // Sets the where field in the surrounding object or configuration.
      where: { id: clientId },
      // Sets the data field in the surrounding object or configuration.
      data: {
        // Sets the status field in the surrounding object or configuration.
        status: data.status,
        // Sets the approved by field in the surrounding object or configuration.
        approvedBy: data.status === "APPROVED" ? adminId : null,
        // Sets the approved at field in the surrounding object or configuration.
        approvedAt: data.status === "APPROVED" ? new Date() : null,
        // Sets the rejection reason field in the surrounding object or configuration.
        rejectionReason: data.status === "REJECTED" ? data.rejectionReason : null,
      // Continues the surrounding argument list, collection, or expression.
      },
    // Closes the preceding block, collection, or call.
    });
    // Returns the computed value or response from this operation.
    return { data: updated };
  // Continues the surrounding argument list, collection, or expression.
  },
// Closes the preceding block, collection, or call.
};
