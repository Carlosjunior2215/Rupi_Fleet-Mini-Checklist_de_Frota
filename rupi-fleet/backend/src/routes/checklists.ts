import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import {
  createChecklistSchema,
  checklistParamsSchema,
  uploadUrlSchema,
} from "../schemas/checklistSchema";
import {
  createChecklist,
  getChecklistById,
} from "../services/checklistService";
import { getVehicleById } from "../services/vehicleService";
import {
  generateS3Key,
  getUploadPresignedUrl,
} from "../services/s3Service";
import { notFound, internalError } from "../errors/httpErrors";

export async function checklistRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.post(
    "/checklists/upload-url",
    { schema: { body: uploadUrlSchema } },
    async (req, reply) => {
      try {
        const key = generateS3Key(req.body.filename);
        const uploadUrl = await getUploadPresignedUrl(key, req.body.contentType);
        return reply.send({ uploadUrl, key });
      } catch (err) {
        return internalError(reply, err);
      }
    }
  );

  server.post(
    "/checklists",
    { schema: { body: createChecklistSchema } },
    async (req, reply) => {
      try {
        const vehicle = await getVehicleById(req.body.vehicleId);
        if (!vehicle) return notFound(reply, "Vehicle not found");

        const checklist = await createChecklist(req.body);
        return reply.status(201).send(checklist);
      } catch (err) {
        return internalError(reply, err);
      }
    }
  );

  server.get(
    "/checklists/:id",
    { schema: { params: checklistParamsSchema } },
    async (req, reply) => {
      try {
        const checklist = await getChecklistById(req.params.id);
        if (!checklist) return notFound(reply, "Checklist not found");
        return reply.send(checklist);
      } catch (err) {
        return internalError(reply, err);
      }
    }
  );
}
