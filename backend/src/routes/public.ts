import type { FastifyInstance } from "fastify";
import { authRateLimitPreHandler } from "../lib/rateLimit.js";
import { subscribeController } from "../controllers/subscriptionController.js";

export const registerPublicRoutes = (app: FastifyInstance) => {
  app.post<{
    Body: {
      email?: string;
      source?: string;
    };
  }>(
    "/public/subscribe",
    { preHandler: authRateLimitPreHandler },
    subscribeController,
  );
};
