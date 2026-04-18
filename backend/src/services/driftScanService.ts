import { createHash } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

type ScanAuthConfig = {
  type?: string;
  token?: string;
};

type StartScanInput = {
  spec?: unknown;
  baseUrl?: string;
  auth?: ScanAuthConfig;
};

type OpenApiSchema = {
  type?: string | string[];
  format?: string;
  nullable?: boolean;
  properties?: Record<string, OpenApiSchema>;
  items?: OpenApiSchema;
  required?: string[];
  enum?: unknown[];
  oneOf?: OpenApiSchema[];
  anyOf?: OpenApiSchema[];
  allOf?: OpenApiSchema[];
  additionalProperties?: boolean | OpenApiSchema;
  minItems?: number;
  maxItems?: number;
  $ref?: string;
};

type OpenApiSpec = {
  openapi?: string;
  swagger?: string;
  components?: {
    schemas?: Record<string, OpenApiSchema>;
  };
  paths: Record<string, Record<string, { responses?: Record<string, unknown> }>>;
};

type DriftFindingKind =
  | "undocumented_field"
  | "type_mismatch"
  | "nullability_violation"
  | "endpoint_unreachable";

type DriftSeverity = "info" | "warning" | "error" | "critical";

type DriftFindingDraft = {
  kind: DriftFindingKind;
  severity: DriftSeverity;
  fieldPath: string;
  expectedType?: string;
  actualType?: string;
  message: string;
};

type ScanOperation = {
  method: string;
  path: string;
  schema: OpenApiSchema;
};

type FetchOperationResult = {
  statusCode: number | null;
  responseBody: unknown;
  errorMessage: string | null;
  attemptCount: number;
  cacheHit: boolean;
};

type EndpointResponseCacheValue = {
  expiresAt: number;
  statusCode: number;
  responseBody: unknown;
};

const HTTP_METHODS = ["get", "post", "put", "patch", "delete"] as const;
const FETCH_TIMEOUT_MS = 8000;
const MAX_FETCH_ATTEMPTS = 3;
const RETRY_BACKOFF_MS = 400;
const ENDPOINT_CACHE_TTL_MS = 5 * 60 * 1000;

const piiFieldPattern = /(email|phone|mobile|ssn|pan|aadhaar|passport|token|secret|password|card|cvv|dob|birth|address)/i;
const endpointResponseCache = new Map<string, EndpointResponseCacheValue>();

export class DriftScanServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

const sleep = async (milliseconds: number) => {
  await new Promise((resolve) => setTimeout(resolve, milliseconds));
};

const parseSpec = (input: unknown): OpenApiSpec => {
  if (!input) {
    throw new DriftScanServiceError("spec is required.", 400);
  }

  let parsedInput: unknown = input;

  if (typeof input === "string") {
    try {
      parsedInput = JSON.parse(input);
    } catch {
      throw new DriftScanServiceError(
        "spec must be a valid JSON object or JSON string for MVP 1.0.",
        400,
      );
    }
  }

  if (!parsedInput || typeof parsedInput !== "object" || Array.isArray(parsedInput)) {
    throw new DriftScanServiceError("spec must be an object.", 400);
  }

  const spec = parsedInput as OpenApiSpec;

  if (!spec.openapi && !spec.swagger) {
    throw new DriftScanServiceError("spec must include openapi or swagger version metadata.", 400);
  }

  if (!spec.paths || typeof spec.paths !== "object") {
    throw new DriftScanServiceError("spec.paths is required.", 400);
  }

  return spec;
};

const normalizeBaseUrl = (baseUrl?: string) => {
  const value = baseUrl?.trim();

  if (!value) {
    throw new DriftScanServiceError("baseUrl is required.", 400);
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(value);
  } catch {
    throw new DriftScanServiceError("baseUrl must be a valid absolute URL.", 400);
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new DriftScanServiceError("baseUrl must use http or https.", 400);
  }

  return parsedUrl.toString().replace(/\/$/, "");
};

const getSchemaTypeSet = (schema: OpenApiSchema) => {
  const typeSet = new Set<string>();

  if (typeof schema.type === "string") {
    typeSet.add(schema.type);
  }

  if (Array.isArray(schema.type)) {
    schema.type.forEach((typeName) => {
      if (typeof typeName === "string") {
        typeSet.add(typeName);
      }
    });
  }

  if (schema.nullable) {
    typeSet.add("null");
  }

  if (typeSet.size === 0 && schema.properties) {
    typeSet.add("object");
  }

  if (typeSet.size === 0 && schema.items) {
    typeSet.add("array");
  }

  return typeSet;
};

