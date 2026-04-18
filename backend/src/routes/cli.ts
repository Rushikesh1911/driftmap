import type { FastifyInstance } from "fastify";
import {
  createScanController,
  getScanReportController,
  getScanStatusController,
} from "../controllers/cliScanController.js";
import { cliApiKeyPreHandler } from "../lib/cliAuth.js";

export const registerCliRoutes = (app: FastifyInstance) => {
  app.post<{
    Body: {
      spec?: unknown;
      baseUrl?: string;
      auth?: {
        type?: string;
        token?: string;
      };
    };
  }>("/cli/scans", { preHandler: cliApiKeyPreHandler }, createScanController);

  app.get<{
    Params: {
      scanId: string;
    };
  }>("/cli/scans/:scanId", { preHandler: cliApiKeyPreHandler }, getScanStatusController);

  app.get<{
    Params: {
      scanId: string;
    };
  }>(
    "/cli/scans/:scanId/report",
    { preHandler: cliApiKeyPreHandler },
    getScanReportController,
  );
};
