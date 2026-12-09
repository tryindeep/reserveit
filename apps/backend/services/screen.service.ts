// Imports the referenced dependencies for this module.
import {db, Prisma} from "@repo/db";
// Imports the referenced dependencies for this module.
import { sendError } from "../utils/responseBody";

// Makes this declaration or value available to other modules.
export const ScreenService = {
    // Sets the create screen field in the surrounding object or configuration.
    createScreen : async(
        // Sets the theater id field in the surrounding object or configuration.
        theaterId : string,
        // Sets the client id field in the surrounding object or configuration.
        clientId : string,
        // Sets the data field in the surrounding object or configuration.
        data : {
            // Sets the name field in the surrounding object or configuration.
            name : string,
            // Sets the total seats field in the surrounding object or configuration.
            totalSeats : number,
            // Continues the implementation of the surrounding operation.
            screenType?: Prisma.ScreenCreateInput["screenType"]
        // Closes the preceding block, collection, or call.
        }
        // Begins the block or object that implements the preceding declaration.
        ) => {
            // Declares theater for use in the surrounding operation.
            const theater = await db.theater.findUnique({
            // Sets the where field in the surrounding object or configuration.
            where : {id : theaterId}
        // Continues the implementation of the surrounding operation.
        })
        // Selects the control-flow path for the stated condition or case.
        if(!theater) return {error : "THEATER_NOT_FOUND" as const};
        // Selects the control-flow path for the stated condition or case.
        if(theater?.clientId !== clientId)  return {error : "FORBIDDEN" as const};
        // Declares created for use in the surrounding operation.
        const created = await db.screen.create({data : {
            // Begins the block or object that implements the preceding declaration.
            ...data , theater : {
                // Sets the connect field in the surrounding object or configuration.
                connect : {
                    // Sets the id field in the surrounding object or configuration.
                    id: theaterId
                // Closes the preceding block, collection, or call.
                }
            // Closes the preceding block, collection, or call.
            }
        // Continues the implementation of the surrounding operation.
        }})
        // Returns the computed value or response from this operation.
        return {data : created}
    // Continues the surrounding argument list, collection, or expression.
    },
    // Sets the get screens by theater field in the surrounding object or configuration.
    getScreensByTheater : async(theaterId : string) => {
        // Declares screens for use in the surrounding operation.
        const screens = await db.screen.findMany({
            // Sets the where field in the surrounding object or configuration.
            where : {
                // Continues the implementation of the surrounding operation.
                theaterId
            // Continues the surrounding argument list, collection, or expression.
            },
            // Sets the order by field in the surrounding object or configuration.
            orderBy : {
                // Sets the created at field in the surrounding object or configuration.
                createdAt :"desc"
            // Closes the preceding block, collection, or call.
            }
        // Continues the implementation of the surrounding operation.
        })
        // Returns the computed value or response from this operation.
        return screens;
    // Continues the surrounding argument list, collection, or expression.
    },
    // Sets the get screen by id field in the surrounding object or configuration.
    getScreenById : async(id:string) => {
       // Returns the computed value or response from this operation.
       return await  db.screen.findUnique({
        // Sets the where field in the surrounding object or configuration.
        where : {
            // Continues the implementation of the surrounding operation.
            id
        // Closes the preceding block, collection, or call.
        }
       // Continues the implementation of the surrounding operation.
       })
    // Continues the surrounding argument list, collection, or expression.
    },
    // Sets the update screen field in the surrounding object or configuration.
    updateScreen : async(id: string , clientId : string, data : Prisma.ScreenUpdateInput) => {
        // Declares existing for use in the surrounding operation.
        const existing = await db.screen.findUnique({
            // Sets the where field in the surrounding object or configuration.
            where : {id},include : { theater : true}
        // Continues the implementation of the surrounding operation.
        })
        // Selects the control-flow path for the stated condition or case.
        if(!existing) return { error: "SCREEN_NOT_FOUND" as const };
        // Selects the control-flow path for the stated condition or case.
        if(existing.theater.clientId !== clientId)  return {error : "FORBIDDEN" as const};
        // Declares updated for use in the surrounding operation.
        const updated = await db.screen.update({where :{id},data })
        // Returns the computed value or response from this operation.
        return {data : updated}
    // Continues the surrounding argument list, collection, or expression.
    },
    // Sets the delete screen field in the surrounding object or configuration.
    deleteScreen : async(id: string , clientId : string) => {
        // Declares existing for use in the surrounding operation.
        const existing = await db.screen.findUnique({
            // Sets the where field in the surrounding object or configuration.
            where : {id},include : { theater : true}
        // Continues the implementation of the surrounding operation.
        })
        // Selects the control-flow path for the stated condition or case.
        if(!existing) return { error: "SCREEN_NOT_FOUND" as const };
        // Selects the control-flow path for the stated condition or case.
        if(existing.theater.clientId !== clientId)  return {error : "FORBIDDEN" as const};
        // Declares deleted for use in the surrounding operation.
        const deleted = await db.screen.delete({where :{id}})
        // Returns the computed value or response from this operation.
        return {data : deleted}
    // Continues the surrounding argument list, collection, or expression.
    },
// Closes the preceding block, collection, or call.
}