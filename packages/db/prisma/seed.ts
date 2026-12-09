// Imports a dependency used by this module.
import bcrypt from "bcryptjs";
// Imports a dependency used by this module.
import { db } from "..";
// Imports a dependency used by this module.
import { seedDemoCinema } from "./seed-demo-cinema";

// Adds the next value or expression to the surrounding configuration.
async function main() {
  // Initializes adminEmail for the surrounding logic.
  const adminEmail = "admin@reservit.com";
  // Initializes admin for the surrounding logic.
  let admin = await db.user.findUnique({ where: { email: adminEmail } });
  // Branches on the condition to select the applicable behavior.
  if (!admin) {
    // Adds the next value or expression to the surrounding configuration.
    admin = await db.user.create({
      // Sets the data property in the surrounding object or type.
      data: {
        // Sets the email property in the surrounding object or type.
        email: adminEmail,
        // Sets the passwordHash property in the surrounding object or type.
        passwordHash: await bcrypt.hash("Admin@12345", 10),
        // Sets the name property in the surrounding object or type.
        name: "System Admin",
        // Sets the role property in the surrounding object or type.
        role: "SYSTEM_ADMIN",
      // Closes the current block, expression, or collection.
      },
    // Closes the current block, expression, or collection.
    });
    // Reports the result or diagnostic to the console.
    console.log("Admin created:", admin.email, "/ Admin@12345");
  // Closes the current block, expression, or collection.
  }

  // Initializes clientEmail for the surrounding logic.
  const clientEmail = "client@reservit.com";
  // Initializes client for the surrounding logic.
  let client = await db.user.findUnique({
    // Sets the where property in the surrounding object or type.
    where: { email: clientEmail },
    // Sets the include property in the surrounding object or type.
    include: { ClientProfile: true },
  // Closes the current block, expression, or collection.
  });
  // Branches on the condition to select the applicable behavior.
  if (!client) {
    // Adds the next value or expression to the surrounding configuration.
    client = await db.user.create({
      // Sets the data property in the surrounding object or type.
      data: {
        // Sets the email property in the surrounding object or type.
        email: clientEmail,
        // Sets the passwordHash property in the surrounding object or type.
        passwordHash: await bcrypt.hash("Client@12345", 10),
        // Sets the name property in the surrounding object or type.
        name: "Demo Client",
        // Sets the role property in the surrounding object or type.
        role: "CLIENT",
        // Sets the ClientProfile property in the surrounding object or type.
        ClientProfile: {
          // Sets the create property in the surrounding object or type.
          create: {
            // Sets the businessName property in the surrounding object or type.
            businessName: "Demo Cinemas Pvt Ltd",
            // Sets the status property in the surrounding object or type.
            status: "APPROVED",
            // Sets the approvedBy property in the surrounding object or type.
            approvedBy: admin.id,
            // Sets the approvedAt property in the surrounding object or type.
            approvedAt: new Date(),
          // Closes the current block, expression, or collection.
          },
        // Closes the current block, expression, or collection.
        },
      // Closes the current block, expression, or collection.
      },
      // Sets the include property in the surrounding object or type.
      include: { ClientProfile: true },
    // Closes the current block, expression, or collection.
    });
    // Reports the result or diagnostic to the console.
    console.log("Client created:", client.email, "/ Client@12345");
  // Closes the current block, expression, or collection.
  }

  // Branches on the condition to select the applicable behavior.
  if (client.role !== "CLIENT") {
    // Raises an error to report the invalid or unexpected state.
    throw new Error(`${clientEmail} already exists but is not a client account.`);
  // Closes the current block, expression, or collection.
  }
  // Initializes clientProfile for the surrounding logic.
  const clientProfile =
    // Adds the next value or expression to the surrounding configuration.
    client.ClientProfile ??
    // Adds the next value or expression to the surrounding configuration.
    (await db.client.create({
      // Sets the data property in the surrounding object or type.
      data: {
        // Sets the userId property in the surrounding object or type.
        userId: client.id,
        // Sets the businessName property in the surrounding object or type.
        businessName: "Demo Cinemas Pvt Ltd",
        // Sets the status property in the surrounding object or type.
        status: "APPROVED",
        // Sets the approvedBy property in the surrounding object or type.
        approvedBy: admin.id,
        // Sets the approvedAt property in the surrounding object or type.
        approvedAt: new Date(),
      // Closes the current block, expression, or collection.
      },
    // Closes the current block, expression, or collection.
    }));

  // Initializes customerEmail for the surrounding logic.
  const customerEmail = "customer@reservit.com";
  // Initializes customer for the surrounding logic.
  const customer = await db.user.findUnique({
    // Sets the where property in the surrounding object or type.
    where: { email: customerEmail },
  // Closes the current block, expression, or collection.
  });
  // Branches on the condition to select the applicable behavior.
  if (!customer) {
    // Waits for the asynchronous operation to complete.
    await db.user.create({
      // Sets the data property in the surrounding object or type.
      data: {
        // Sets the email property in the surrounding object or type.
        email: customerEmail,
        // Sets the passwordHash property in the surrounding object or type.
        passwordHash: await bcrypt.hash("Customer@12345", 10),
        // Sets the name property in the surrounding object or type.
        name: "Demo Customer",
        // Sets the role property in the surrounding object or type.
        role: "CUSTOMER",
      // Closes the current block, expression, or collection.
      },
    // Closes the current block, expression, or collection.
    });
    // Reports the result or diagnostic to the console.
    console.log("Customer created:", customerEmail, "/ Customer@12345");
  // Closes the current block, expression, or collection.
  }

  // Initializes cinemaData for the surrounding logic.
  const cinemaData = await seedDemoCinema(clientProfile.id);
  // Reports the result or diagnostic to the console.
  console.log("Cinema schedule refreshed:", cinemaData);
  // Reports the result or diagnostic to the console.
  console.log("\nSeed complete. Test accounts:");
  // Reports the result or diagnostic to the console.
  console.log("   Admin:    admin@reservit.com / Admin@12345");
  // Reports the result or diagnostic to the console.
  console.log("   Client:   client@reservit.com / Client@12345");
  // Reports the result or diagnostic to the console.
  console.log("   Customer: customer@reservit.com / Customer@12345");
// Closes the current block, expression, or collection.
}

// Adds the next value or expression to the surrounding configuration.
main()
  // Handles the asynchronous result or cleanup for this operation.
  .catch((error) => {
    // Reports the result or diagnostic to the console.
    console.error("Seed failed:", error);
    // Adds the next value or expression to the surrounding configuration.
    process.exitCode = 1;
  // Closes the current block, expression, or collection.
  })
  // Handles the asynchronous result or cleanup for this operation.
  .finally(() => db.$disconnect());
