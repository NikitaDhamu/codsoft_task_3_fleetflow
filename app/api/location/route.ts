import { z } from "zod";
import { currentUser, db, fail } from "@/lib/server";
export async function POST(req: Request) {
  const u = await currentUser();
  if (u?.roleName !== "DRIVER") return fail("Drivers only", 403);
  const p = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).safeParse(await req.json().catch(() => null));
  if (!p.success) return fail("Invalid location");
  await db.driver.update({ where: { userId: u.id }, data: { ...p.data, locatedAt: new Date() } });
  return Response.json({ ok: true });
}