const getActualType = (value: unknown): string => {
  if (value === null) {
    return "null";
  }

  if (Array.isArray(value)) {
    return "array";
  }

  return typeof value;
};

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
};

const isTypeMatch = (value: unknown, expectedTypes: Set<string>) => {
  const actualType = getActualType(value);

  if (expectedTypes.has(actualType)) {
    return true;
  }

  if (actualType === "number" && expectedTypes.has("integer")) {
    return Number.isInteger(value);
  }

  if (actualType === "object" && expectedTypes.has("object")) {
    return isPlainObject(value);
  }

  return false;
};

const isCoercibleType = (value: unknown, expectedTypes: Set<string>) => {
  if (typeof value === "string") {
    if (expectedTypes.has("number") || expectedTypes.has("integer")) {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) {
        if (expectedTypes.has("integer")) {
          return Number.isInteger(parsed);
        }

        return true;
      }
    }

    if (expectedTypes.has("boolean")) {
      return value === "true" || value === "false";
    }
  }

  if (typeof value === "number" && expectedTypes.has("string")) {
    return true;
  }

  if (typeof value === "boolean" && expectedTypes.has("string")) {
    return true;
  }

  return false;
};

const isEnumMatch = (value: unknown, allowedValues: unknown[]) => {
  return allowedValues.some((allowedValue) => {
    return JSON.stringify(allowedValue) === JSON.stringify(value);
  });
};

const matchesStringFormat = (value: string, format: string) => {
  switch (format) {
    case "date-time": {
      const parsed = Date.parse(value);
      return Number.isFinite(parsed) && /\d{4}-\d{2}-\d{2}T/.test(value);
    }
    case "date":
      return /^\d{4}-\d{2}-\d{2}$/.test(value);
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    case "uuid":
      return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
    case "uri":
    case "url": {
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    }
    default:
      return true;
  }
};

const resolveRefPath = (spec: OpenApiSpec, ref: string): OpenApiSchema | null => {
  if (!ref.startsWith("#/")) {
    return null;
  }

  const pointer = ref.slice(2).split("/");
  let current: unknown = spec;

  for (const token of pointer) {
    if (!current || typeof current !== "object") {
      return null;
    }

    current = (current as Record<string, unknown>)[token];
  }

  if (!current || typeof current !== "object" || Array.isArray(current)) {
    return null;
  }

  return current as OpenApiSchema;
};

const resolveSchema = (
  schema: OpenApiSchema,
  spec: OpenApiSpec,
  visitedRefs: Set<string> = new Set(),
): OpenApiSchema => {
  if (schema.$ref && typeof schema.$ref === "string") {
    if (visitedRefs.has(schema.$ref)) {
      return {};
    }

    visitedRefs.add(schema.$ref);
    const resolved = resolveRefPath(spec, schema.$ref);

    if (resolved) {
      return resolveSchema(resolved, spec, visitedRefs);
    }
  }

  if (Array.isArray(schema.oneOf) && schema.oneOf[0]) {
    return resolveSchema(schema.oneOf[0], spec, visitedRefs);
  }

  if (Array.isArray(schema.anyOf) && schema.anyOf[0]) {
    return resolveSchema(schema.anyOf[0], spec, visitedRefs);
  }

  if (Array.isArray(schema.allOf) && schema.allOf.length > 0) {
    return schema.allOf.reduce<OpenApiSchema>((merged, part) => {
      const resolvedPart = resolveSchema(part, spec, visitedRefs);
      return {
        ...merged,
        ...resolvedPart,
        properties: {
          ...(merged.properties ?? {}),
          ...(resolvedPart.properties ?? {}),
        },
        required: [...new Set([...(merged.required ?? []), ...(resolvedPart.required ?? [])])],
      };
    }, {});
  }

  return schema;
};

const readResponseSchema = (operation: { responses?: Record<string, unknown> }): OpenApiSchema | null => {
  const responses = operation.responses;

  if (!responses || typeof responses !== "object") {
    return null;
  }

  const successResponse =
    responses["200"] ?? responses["201"] ?? responses["default"] ?? Object.values(responses)[0];

  if (!successResponse || typeof successResponse !== "object") {
    return null;
  }

  const content = (successResponse as Record<string, unknown>).content;

  if (!content || typeof content !== "object") {
    return null;
  }

  const jsonContent =
    (content as Record<string, unknown>)["application/json"] ??
    Object.values(content as Record<string, unknown>)[0];

  if (!jsonContent || typeof jsonContent !== "object") {
    return null;
  }

  const schema = (jsonContent as Record<string, unknown>).schema;

  if (!schema || typeof schema !== "object") {
    return null;
  }

  return schema as OpenApiSchema;
};

