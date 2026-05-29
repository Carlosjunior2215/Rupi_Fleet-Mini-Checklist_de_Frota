import { z } from "zod";

export const createVehicleSchema = z.object({
  plate: z.string().min(1).max(20),
  name: z.string().min(1).max(100),
  brand: z.string().max(50).optional(),
  model: z.string().max(50).optional(),
});

export const vehicleParamsSchema = z.object({
  id: z.string().uuid(),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
