import { FastifyReply, FastifyRequest } from "fastify";
import { createProject } from "../services/projectService.js";

export const createProjectController = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    const { name, isPaid } = request.body as {
      name: string;
      isPaid?: boolean;
    };
    const userId = (request as any).user.id;
    const project = await createProject({ name, isPaid: !!isPaid, userId });
    return reply.status(201).send(project);
  } catch (error) {
    return reply.status(400).send({ message: (error as Error).message });
  }
};
