import { FastifyInstance } from "fastify";
import { createProjectController } from "../controllers/projectController.js";
import { jwtAuthPreHandler } from "../lib/auth.js";

export const registerProjectRoutes = (app: FastifyInstance) => {
  app.post(
    "/projects",
    { preHandler: jwtAuthPreHandler },
    createProjectController
  );
};
