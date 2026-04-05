import "dotenv/config";

import Fastify from "fastify";
import { prisma } from "./lib/prisma.js";
import { redisConnection } from "./lib/redis.js";
import { driftScanQueue } from "./queues/driftScanQueue.js";

const app = Fastify({ logger: true });

app.get("/health", async () => {
  const [dbStatus, redisStatus] = await Promise.all([
    prisma
      .$queryRaw`SELECT 1`
      .then(() => "up")
      .catch(() => "down"),
    redisConnection
      ? redisConnection
          .ping()
          .then(() => "up")
          .catch(() => "down")
      : Promise.resolve("disabled"),
  ]);

  return {
    status:
      dbStatus === "up" && (redisStatus === "up" || redisStatus === "disabled")
        ? "ok"
        : "degraded",
    services: {
      database: dbStatus,
      redis: redisStatus,
      queue: driftScanQueue?.name ?? "disabled",
    },
    timestamp: new Date().toISOString(),
  };
});

app.get("/", async () => {
  return {
    message: "DriftMap backend is running",
  };
});

const start = async () => {
  const port = Number(process.env.PORT ?? 4000);
  const host = process.env.HOST ?? "0.0.0.0";

  try {
    await app.listen({ port, host });
    app.log.info(`Backend listening at http://${host}:${port}`);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

const shutdown = async () => {
  await Promise.allSettled([
    app.close(),
    prisma.$disconnect(),
    redisConnection ? redisConnection.quit() : Promise.resolve("redis-disabled"),
    driftScanQueue ? driftScanQueue.close() : Promise.resolve(),
  ]);
};

process.on("SIGINT", async () => {
  await shutdown();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await shutdown();
  process.exit(0);
});

void start();
