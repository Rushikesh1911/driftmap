import { timingSafeEqual } from "node:crypto";
import type { preHandlerHookHandler } from "fastify";

const toBuffer = (value: string) => Buffer.from(value, "utf8");

const safeEqual = (left: string, right: string) => {
  const leftBuffer = toBuffer(left);
  const rightBuffer = toBuffer(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
};

export const cliApiKeyPreHandler: preHandlerHookHandler = async (
  request,
  reply,
) => {
  const configuredApiKey = process.env.DRIFTMAP_CLI_API_KEY?.trim();

  if (!configuredApiKey) {
    return;
  }

  const headerValue = request.headers["x-driftmap-api-key"];
  const providedApiKey =
    typeof headerValue === "string"
      ? headerValue.trim()
      : Array.isArray(headerValue)
        ? headerValue[0]?.trim()
        : "";

  if (!providedApiKey || !safeEqual(providedApiKey, configuredApiKey)) {
    return reply.status(401).send({
      message: "Unauthorized. Invalid or missing CLI API key.",
    });
  }
};