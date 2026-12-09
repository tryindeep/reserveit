
// Imports the referenced dependencies for this module.
import { db } from "@repo/db"
// Imports the referenced dependencies for this module.
import { comparePassword, hashPassword, signToken } from "../utils/auth";

// Declares strip password for use in the surrounding operation.
const stripPassword = <T extends { passwordHash: string }>(user: T) => {
  // Declares the surrounding operation for use in the surrounding operation.
  const { passwordHash: _drop, ...safeUser } = user;
  // Returns the computed value or response from this operation.
  return safeUser;
// Closes the preceding block, collection, or call.
};

// Makes this declaration or value available to other modules.
export const AuthService = {
    // Sets the register field in the surrounding object or configuration.
    register : async(data : {
        // Sets the email field in the surrounding object or configuration.
        email: string,
        // Sets the password field in the surrounding object or configuration.
        password: string,
        // Sets the name field in the surrounding object or configuration.
        name: string,
        // Continues the implementation of the surrounding operation.
        phone? : string
    // Begins the block or object that implements the preceding declaration.
    }) => {
        // Declares existing for use in the surrounding operation.
        const existing = await db.user.findUnique({
            // Sets the where field in the surrounding object or configuration.
            where : {email : data.email,}
        // Closes the preceding block, collection, or call.
        });
        // Selects the control-flow path for the stated condition or case.
        if(existing) return {error : "EMAIL_EXISTS" as const};

        // Declares password hashed for use in the surrounding operation.
        const passwordHashed = await hashPassword(data.password);
        // Declares user for use in the surrounding operation.
        const user = await db.user.create({
            // Sets the data field in the surrounding object or configuration.
            data : {
                // Sets the email field in the surrounding object or configuration.
                email : data.email,
                // Sets the password hash field in the surrounding object or configuration.
                passwordHash : passwordHashed,
                // Sets the name field in the surrounding object or configuration.
                name : data.name,
                // Sets the phone field in the surrounding object or configuration.
                phone : data.phone,
                // Sets the role field in the surrounding object or configuration.
                role : "CUSTOMER"
            // Closes the preceding block, collection, or call.
            }
        // Continues the implementation of the surrounding operation.
        })
        // Declares token for use in the surrounding operation.
        const token = signToken({userId : user.id, role: "CUSTOMER"});
        // Returns the computed value or response from this operation.
        return { data: { user: stripPassword(user), token } };
    // Continues the surrounding argument list, collection, or expression.
    },

    // Sets the register client field in the surrounding object or configuration.
    registerClient : async(data : {
        // Sets the email field in the surrounding object or configuration.
        email : string,
        // Sets the password field in the surrounding object or configuration.
        password : string,
        // Sets the name field in the surrounding object or configuration.
        name : string,
        // Sets the phone field in the surrounding object or configuration.
        phone : string,
        // Sets the business name field in the surrounding object or configuration.
        businessName : string,
        // Begins the block or object that implements the preceding declaration.
        }) => {
            // Declares existing for use in the surrounding operation.
            const existing = await db.user.findUnique({where:{
                // Sets the email field in the surrounding object or configuration.
                email : data.email
        // Completes a statement in the surrounding operation.
        }});

        // Selects the control-flow path for the stated condition or case.
        if(existing) return { error : "EMAIL_EXISTS" as const};

        // Declares password hashed for use in the surrounding operation.
        const  passwordHashed = await hashPassword(data.password);
        // Declares user for use in the surrounding operation.
        const user = await db.user.create({
            // Sets the data field in the surrounding object or configuration.
            data : {
                // Sets the email field in the surrounding object or configuration.
                email : data.email,
                // Sets the password hash field in the surrounding object or configuration.
                passwordHash : passwordHashed,
                // Sets the name field in the surrounding object or configuration.
                name: data.name,
                // Sets the phone field in the surrounding object or configuration.
                phone : data.phone,
                // Sets the role field in the surrounding object or configuration.
                role : "CLIENT",
                // Sets the client profile field in the surrounding object or configuration.
                ClientProfile : {
                    // Sets the create field in the surrounding object or configuration.
                    create : {
                        // Sets the business name field in the surrounding object or configuration.
                        businessName : data.businessName,
                        // Sets the status field in the surrounding object or configuration.
                        status : "PENDING"
                    // Closes the preceding block, collection, or call.
                    }
                // Continues the surrounding argument list, collection, or expression.
                },
            // Continues the surrounding argument list, collection, or expression.
            },
            // Sets the include field in the surrounding object or configuration.
            include : { ClientProfile : true }

        // Closes the preceding block, collection, or call.
        });
        // Declares token for use in the surrounding operation.
        const token = signToken({userId : user.id , role : "CLIENT"})
        // Returns the computed value or response from this operation.
        return { data: { user: stripPassword(user), token } };
    // Continues the surrounding argument list, collection, or expression.
    },


    // Sets the login field in the surrounding object or configuration.
    login : async(email : string , password : string) => {
        // Declares user for use in the surrounding operation.
        const user = await db.user.findUnique({
            // Sets the where field in the surrounding object or configuration.
            where: { email },
            // Sets the select field in the surrounding object or configuration.
            select: {
                // Sets the id field in the surrounding object or configuration.
                id: true,
                // Sets the email field in the surrounding object or configuration.
                email: true,
                // Sets the name field in the surrounding object or configuration.
                name: true,
                // Sets the phone field in the surrounding object or configuration.
                phone: true,
                // Sets the role field in the surrounding object or configuration.
                role: true,
                // Sets the password hash field in the surrounding object or configuration.
                passwordHash: true,
                // Sets the client profile field in the surrounding object or configuration.
                ClientProfile: true,
            // Continues the surrounding argument list, collection, or expression.
            },
        // Closes the preceding block, collection, or call.
        });
        // Selects the control-flow path for the stated condition or case.
        if(!user) return { error: "INVALID_CREDENTIALS" as const };

        // Declares is valid for use in the surrounding operation.
        const isValid = await comparePassword(
            // Continues the surrounding argument list, collection, or expression.
            password,
            // Continues the implementation of the surrounding operation.
            user.passwordHash
        // Closes the preceding block, collection, or call.
        );
        // Begins a callable operation for the surrounding feature.
        if(!isValid) {
            // Returns the computed value or response from this operation.
            return { error: "INVALID_CREDENTIALS" as const };
        // Closes the preceding block, collection, or call.
        }

        // Declares token for use in the surrounding operation.
        const token = signToken({ userId: user.id, role: user.role});
        // Returns the computed value or response from this operation.
        return { data: { user: stripPassword(user), token } };

    // Closes the preceding block, collection, or call.
    }
// Closes the preceding block, collection, or call.
}