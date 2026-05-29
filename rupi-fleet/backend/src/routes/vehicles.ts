import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import {
  createVehicleSchema,
  vehicleParamsSchema,
  paginationSchema,
} from "../schemas/vehicleSchema";
import {
  createVehicle,
  getVehicleById,
  listVehicles,
  deactivateVehicle,
} from "../services/vehicleService";
import { listChecklistsByVehicle } from "../services/checklistService";
import { notFound, unprocessable, internalError } from "../errors/httpErrors";

export async function vehicleRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.get(
    "/vehicles",
    { schema: { querystring: paginationSchema } },
    async (req, reply) => {
      try {
        const result = await listVehicles(req.query.page, req.query.limit);
        return reply.send(result);
      } catch (err) {
        return internalError(reply, err);
      }
    }
  );

  server.post(
    "/vehicles",
    { schema: { body: createVehicleSchema } },
    async (req, reply) => {
      try {
        const vehicle = await createVehicle(req.body);
        return reply.status(201).send(vehicle);
      } catch (err: unknown) {
        if (
          err instanceof Error &&
          err.message.includes("unique constraint")
        ) {
          return unprocessable(reply, "Plate already registered");
        }
        return internalError(reply, err);
      }
    }
  );

  server.get(
    "/vehicles/:id/checklists",
    { schema: { params: vehicleParamsSchema } },
    async (req, reply) => {
      try {
        const vehicle = await getVehicleById(req.params.id);
        if (!vehicle) return notFound(reply, "Vehicle not found");

        const items = await listChecklistsByVehicle(req.params.id);
        return reply.send(items);
      } catch (err) {
        return internalError(reply, err);
      }
    }
  );

  server.patch(
    "/vehicles/:id/deactivate",
    { schema: { params: vehicleParamsSchema } },
    async (req, reply) => {
      try {
        const vehicle = await deactivateVehicle(req.params.id);
        if (!vehicle) return notFound(reply, "Vehicle not found");
        return reply.send(vehicle);
      } catch (err) {
        return internalError(reply, err);
      }
    }
  );
}
