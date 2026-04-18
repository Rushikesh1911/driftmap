-- CreateEnum
CREATE TYPE "ScanRunStatus" AS ENUM ('queued', 'running', 'completed', 'failed');

-- CreateEnum
CREATE TYPE "DriftFindingKind" AS ENUM ('undocumented_field', 'type_mismatch', 'nullability_violation');

-- CreateEnum
CREATE TYPE "DriftSeverity" AS ENUM ('info', 'warning', 'error', 'critical');

-- CreateTable
CREATE TABLE "ScanRun" (
    "id" TEXT NOT NULL,
    "status" "ScanRunStatus" NOT NULL DEFAULT 'queued',
    "spec" JSONB NOT NULL,
    "baseUrl" TEXT NOT NULL,
    "authType" TEXT,
    "authToken" TEXT,
    "totalEndpoints" INTEGER NOT NULL DEFAULT 0,
    "scannedEndpoints" INTEGER NOT NULL DEFAULT 0,
    "driftScore" INTEGER,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScanRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EndpointResult" (
    "id" TEXT NOT NULL,
    "scanRunId" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "statusCode" INTEGER,
    "responseBody" JSONB,
    "driftScore" INTEGER NOT NULL DEFAULT 0,
    "findingCount" INTEGER NOT NULL DEFAULT 0,
    "checkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EndpointResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DriftFinding" (
    "id" TEXT NOT NULL,
    "endpointResultId" TEXT NOT NULL,
    "kind" "DriftFindingKind" NOT NULL,
    "severity" "DriftSeverity" NOT NULL,
    "fieldPath" TEXT NOT NULL,
    "expectedType" TEXT,
    "actualType" TEXT,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DriftFinding_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ScanRun_status_idx" ON "ScanRun"("status");

-- CreateIndex
CREATE INDEX "ScanRun_createdAt_idx" ON "ScanRun"("createdAt");

-- CreateIndex
CREATE INDEX "EndpointResult_scanRunId_idx" ON "EndpointResult"("scanRunId");

-- CreateIndex
CREATE INDEX "EndpointResult_method_path_idx" ON "EndpointResult"("method", "path");

-- CreateIndex
CREATE INDEX "DriftFinding_endpointResultId_idx" ON "DriftFinding"("endpointResultId");

-- CreateIndex
CREATE INDEX "DriftFinding_kind_idx" ON "DriftFinding"("kind");

-- CreateIndex
CREATE INDEX "DriftFinding_severity_idx" ON "DriftFinding"("severity");

-- AddForeignKey
ALTER TABLE "EndpointResult" ADD CONSTRAINT "EndpointResult_scanRunId_fkey" FOREIGN KEY ("scanRunId") REFERENCES "ScanRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DriftFinding" ADD CONSTRAINT "DriftFinding_endpointResultId_fkey" FOREIGN KEY ("endpointResultId") REFERENCES "EndpointResult"("id") ON DELETE CASCADE ON UPDATE CASCADE;