const extractScannableOperations = (spec: OpenApiSpec): ScanOperation[] => {
  const operations: ScanOperation[] = [];
  const seen = new Set<string>();

  for (const [path, pathDefinition] of Object.entries(spec.paths)) {
    if (!pathDefinition || typeof pathDefinition !== "object") {
      continue;
    }

    for (const method of HTTP_METHODS) {
      const operation = pathDefinition[method];
      if (!operation || typeof operation !== "object") {
        continue;
      }

      const responseSchema = readResponseSchema(operation);
      if (!responseSchema) {
        continue;
      }

      const methodUpper = method.toUpperCase();
      const dedupeKey = `${methodUpper}:${path}`;

      if (seen.has(dedupeKey)) {
        continue;
      }

      seen.add(dedupeKey);
      operations.push({
        method: methodUpper,
        path,
        schema: responseSchema,
      });
    }
  }

  return operations;
};

const pathToRuntimeUrl = (baseUrl: string, endpointPath: string) => {
  const replacedPath = endpointPath.replace(/\{[^}]+\}/g, "1");
  return `${baseUrl}${replacedPath.startsWith("/") ? "" : "/"}${replacedPath}`;
};

const getTokenFingerprint = (token: string | null) => {
  if (!token) {
    return "no-auth";
  }

  return createHash("sha1").update(token).digest("hex");
};

const buildCacheKey = (
  method: string,
  url: string,
  authType: string | null,
  authToken: string | null,
) => {
  return `${method}:${url}:${authType ?? "none"}:${getTokenFingerprint(authToken)}`;
};

const getCachedEndpointResponse = (key: string) => {
  const entry = endpointResponseCache.get(key);

  if (!entry) {
    return null;
  }

  if (Date.now() > entry.expiresAt) {
    endpointResponseCache.delete(key);
    return null;
  }

  return entry;
};

const setCachedEndpointResponse = (key: string, statusCode: number, responseBody: unknown) => {
  endpointResponseCache.set(key, {
    statusCode,
    responseBody,
    expiresAt: Date.now() + ENDPOINT_CACHE_TTL_MS,
  });
};

const classifyUndocumentedSeverity = (fieldPath: string): DriftSeverity => {
  if (piiFieldPattern.test(fieldPath)) {
    return "critical";
  }

  return "info";
};

const createTypeMismatchFinding = (
  fieldPath: string,
  expectedTypes: Set<string>,
  actualValue: unknown,
): DriftFindingDraft => {
  const expectedType = [...expectedTypes].join(" | ");
  const actualType = getActualType(actualValue);

  if (isCoercibleType(actualValue, expectedTypes)) {
    return {
      kind: "type_mismatch",
      severity: "warning",
      fieldPath,
      expectedType,
      actualType,
      message: `${fieldPath} expected ${expectedType} but received coercible ${actualType}.`,
    };
  }

  return {
    kind: "type_mismatch",
    severity: "error",
    fieldPath,
    expectedType,
    actualType,
    message: `${fieldPath} expected ${expectedType} but received ${actualType}.`,
  };
};

