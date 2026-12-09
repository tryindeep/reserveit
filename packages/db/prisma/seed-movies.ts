// Imports a dependency used by this module.
import { db } from "..";
// Imports a dependency used by this module.
import { seedDemoCinema } from "./seed-demo-cinema";

// Adds the next value or expression to the surrounding configuration.
async function main() {
  // Initializes partner for the surrounding logic.
  const partner = await db.user.findUnique({
    // Sets the where property in the surrounding object or type.
    where: { email: "client@reserveit.com" },
    // Sets the include property in the surrounding object or type.
    include: { ClientProfile: true },
  // Closes the current block, expression, or collection.
  });
  // Branches on the condition to select the applicable behavior.
  if (partner?.role !== "CLIENT" || !partner.ClientProfile) {
    // Raises an error to report the invalid or unexpected state.
    throw new Error(
      // Adds the next value or expression to the surrounding configuration.
      "Run the main demo seed first to create the demo cinema partner.",
    // Closes the current block, expression, or collection.
    );
  // Closes the current block, expression, or collection.
  }

  // Reports the result or diagnostic to the console.
  console.log(
    // Adds the next value or expression to the surrounding configuration.
    "Demo cinema schedule refreshed:",
    // Waits for the asynchronous operation to complete.
    await seedDemoCinema(partner.ClientProfile.id),
  // Closes the current block, expression, or collection.
  );
// Closes the current block, expression, or collection.
}

// Adds the next value or expression to the surrounding configuration.
main()
  // Handles the asynchronous result or cleanup for this operation.
  .catch((error) => {
    // Reports the result or diagnostic to the console.
    console.error("Movie seed failed:", error);
    // Adds the next value or expression to the surrounding configuration.
    process.exitCode = 1;
  // Closes the current block, expression, or collection.
  })
  // Handles the asynchronous result or cleanup for this operation.
  .finally(() => db.$disconnect());
