import { FastifyReply } from "fastify";

export function notFound(reply: FastifyReply, message = "Not found") {
  return reply.status(404).send({ error: message });
}

export function badRequest(reply: FastifyReply, message: string) {
  return reply.status(400).send({ error: message });
}

export function unprocessable(reply: FastifyReply, message: string) {
  return reply.status(422).send({ error: message });
}

export function internalError(reply: FastifyReply, err: unknown) {
  console.error(err);
  return reply.status(500).send({ error: "Internal server error" });
}
