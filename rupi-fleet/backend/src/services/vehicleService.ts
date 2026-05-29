import { eq, and, count } from "drizzle-orm";
import { db } from "../db/client";
import { vehicles, type NewVehicle } from "../db/schema";

export async function listVehicles(page: number, limit: number) {
  const offset = (page - 1) * limit;
  const rows = await db
    .select()
    .from(vehicles)
    .where(eq(vehicles.active, true))
    .limit(limit)
    .offset(offset);

  const [{ total }] = await db
    .select({ total: count() })
    .from(vehicles)
    .where(eq(vehicles.active, true));

  return { data: rows, total: Number(total), page, limit };
}

export async function createVehicle(input: NewVehicle) {
  const [vehicle] = await db.insert(vehicles).values(input).returning();
  return vehicle;
}

export async function getVehicleById(id: string) {
  const [vehicle] = await db
    .select()
    .from(vehicles)
    .where(and(eq(vehicles.id, id), eq(vehicles.active, true)));
  return vehicle ?? null;
}

export async function deactivateVehicle(id: string) {
  const [vehicle] = await db
    .update(vehicles)
    .set({ active: false })
    .where(eq(vehicles.id, id))
    .returning();
  return vehicle ?? null;
}
