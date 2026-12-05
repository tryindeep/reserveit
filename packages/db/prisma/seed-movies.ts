import { db } from "..";
import { seedDemoCinema } from "./seed-demo-cinema";

async function main() {
  const partner = await db.user.findUnique({
    where: { email: "client@reserveit.com" },
    include: { ClientProfile: true },
  });
  if (partner?.role !== "CLIENT" || !partner.ClientProfile) {
    throw new Error(
      "Run the main demo seed first to create the demo cinema partner.",
    );
  }

  console.log(
    "Demo cinema schedule refreshed:",
    await seedDemoCinema(partner.ClientProfile.id),
  );
}

main()
  .catch((error) => {
    console.error("Movie seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
