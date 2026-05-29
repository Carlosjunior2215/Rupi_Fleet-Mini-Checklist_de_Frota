import { eq } from "drizzle-orm";
import { db } from "../db/client";
import { checklists, type NewChecklist } from "../db/schema";
import { getDownloadPresignedUrl } from "./s3Service";

export async function createChecklist(input: NewChecklist) {
  const [checklist] = await db.insert(checklists).values(input).returning();
  return checklist;
}

export async function listChecklistsByVehicle(vehicleId: string) {
  return db
    .select()
    .from(checklists)
    .where(eq(checklists.vehicleId, vehicleId))
    .orderBy(checklists.createdAt);
}

export async function getChecklistById(id: string) {
  const [checklist] = await db
    .select()
    .from(checklists)
    .where(eq(checklists.id, id));

  if (!checklist) return null;

  const photoUrl = checklist.photoS3Key
    ? await getDownloadPresignedUrl(checklist.photoS3Key)
    : null;

  return { ...checklist, photoUrl };
}
