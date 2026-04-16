import type { FastifyReply, FastifyRequest } from "fastify";
import {
  SubscriptionServiceError,
  subscribeForUpdates,
} from "../services/subscriptionService.js";

type SubscribeRequest = FastifyRequest<{
  Body: {
    email?: string;
    source?: string;
  };
}>;

const handleControllerError = (error: unknown, reply: FastifyReply) => {
  if (error instanceof SubscriptionServiceError) {
    return reply.status(error.statusCode).send({ message: error.message });
  }

  reply.log.error(error);

  return reply.status(500).send({ message: "Internal server error." });
};

export const subscribeController = async (
  request: SubscribeRequest,
  reply: FastifyReply,
) => {
  try {
    const payload = await subscribeForUpdates(request.body);
    return reply.status(201).send(payload);
  } catch (error) {
    return handleControllerError(error, reply);
  }
};