const compareSchema = (
  spec: OpenApiSpec,
  schema: OpenApiSchema,
  actualValue: unknown,
  fieldPath: string,
  findings: DriftFindingDraft[],
): void => {
  const resolvedSchema = resolveSchema(schema, spec);
  const expectedTypes = getSchemaTypeSet(resolvedSchema);

  if (actualValue === null && !expectedTypes.has("null")) {
    findings.push({
      kind: "nullability_violation",
      severity: "error",
      fieldPath,
      expectedType: [...expectedTypes].join(" | ") || "non-null",
      actualType: "null",
      message: `${fieldPath} is null but spec marks it as non-nullable.`,
    });
    return;
  }

  if (expectedTypes.size > 0 && !isTypeMatch(actualValue, expectedTypes)) {
    findings.push(createTypeMismatchFinding(fieldPath, expectedTypes, actualValue));
    return;
  }

  if (Array.isArray(resolvedSchema.enum) && resolvedSchema.enum.length > 0) {
    if (!isEnumMatch(actualValue, resolvedSchema.enum)) {
      findings.push({
        kind: "type_mismatch",
        severity: "error",
        fieldPath,
        expectedType: `enum(${resolvedSchema.enum.map((value) => JSON.stringify(value)).join(", ")})`,
        actualType: JSON.stringify(actualValue),
        message: `${fieldPath} value ${JSON.stringify(actualValue)} is not in allowed enum set.`,
      });
      return;
    }
  }

  if (
    typeof actualValue === "string" &&
    typeof resolvedSchema.format === "string" &&
    !matchesStringFormat(actualValue, resolvedSchema.format)
  ) {
    findings.push({
      kind: "type_mismatch",
      severity: "warning",
      fieldPath,
      expectedType: `format(${resolvedSchema.format})`,
      actualType: actualValue,
      message: `${fieldPath} value does not satisfy string format ${resolvedSchema.format}.`,
    });
  }

  if (expectedTypes.has("object") && isPlainObject(actualValue)) {
    const properties = resolvedSchema.properties ?? {};
    const allowAdditionalProperties = resolvedSchema.additionalProperties !== false;

    for (const key of Object.keys(actualValue)) {
      const propertySchema = properties[key];

      if (!propertySchema) {
        if (
          resolvedSchema.additionalProperties &&
          typeof resolvedSchema.additionalProperties === "object"
        ) {
          compareSchema(
            spec,
            resolvedSchema.additionalProperties,
            actualValue[key],
            `${fieldPath}.${key}`,
            findings,
          );
          continue;
        }

        if (allowAdditionalProperties) {
          findings.push({
            kind: "undocumented_field",
            severity: classifyUndocumentedSeverity(`${fieldPath}.${key}`),
            fieldPath: `${fieldPath}.${key}`,
            actualType: getActualType(actualValue[key]),
            message: `${fieldPath}.${key} is present in API response but missing in spec.`,
          });
          continue;
        }

        findings.push({
          kind: "undocumented_field",
          severity: "error",
          fieldPath: `${fieldPath}.${key}`,
          actualType: getActualType(actualValue[key]),
          message: `${fieldPath}.${key} is not allowed by schema but appears in response.`,
        });
        continue;
      }

      compareSchema(spec, propertySchema, actualValue[key], `${fieldPath}.${key}`, findings);
    }

    for (const requiredKey of resolvedSchema.required ?? []) {
      if (requiredKey in actualValue) {
        continue;
      }

      findings.push({
        kind: "nullability_violation",
        severity: "error",
        fieldPath: `${fieldPath}.${requiredKey}`,
        expectedType: "required field",
        actualType: "missing",
        message: `${fieldPath}.${requiredKey} is required by spec but missing in response.`,
      });
    }

    return;
  }

  if (expectedTypes.has("array") && Array.isArray(actualValue)) {
    if (typeof resolvedSchema.minItems === "number" && actualValue.length < resolvedSchema.minItems) {
      findings.push({
        kind: "nullability_violation",
        severity: "error",
        fieldPath,
        expectedType: `minItems=${resolvedSchema.minItems}`,
        actualType: `length=${actualValue.length}`,
        message: `${fieldPath} has ${actualValue.length} items but schema requires at least ${resolvedSchema.minItems}.`,
      });
    }

    if (typeof resolvedSchema.maxItems === "number" && actualValue.length > resolvedSchema.maxItems) {
      findings.push({
        kind: "type_mismatch",
        severity: "warning",
        fieldPath,
        expectedType: `maxItems=${resolvedSchema.maxItems}`,
        actualType: `length=${actualValue.length}`,
        message: `${fieldPath} has ${actualValue.length} items but schema maxItems is ${resolvedSchema.maxItems}.`,
      });
    }

    if (!resolvedSchema.items) {
      return;
    }

    actualValue.forEach((item, index) => {
      compareSchema(spec, resolvedSchema.items as OpenApiSchema, item, `${fieldPath}[${index}]`, findings);
    });
  }
};

const calculateEndpointScore = (findings: DriftFindingDraft[]) => {
  const severityWeight: Record<DriftSeverity, number> = {
    info: 5,
    warning: 12,
    error: 25,
    critical: 40,
  };

  const rawScore = findings.reduce((accumulator, finding) => {
    return accumulator + severityWeight[finding.severity];
  }, 0);

  return Math.min(100, rawScore);
};

const calculateOverallScore = (scores: number[]) => {
  if (scores.length === 0) {
    return 0;
  }

  const sum = scores.reduce((accumulator, score) => accumulator + score, 0);
  return Math.round(sum / scores.length);
};

