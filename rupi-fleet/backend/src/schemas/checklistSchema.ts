import { z } from "zod";

const itemStatus = z.enum(["ok", "attention", "critical"]);

export const createChecklistSchema = z.object({
  vehicleId: z.string().uuid(),
  tires: itemStatus,
  oil: itemStatus,
  lights: itemStatus,
  notes: z.string().max(1000).optional(),
  photoS3Key: z.string().max(500).optional(),
});

export const uploadUrlSchema = z.object({
  filename: z.string().min(1).max(255),
  contentType: z.string().min(1),
});

export const checklistParamsSchema = z.object({
  id: z.string().uuid(),
});

export type CreateChecklistInput = z.infer<typeof createChecklistSchema>;
export type UploadUrlInput = z.infer<typeof uploadUrlSchema>;
