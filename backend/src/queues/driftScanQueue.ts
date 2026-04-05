import { Queue } from "bullmq";
import { redisConnection } from "../lib/redis.js";

export const driftScanQueue = redisConnection
  ? new Queue("drift-scan", {
      connection: redisConnection,
      defaultJobOptions: {
        attempts: 3,
        removeOnComplete: 100,
        removeOnFail: 100,
      },
    })
  : null;