const buildRequestHeaders = (authType: string | null, authToken: string | null) => {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (authType === "bearer" && authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  return headers;
};

const fetchOperationResponse = async (
  method: string,
  url: string,
  authType: string | null,
  authToken: string | null,
): Promise<FetchOperationResult> => {
  const cacheKey = buildCacheKey(method, url, authType, authToken);
  const cached = getCachedEndpointResponse(cacheKey);

  if (cached) {
    return {
      statusCode: cached.statusCode,
      responseBody: cached.responseBody,
      errorMessage: null,
      attemptCount: 0,
      cacheHit: true,
    };
  }

  let latestError: string | null = null;

  for (let attempt = 1; attempt <= MAX_FETCH_ATTEMPTS; attempt += 1) {
    const abortController = new AbortController();
    const timeoutId = setTimeout(() => abortController.abort(), FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        method,
        headers: buildRequestHeaders(authType, authToken),
        signal: abortController.signal,
      });

      clearTimeout(timeoutId);

      const statusCode = response.status;
      const contentType = response.headers.get("content-type") ?? "";

      if (!contentType.includes("application/json")) {
        latestError = `Expected application/json response but received ${contentType || "unknown"}.`;
        if (attempt < MAX_FETCH_ATTEMPTS) {
          await sleep(RETRY_BACKOFF_MS * attempt);
          continue;
        }

        return {
          statusCode,
          responseBody: null,
          errorMessage: latestError,
          attemptCount: attempt,
          cacheHit: false,
        };
      }

      const responseBody = await response.json();
      setCachedEndpointResponse(cacheKey, statusCode, responseBody);

      return {
        statusCode,
        responseBody,
        errorMessage: null,
        attemptCount: attempt,
        cacheHit: false,
      };
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === "AbortError") {
        latestError = `Request timed out after ${FETCH_TIMEOUT_MS}ms.`;
      } else if (error instanceof Error) {
        latestError = error.message;
      } else {
        latestError = "Unknown request error.";
      }

      if (attempt < MAX_FETCH_ATTEMPTS) {
        await sleep(RETRY_BACKOFF_MS * attempt);
      }
    }
  }

  return {
    statusCode: null,
    responseBody: null,
    errorMessage: latestError ?? "Endpoint request failed.",
    attemptCount: MAX_FETCH_ATTEMPTS,
    cacheHit: false,
  };
};

export const createScanRun = async (input: StartScanInput) => {
  const spec = parseSpec(input.spec);
  const baseUrl = normalizeBaseUrl(input.baseUrl);
  const operations = extractScannableOperations(spec);

  if (operations.length === 0) {
    throw new DriftScanServiceError(
      "No scannable operations found. Ensure responses include application/json schema.",
      400,
    );
  }

  const authType = input.auth?.type?.trim().toLowerCase() ?? null;
  const authToken = input.auth?.token?.trim() ?? null;

  if (authType && authType !== "bearer") {
    throw new DriftScanServiceError("Only bearer auth is supported in MVP 1.0.", 400);
  }

  if (authType === "bearer" && !authToken) {
    throw new DriftScanServiceError("auth.token is required when auth.type is bearer.", 400);
  }

  const scanRun = await prisma.scanRun.create({
    data: {
      status: "queued",
      spec: spec as unknown as Prisma.InputJsonValue,
      baseUrl,
      authType,
      authToken,
      totalEndpoints: operations.length,
    },
  });

  return {
    id: scanRun.id,
    status: scanRun.status,
    totalEndpoints: scanRun.totalEndpoints,
    createdAt: scanRun.createdAt,
  };
};

const runOperation = async (
  scan: { baseUrl: string; authType: string | null; authToken: string | null },
  spec: OpenApiSpec,
  operation: ScanOperation,
) => {
  const url = pathToRuntimeUrl(scan.baseUrl, operation.path);
  const fetchResult = await fetchOperationResponse(
    operation.method,
    url,
    scan.authType,
    scan.authToken,
  );

  const findings: DriftFindingDraft[] = [];

  if (fetchResult.errorMessage) {
    findings.push({
      kind: "endpoint_unreachable",
      severity: "error",
      fieldPath: "$",
      expectedType: "application/json response",
      actualType: fetchResult.statusCode ? `status=${fetchResult.statusCode}` : "request_failed",
      message: `${operation.method} ${operation.path} failed after ${fetchResult.attemptCount} attempt(s): ${fetchResult.errorMessage}`,
    });
  } else {
    compareSchema(spec, operation.schema, fetchResult.responseBody, "$", findings);
  }

  const driftScore = calculateEndpointScore(findings);

  return {
    method: operation.method,
    path: operation.path,
    statusCode: fetchResult.statusCode,
    responseBody: fetchResult.responseBody,
    errorMessage: fetchResult.errorMessage,
    attemptCount: fetchResult.attemptCount,
    cacheHit: fetchResult.cacheHit,
    findings,
    driftScore,
  };
};

