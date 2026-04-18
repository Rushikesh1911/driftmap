import type { FastifyReply, FastifyRequest } from "fastify";
import { enqueueDriftScan } from "../queues/driftScanQueue.js";
import {
  createScanRun,
  DriftScanServiceError,
  getScanRunReport,
  getScanRunStatus,
} from "../services/driftScanService.js";

type CreateScanRequest = FastifyRequest<{
  Body: {
    spec?: unknown;
    baseUrl?: string;
    auth?: {
      type?: string;
      token?: string;
    };
  };
}>;

type ScanIdRequest = FastifyRequest<{
  Params: {
    scanId: string;
  };
}>;

const handleControllerError = (error: unknown, reply: FastifyReply) => {
  if (error instanceof DriftScanServiceError) {
    return reply.status(error.statusCode).send({ message: error.message });
  }

  reply.log.error(error);
  return reply.status(500).send({ message: "Internal server error." });
};

export const createScanController = async (
  request: CreateScanRequest,
  reply: FastifyReply,
) => {
  try {
    const scan = await createScanRun(request.body);
    await enqueueDriftScan(scan.id);

    return reply.status(202).send({
      scanId: scan.id,
      status: scan.status,
      totalEndpoints: scan.totalEndpoints,
      createdAt: scan.createdAt,
      message: "Scan accepted.",
    });
  } catch (error) {
    return handleControllerError(error, reply);
  }
};

export const getScanStatusController = async (
  request: ScanIdRequest,
  reply: FastifyReply,
) => {
  try {
    const scan = await getScanRunStatus(request.params.scanId);
    return reply.send(scan);
  } catch (error) {
    return handleControllerError(error, reply);
  }
};

export const getScanReportController = async (
  request: ScanIdRequest,
  reply: FastifyReply,
) => {
  try {
    const report = await getScanRunReport(request.params.scanId);
    return reply.send(report);
  } catch (error) {
    return handleControllerError(error, reply);
  }
};
