import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const db = new PrismaClient();
async function main() {
  const pw = process.env.SEED_PASSWORD;
  if (process.env.NODE_ENV === "production" || !pw) throw new Error("Seeding is dev-only and needs SEED_PASSWORD");
  if (await db.role.count()) return;
  const passwordHash = await bcrypt.hash(pw, 12);
  const user = async (roleName: string) => {
    await db.role.create({ data: { name: roleName } });
    return db.user.create({ data: { name: `Demo ${roleName.toLowerCase()}`, email: `${roleName.toLowerCase()}@fleetflow.test`, passwordHash, roleName } });
  };
  await user("ADMIN");
  const d = await user("DRIVER"), c = await user("CUSTOMER");
  await db.driver.create({ data: { userId: d.id, license: "DEMO-LICENSE", licenseExpiry: new Date("2029-01-01") } });
  const customer = await db.customer.create({ data: { userId: c.id } });
  await db.vehicle.create({ data: { registration: "DEMO-001", type: "Van", capacityKg: 800 } });
  await db.warehouse.create({ data: { name: "Central Hub", address: "Coimbatore", capacity: 500 } });
  await db.shipment.create({ data: { trackingId: "FF-DEMO0001", customerId: customer.id, pickup: "Coimbatore", destination: "Chennai",
    recipient: "Demo Recipient", weightKg: 12, events: { create: { status: "CREATED" } } } });
}
main().finally(() => db.$disconnect());