export const processScanRun = async (scanRunId: string) => {
  const scan = await prisma.scanRun.findUnique({
    where: { id: scanRunId },
    select: {
      id: true,
      spec: true,
      baseUrl: true,
      authType: true,
      authToken: true,
    },
  });

  if (!scan) {
    throw new DriftScanServiceError("Scan not found.", 404);
  }

  await prisma.scanRun.update({
    where: { id: scanRunId },
    data: {
      status: "running",
      startedAt: new Date(),
      errorMessage: null,
      scannedEndpoints: 0,
      failedEndpoints: 0,
    },
  });

  try {
    const spec = parseSpec(scan.spec);
    const operations = extractScannableOperations(spec);

    await prisma.endpointResult.deleteMany({
      where: { scanRunId },
    });

    const endpointScores: number[] = [];
    let scannedCount = 0;
    let failedCount = 0;

    for (const operation of operations) {
      const result = await runOperation(scan, spec, operation);

      if (result.errorMessage) {
        failedCount += 1;
      }

      await prisma.endpointResult.create({
        data: {
          scanRunId,
          method: result.method,
          path: result.path,
          statusCode: result.statusCode,
          responseBody: result.responseBody as Prisma.InputJsonValue,
          errorMessage: result.errorMessage,
          attemptCount: result.attemptCount,
          cacheHit: result.cacheHit,
          driftScore: result.driftScore,
          findingCount: result.findings.length,
          findings: {
            create: result.findings,
          },
        },
      });

      scannedCount += 1;
      endpointScores.push(result.driftScore);

      await prisma.scanRun.update({
        where: { id: scanRunId },
        data: {
          scannedEndpoints: scannedCount,
          failedEndpoints: failedCount,
        },
      });
    }

    await prisma.scanRun.update({
      where: { id: scanRunId },
      data: {
        status: "completed",
        driftScore: calculateOverallScore(endpointScores),
        scannedEndpoints: scannedCount,
        failedEndpoints: failedCount,
        completedAt: new Date(),
      },
    });
  } catch (error) {
    await prisma.scanRun.update({
      where: { id: scanRunId },
      data: {
        status: "failed",
        completedAt: new Date(),
        errorMessage: error instanceof Error ? error.message : "Scan failed.",
      },
    });

    throw error;
  }
};

export const getScanRunStatus = async (scanRunId: string) => {
  const scan = await prisma.scanRun.findUnique({
    where: { id: scanRunId },
    select: {
      id: true,
      status: true,
      baseUrl: true,
      totalEndpoints: true,
      scannedEndpoints: true,
      failedEndpoints: true,
      driftScore: true,
      errorMessage: true,
      createdAt: true,
      startedAt: true,
      completedAt: true,
    },
  });

  if (!scan) {
    throw new DriftScanServiceError("Scan not found.", 404);
  }

  return scan;
};

export const getScanRunReport = async (scanRunId: string) => {
  const scan = await prisma.scanRun.findUnique({
    where: { id: scanRunId },
    select: {
      id: true,
      status: true,
      baseUrl: true,
      totalEndpoints: true,
      scannedEndpoints: true,
      failedEndpoints: true,
      driftScore: true,
      errorMessage: true,
      createdAt: true,
      startedAt: true,
      completedAt: true,
      endpointResults: {
        orderBy: [{ method: "asc" }, { path: "asc" }],
        select: {
          id: true,
          method: true,
          path: true,
          statusCode: true,
          errorMessage: true,
          attemptCount: true,
          cacheHit: true,
          driftScore: true,
          findingCount: true,
          checkedAt: true,
          findings: {
            orderBy: { createdAt: "asc" },
            select: {
              id: true,
              kind: true,
              severity: true,
              fieldPath: true,
              expectedType: true,
              actualType: true,
              message: true,
            },
          },
        },
      },
    },
  });

  if (!scan) {
    throw new DriftScanServiceError("Scan not found.", 404);
  }

  return scan;
};
