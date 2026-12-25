import { randomBytes } from "crypto";
import type { Status } from "@prisma/client";
import { z } from "zod";
import { currentUser, db, fail } from "@/lib/server";
const next: Partial<Record<Status, Status[]>> = {
  CREATED: ["CANCELLED"], CONFIRMED: ["PICKED_UP"], PICKED_UP: ["IN_TRANSIT"], IN_TRANSIT: ["AT_WAREHOUSE", "OUT_FOR_DELIVERY"],
  AT_WAREHOUSE: ["OUT_FOR_DELIVERY"], OUT_FOR_DELIVERY: ["DELIVERED", "FAILED"], FAILED: ["OUT_FOR_DELIVERY", "RETURNED"],
};
const moving: Status[] = ["PICKED_UP", "IN_TRANSIT", "AT_WAREHOUSE", "OUT_FOR_DELIVERY"];

export async function GET() {
  const u = await currentUser();
  if (!u) return fail("Please log in", 401);
  const role = u.roleName;
  const where = role === "ADMIN" ? {} : role === "DRIVER" ? { driver: { userId: u.id } } : { customer: { userId: u.id } };
  const rows = await db.shipment.findMany({ where, orderBy: { createdAt: "desc" }, include: { driver: true } });
  const shipments = rows.map(({ driver, ...s }) => ({ ...s, next: role === "CUSTOMER" ? [] : next[s.status] ?? [],
    location: driver?.lat != null && moving.includes(s.status) ? { lat: driver.lat, lng: driver.lng, at: driver.locatedAt } : null }));
  if (role !== "ADMIN") return Response.json({ role, shipments });
  const [drivers, vehicles, warehouses] = await Promise.all([
    db.driver.findMany({ include: { user: { select: { name: true } } } }), db.vehicle.findMany(), db.warehouse.count()]);
  const done = rows.filter(s => s.status === "DELIVERED").length, lost = rows.filter(s => ["FAILED", "RETURNED"].includes(s.status)).length;
  const stats = { Shipments: rows.length, Active: rows.filter(s => moving.includes(s.status)).length, Delivered: done,
    Pending: rows.filter(s => s.status === "CREATED").length, Drivers: drivers.length, Vehicles: vehicles.length, Warehouses: warehouses,
    "Success rate": done + lost ? `${Math.round(done * 100 / (done + lost))}%` : "No data" };
  return Response.json({ role, shipments, stats,
    drivers: drivers.filter(d => d.status === "AVAILABLE" && d.licenseExpiry > new Date()).map(d => ({ id: d.id, label: d.user.name })),
    vehicles: vehicles.filter(v => v.status === "AVAILABLE").map(v => ({ id: v.id, label: `${v.registration} (${v.capacityKg} kg)` })) });
}
const New = z.object({ email: z.string().email(), pickup: z.string().min(3), destination: z.string().min(3), recipient: z.string().min(2), weightKg: z.coerce.number().positive() });
export async function POST(req: Request) {
  const u = await currentUser();
  if (u?.roleName !== "ADMIN") return fail("Admins only", 403);
  const p = New.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail("Fill in every field correctly");
  const { email, ...data } = p.data;
  const c = await db.customer.findFirst({ where: { user: { email: email.toLowerCase() } } });
  if (!c) return fail("No customer has that email");
  await db.shipment.create({ data: { ...data, customerId: c.id, trackingId: `FF-${randomBytes(6).toString("hex").toUpperCase()}`, events: { create: { status: "CREATED" } } } });
  await db.auditLog.create({ data: { userId: u.id, action: "shipment.create" } });
  return Response.json({ ok: true });
}
const Change = z.object({ id: z.string(), status: z.string().optional(), driverId: z.string().optional(), vehicleId: z.string().optional() });
export async function PATCH(req: Request) {
  const u = await currentUser();
  const p = Change.safeParse(await req.json().catch(() => null));
  if (!u || u.roleName === "CUSTOMER") return fail("Not allowed", 403);
  if (!p.success) return fail("Invalid update");
  const { id, driverId, vehicleId } = p.data;
  const s = await db.shipment.findFirst({ where: { id, ...(u.roleName === "DRIVER" ? { driver: { userId: u.id } } : {}) }, include: { customer: true } });
  if (!s) return fail("Shipment not found", 404);
  const assigning = !!(driverId && vehicleId);
  if (assigning && u.roleName !== "ADMIN") return fail("Admins only", 403);
  const status = (assigning ? "CONFIRMED" : p.data.status) as Status;
  if (assigning ? s.status !== "CREATED" : !next[s.status]?.includes(status)) return fail("That status change is not allowed", 409);
  try {
    await db.$transaction(async tx => {
      const must = (r: { count: number }) => { if (!r.count) throw new Error("conflict"); };
      if (assigning) {
        must(await tx.driver.updateMany({ where: { id: driverId, status: "AVAILABLE", licenseExpiry: { gt: new Date() } }, data: { status: "ON_DELIVERY" } }));
        must(await tx.vehicle.updateMany({ where: { id: vehicleId, status: "AVAILABLE", capacityKg: { gte: Math.ceil(s.weightKg) } }, data: { status: "IN_TRANSIT" } }));
      }
      must(await tx.shipment.updateMany({ where: { id, status: s.status }, data: { status, ...(assigning ? { driverId, vehicleId } : {}) } }));
      if (["DELIVERED", "RETURNED", "CANCELLED"].includes(status)) {
        if (s.driverId) await tx.driver.update({ where: { id: s.driverId }, data: { status: "AVAILABLE" } });
        if (s.vehicleId) await tx.vehicle.update({ where: { id: s.vehicleId }, data: { status: "AVAILABLE" } });
      }
      await tx.shipmentEvent.create({ data: { shipmentId: id, status } });
      await tx.notification.create({ data: { userId: s.customer.userId, message: `${s.trackingId}: ${status}` } });
      await tx.auditLog.create({ data: { userId: u.id, action: `shipment.${status}` } });
    });
  } catch { return fail("Could not update. Check the vehicle capacity and availability, then refresh.", 409); }
  return Response.json({ ok: true });
}
