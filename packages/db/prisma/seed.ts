import bcrypt from "bcryptjs";
import { db } from "..";
import { seedDemoCinema } from "./seed-demo-cinema";

async function main() {
  const adminEmail = "admin@reservit.com";
  let admin = await db.user.findUnique({ where: { email: adminEmail } });
  if (!admin) {
    admin = await db.user.create({
      data: {
        email: adminEmail,
        passwordHash: await bcrypt.hash("Admin@12345", 10),
        name: "System Admin",
        role: "SYSTEM_ADMIN",
      },
    });
    console.log("Admin created:", admin.email, "/ Admin@12345");
  }

  const clientEmail = "client@reservit.com";
  let client = await db.user.findUnique({
    where: { email: clientEmail },
    include: { ClientProfile: true },
  });
  if (!client) {
    client = await db.user.create({
      data: {
        email: clientEmail,
        passwordHash: await bcrypt.hash("Client@12345", 10),
        name: "Demo Client",
        role: "CLIENT",
        ClientProfile: {
          create: {
            businessName: "Demo Cinemas Pvt Ltd",
            status: "APPROVED",
            approvedBy: admin.id,
            approvedAt: new Date(),
          },
        },
      },
      include: { ClientProfile: true },
    });
    console.log("Client created:", client.email, "/ Client@12345");
  }

  if (client.role !== "CLIENT") {
    throw new Error(`${clientEmail} already exists but is not a client account.`);
  }
  const clientProfile =
    client.ClientProfile ??
    (await db.client.create({
      data: {
        userId: client.id,
        businessName: "Demo Cinemas Pvt Ltd",
        status: "APPROVED",
        approvedBy: admin.id,
        approvedAt: new Date(),
      },
    }));

  const customerEmail = "customer@reservit.com";
  const customer = await db.user.findUnique({
    where: { email: customerEmail },
  });
  if (!customer) {
    await db.user.create({
      data: {
        email: customerEmail,
        passwordHash: await bcrypt.hash("Customer@12345", 10),
        name: "Demo Customer",
        role: "CUSTOMER",
      },
    });
    console.log("Customer created:", customerEmail, "/ Customer@12345");
  }

  const cinemaData = await seedDemoCinema(clientProfile.id);
  console.log("Cinema schedule refreshed:", cinemaData);
  console.log("\nSeed complete. Test accounts:");
  console.log("   Admin:    admin@reservit.com / Admin@12345");
  console.log("   Client:   client@reservit.com / Client@12345");
  console.log("   Customer: customer@reservit.com / Customer@12345");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
