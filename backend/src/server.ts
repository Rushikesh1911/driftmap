import "dotenv/config";

import Fastify from "fastify";
import cors from "@fastify/cors";
import { prisma } from "./lib/prisma.js";
import { redisConnection } from "./lib/redis.js";
import { driftScanQueue, driftScanWorker } from "./queues/driftScanQueue.js";
import { registerAuthRoutes } from "./routes/auth.js";
import { registerCliRoutes } from "./routes/cli.js";
import { registerPublicRoutes } from "./routes/public.js";
import { registerProjectRoutes } from "./routes/project.js";
import { validateEnvironment } from "./lib/env.js";

validateEnvironment();

const app = Fastify({ logger: true });

const corsOrigins = (
  process.env.CORS_ORIGIN ?? process.env.APP_BASE_URL ?? "http://localhost:3000"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)
  .map((origin) => origin.replace(/\/$/, ""));

const allowedOrigins = new Set(corsOrigins);

app.register(cors, {
  origin: (origin, callback) => {
    if (!origin) {
      callback(null, true);
      return;
    }

    const normalizedOrigin = origin.replace(/\/$/, "");

    if (allowedOrigins.has(normalizedOrigin)) {
      callback(null, true);
      return;
    }

    if (
      process.env.NODE_ENV !== "production" &&
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalizedOrigin)
    ) {
      callback(null, true);
      return;
    }

    callback(new Error("Origin not allowed by CORS"), false);
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  preflight: true,
  strictPreflight: false,
});

registerAuthRoutes(app);
registerPublicRoutes(app);
registerCliRoutes(app);
registerProjectRoutes(app);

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
    driftScanWorker ? driftScanWorker.close() : Promise.resolve(),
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
