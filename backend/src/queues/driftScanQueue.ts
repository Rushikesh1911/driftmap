import { Queue, Worker } from "bullmq";
import { redisConnection } from "../lib/redis.js";
import { processScanRun } from "../services/driftScanService.js";

const driftScanQueueName = "drift-scan";
const driftScanJobName = "process-scan";

export const driftScanQueue = redisConnection
  ? new Queue(driftScanQueueName, {
      connection: redisConnection,
      defaultJobOptions: {
        attempts: 3,
        removeOnComplete: 100,
        removeOnFail: 100,
      },
    })
  : null;

export const driftScanWorker = redisConnection
  ? new Worker(
      driftScanQueueName,
      async (job) => {
        if (job.name !== driftScanJobName) {
          return;
        }

        const scanRunId = typeof job.data?.scanRunId === "string" ? job.data.scanRunId : null;

        if (!scanRunId) {
          throw new Error("scanRunId is required for drift scan jobs.");
        }

        await processScanRun(scanRunId);
      },
      {
        connection: redisConnection,
      },
    )
  : null;

export const enqueueDriftScan = async (scanRunId: string) => {
  if (!driftScanQueue) {
    await processScanRun(scanRunId);
    return;
  }

  await driftScanQueue.add(driftScanJobName, { scanRunId });
};
