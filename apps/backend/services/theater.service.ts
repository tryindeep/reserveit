
// Imports the referenced dependencies for this module.
import { db, Prisma } from "@repo/db";
// Makes this declaration or value available to other modules.
export  const TheaterService = {
    // Sets the create theater field in the surrounding object or configuration.
    createTheater: async (clientId: string, data: Omit<Prisma.TheaterCreateInput, "client">) => {
    // Returns the computed value or response from this operation.
    return db.theater.create({
        // Sets the data field in the surrounding object or configuration.
        data: { ...data, client: { connect: { id: clientId } } },
    // Closes the preceding block, collection, or call.
    });
// Continues the surrounding argument list, collection, or expression.
},

// Sets the update theater field in the surrounding object or configuration.
updateTheater: async (id: string, clientId: string, data: Prisma.TheaterUpdateInput) => {
    // Declares existing for use in the surrounding operation.
    const existing = await db.theater.findUnique({ where: { id } });
    // Selects the control-flow path for the stated condition or case.
    if (!existing) return { error: "THEATER_NOT_FOUND" as const };
    // Selects the control-flow path for the stated condition or case.
    if (existing.clientId !== clientId) return { error: "FORBIDDEN" as const };
    // Declares updated for use in the surrounding operation.
    const updated = await db.theater.update({ where: { id }, data });
    // Returns the computed value or response from this operation.
    return { data: updated };
// Continues the surrounding argument list, collection, or expression.
},

    // Sets the get theater by id field in the surrounding object or configuration.
    getTheaterById: async (id: string) => {
    // Returns the computed value or response from this operation.
    return db.theater.findUnique({ where: { id } });
    // Continues the surrounding argument list, collection, or expression.
    },

    // Sets the get all theaters field in the surrounding object or configuration.
    getAllTheaters : async(filters: {
        // Completes a statement in the surrounding operation.
        city?: string;
        // Completes a statement in the surrounding operation.
        pincode?: string;
        // Completes a statement in the surrounding operation.
        name?: string;
        // Sets the limit field in the surrounding object or configuration.
        limit: number;
        // Sets the offset field in the surrounding object or configuration.
        offset: number;
    // Begins the block or object that implements the preceding declaration.
    }) => {
        // Declares where for use in the surrounding operation.
        const where: Prisma.TheaterWhereInput = {};

        // Selects the control-flow path for the stated condition or case.
        if(filters.city) where.city = { equals: filters.city, mode: "insensitive" };
        // Selects the control-flow path for the stated condition or case.
        if(filters.pincode) where.pincode = filters.pincode;
        // Selects the control-flow path for the stated condition or case.
        if(filters.name) where.name = { contains: filters.name, mode: "insensitive" };

        // Declares theaters for use in the surrounding operation.
        const [theaters, total] = await Promise.all([
            // Begins the block or object that implements the preceding declaration.
            db.theater.findMany({
                // Continues the surrounding argument list, collection, or expression.
                where,
                // Sets the order by field in the surrounding object or configuration.
                orderBy : {createdAt : "desc"},
                // Sets the take field in the surrounding object or configuration.
                take: filters.limit,
                // Sets the skip field in the surrounding object or configuration.
                skip: filters.offset,
            // Continues the surrounding argument list, collection, or expression.
            }),
            // Continues the surrounding argument list, collection, or expression.
            db.theater.count({ where }),
        // Closes the preceding block, collection, or call.
        ]);

        // Returns the computed value or response from this operation.
        return {
            // Continues the surrounding argument list, collection, or expression.
            theaters,
            // Sets the pagination field in the surrounding object or configuration.
            pagination: {
                // Continues the surrounding argument list, collection, or expression.
                total,
                // Sets the limit field in the surrounding object or configuration.
                limit: filters.limit,
                // Sets the offset field in the surrounding object or configuration.
                offset: filters.offset,
                // Sets the has more field in the surrounding object or configuration.
                hasMore: filters.offset + theaters.length < total,
            // Continues the surrounding argument list, collection, or expression.
            },
        // Closes the preceding block, collection, or call.
        };
    // Continues the surrounding argument list, collection, or expression.
    },
    // Sets the fetch theater field in the surrounding object or configuration.
    fetchTheater: async(name : string) => {
        // Returns the computed value or response from this operation.
        return db.theater.findMany({
            // Sets the where field in the surrounding object or configuration.
            where: {
                // Sets the name field in the surrounding object or configuration.
                name: {
                    // Sets the contains field in the surrounding object or configuration.
                    contains: name,
                    // Sets the mode field in the surrounding object or configuration.
                    mode: "insensitive",
                // Continues the surrounding argument list, collection, or expression.
                },
            // Continues the surrounding argument list, collection, or expression.
            },
            // Sets the order by field in the surrounding object or configuration.
            orderBy: { createdAt: "desc" },
        // Continues the implementation of the surrounding operation.
        })
    // Continues the surrounding argument list, collection, or expression.
    },
    // Sets the delete theater field in the surrounding object or configuration.
    deleteTheater: async (id: string, clientId: string) => {
    // Declares existing for use in the surrounding operation.
    const existing = await db.theater.findUnique({ where: { id } });
    // Selects the control-flow path for the stated condition or case.
    if (!existing) return { error: "THEATER_NOT_FOUND" as const };
    // Selects the control-flow path for the stated condition or case.
    if (existing.clientId !== clientId) return { error: "FORBIDDEN" as const };
    // Declares deleted for use in the surrounding operation.
    const deleted = await db.theater.delete({ where: { id } });
    // Returns the computed value or response from this operation.
    return { data: deleted };
// Continues the surrounding argument list, collection, or expression.
},
// Closes the preceding block, collection, or call.
}