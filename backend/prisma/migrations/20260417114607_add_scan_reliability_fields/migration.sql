-- AlterEnum
ALTER TYPE "DriftFindingKind" ADD VALUE 'endpoint_unreachable';

-- AlterTable
ALTER TABLE "EndpointResult" ADD COLUMN     "attemptCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "cacheHit" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "errorMessage" TEXT;

-- AlterTable
ALTER TABLE "ScanRun" ADD COLUMN     "failedEndpoints" INTEGER NOT NULL DEFAULT 0;
