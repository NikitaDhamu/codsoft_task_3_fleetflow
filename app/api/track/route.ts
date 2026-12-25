import { db, fail } from "@/lib/server";
export async function GET(req: Request) {
  const trackingId = new URL(req.url).searchParams.get("id")?.trim().toUpperCase();
  if (!trackingId) return fail("Enter a tracking ID");
  const s = await db.shipment.findUnique({ where: { trackingId }, select: { status: true, events: { select: { status: true, createdAt: true }, orderBy: { createdAt: "asc" } } } });
  return s ? Response.json(s) : fail("No shipment with that ID", 404);
}
