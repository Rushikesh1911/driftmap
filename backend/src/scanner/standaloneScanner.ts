import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import YAML from "yaml";

type ScanAuthConfig = {
  type?: string;
  token?: string;
};

type ScanInput = {
  spec?: unknown;
  specPath?: string;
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
  example?: unknown;
  "x-drift-ignore"?: boolean;
  "x-drift-confidence"?: string;
  "x-drift-stability"?: string;
  "x-drift-variability"?: number;
  "x-drift-variability-label"?: string;
  "x-drift-role"?: string;
};

type OpenApiSpec = {
  openapi?: string;
  swagger?: string;
  info?: {
    title?: string;
    version?: string;
  };
  components?: {
    schemas?: Record<string, OpenApiSchema>;
  };
  paths: Record<string, Record<string, { responses?: Record<string, unknown> }>>;
  "x-driftmap"?: {
    createdAt: string;
    source: string;
    sampleSize: number;
    confidence: string;
    baseUrl: string;
    baselineVersion: number;
  };
};

type DriftFindingKind =
  | "undocumented_field"
  | "type_mismatch"
  | "nullability_violation"
  | "endpoint_unreachable";

type DriftSeverity = "info" | "warning" | "error" | "critical";

export type DriftFinding = {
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

type EndpointResult = {
  method: string;
  path: string;
  statusCode: number | null;
  responseBody: unknown;
  errorMessage: string | null;
  attemptCount: number;
  cacheHit: boolean;
  findings: DriftFinding[];
  driftScore: number;
};

export type ScanReport = {
  totalEndpoints: number;
  scannedEndpoints: number;
  failedEndpoints: number;
  driftScore: number;
  endpointResults: EndpointResult[];
  durationMs: number;
};

const HTTP_METHODS = ["get", "post", "put", "patch", "delete"] as const;
const COMMON_ENDPOINTS = [
  "/",
  "/health",
  "/api",
  "/v1",
  "/v2",
  "/users",
  "/posts",
  "/products",
  "/status",
  "/ping",
];
const FETCH_TIMEOUT_MS = 8000;
const MAX_FETCH_ATTEMPTS = 3;
const RETRY_BACKOFF_MS = 400;
const ENDPOINT_CACHE_TTL_MS = 5 * 60 * 1000;

const piiFieldPattern = /(email|phone|mobile|ssn|pan|aadhaar|passport|token|secret|password|card|cvv|dob|birth|address)/i;
const endpointResponseCache = new Map<string, { expiresAt: number; statusCode: number; responseBody: unknown }>();

export class ScannerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScannerError";
  }
}

const sleep = async (milliseconds: number) => {
  await new Promise((resolve) => setTimeout(resolve, milliseconds));
};

const loadSpec = (input: ScanInput): OpenApiSpec => {
  let spec: unknown;

  if (input.specPath) {
    const resolvedPath = resolve(input.specPath);
    const content = readFileSync(resolvedPath, "utf-8");

    if (input.specPath.endsWith(".yaml") || input.specPath.endsWith(".yml")) {
      spec = YAML.parse(content);
    } else {
      try {
        spec = JSON.parse(content);
      } catch {
        throw new ScannerError("Spec file must be valid JSON or YAML.");
      }
    }
  } else if (input.spec) {
    spec = input.spec;
  } else {
    throw new ScannerError("Either spec or specPath must be provided.");
  }

  return parseSpec(spec);
};

const parseSpec = (input: unknown): OpenApiSpec => {
  if (!input) {
    throw new ScannerError("spec is required.");
  }

  let parsedInput: unknown = input;

  if (typeof input === "string") {
    try {
      parsedInput = JSON.parse(input);
    } catch {
      throw new ScannerError("spec must be a valid JSON object or JSON string.");
    }
  }

  if (!parsedInput || typeof parsedInput !== "object" || Array.isArray(parsedInput)) {
    throw new ScannerError("spec must be an object.");
  }

  const spec = parsedInput as OpenApiSpec;

  if (!spec.openapi && !spec.swagger) {
    throw new ScannerError("spec must include openapi or swagger version metadata.");
  }

  if (!spec.paths || typeof spec.paths !== "object") {
    throw new ScannerError("spec.paths is required.");
  }

  return spec;
};

const normalizeBaseUrl = (baseUrl?: string) => {
  const value = baseUrl?.trim();

  if (!value) {
    throw new ScannerError("baseUrl is required.");
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(value);
  } catch {
    throw new ScannerError("baseUrl must be a valid absolute URL.");
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new ScannerError("baseUrl must use http or https.");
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
): DriftFinding => {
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
  findings: DriftFinding[],
): void => {
  const resolvedSchema = resolveSchema(schema, spec);
  
  // Skip validation if field is marked as x-drift-ignore
  if (resolvedSchema["x-drift-ignore"] === true) {
    return;
  }
  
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
      // Use enum confidence to determine severity
      const confidence = resolvedSchema["x-drift-confidence"] || "high";
      const severity = confidence === "low" ? "warning" : "error";
      
      findings.push({
        kind: "type_mismatch",
        severity,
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

const calculateEndpointScore = (findings: DriftFinding[]) => {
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
): Promise<{ statusCode: number | null; responseBody: unknown; errorMessage: string | null; attemptCount: number; cacheHit: boolean }> => {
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

const runOperation = async (
  baseUrl: string,
  authType: string | null,
  authToken: string | null,
  spec: OpenApiSpec,
  operation: ScanOperation,
): Promise<EndpointResult> => {
  const url = pathToRuntimeUrl(baseUrl, operation.path);
  const fetchResult = await fetchOperationResponse(
    operation.method,
    url,
    authType,
    authToken,
  );

  const findings: DriftFinding[] = [];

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

const inferSchemaFromSamples = (samples: unknown[], fieldPath: string = ""): OpenApiSchema => {
  if (samples.length === 0) {
    return {};
  }

  // If only one sample, fall back to single value inference
  if (samples.length === 1) {
    return inferSchemaFromValue(samples[0], fieldPath);
  }

  const firstSample = samples[0];
  const allNull = samples.every(s => s === null);

  if (allNull) {
    return { type: "null", nullable: true };
  }

  if (firstSample === null) {
    return { type: "null", nullable: true };
  }

  // Handle arrays
  const allArrays = samples.every(s => Array.isArray(s));
  if (allArrays) {
    const allItems = samples.flatMap(s => s as unknown[]);
    if (allItems.length === 0) {
      return { type: "array", items: {} };
    }
    return {
      type: "array",
      items: inferSchemaFromSamples(allItems, fieldPath),
    };
  }

  // Handle objects
  const allObjects = samples.every(s => typeof s === "object" && s !== null && !Array.isArray(s));
  if (allObjects) {
    const properties: Record<string, OpenApiSchema> = {};
    const required: string[] = [];
    const fieldSamples: Record<string, unknown[]> = {};

    // Collect all field names across all samples
    for (const sample of samples) {
      for (const key of Object.keys(sample as Record<string, unknown>)) {
        if (!fieldSamples[key]) {
          fieldSamples[key] = [];
        }
        fieldSamples[key].push((sample as Record<string, unknown>)[key]);
      }
    }

    // Infer schema for each field with probabilistic required detection
    for (const [key, vals] of Object.entries(fieldSamples)) {
      const fieldRequiredCount = vals.filter(v => v !== undefined).length;
      const fieldRequiredRatio = fieldRequiredCount / vals.length;
      
      // Field is required if present in 80%+ of samples
      if (fieldRequiredRatio >= 0.8) {
        required.push(key);
      }
      
      properties[key] = inferSchemaFromSamples(vals, `${fieldPath}.${key}`);
    }

    return { type: "object", properties, required, additionalProperties: false };
  }

  // Handle primitives with enum inference
  const allStrings = samples.every(s => typeof s === "string");
  if (allStrings) {
    const uniqueValues = [...new Set(samples as string[])];
    const firstValue = uniqueValues[0];
    let format: string | undefined;
    let ignore = false;
    
    // Detect format from first value
    if (/^\d{4}-\d{2}-\d{2}T/.test(firstValue)) {
      format = "date-time";
      ignore = true;
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(firstValue)) {
      format = "date";
      ignore = true;
    } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(firstValue)) {
      format = "email";
    } else if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(firstValue)) {
      format = "uuid";
      ignore = true;
    }

    // Generate schema with conditional enum (skip for dynamic fields)
    const schema: OpenApiSchema & { "x-drift-confidence"?: string; "x-drift-stability"?: string; "x-drift-variability"?: number } = {
      type: "string",
      example: firstValue,
    };
    
    if (format) schema.format = format;
    
    // Calculate variability
    const variability = uniqueValues.length / samples.length;
    
    // Stability detection: is this field behaviorally stable?
    let stabilityLabel: string;
    if (ignore) {
      stabilityLabel = "dynamic";
    } else if (uniqueValues.length === 1) {
      stabilityLabel = "stable";
    } else if (uniqueValues.length <= 5 && variability <= 0.5) {
      stabilityLabel = "enum_candidate";
    } else if (uniqueValues.length <= 10 && samples.length >= 5) {
      stabilityLabel = "enum_candidate";
    } else {
      stabilityLabel = "unstable";
    }
    
    // Calculate variability label
    let variabilityLabel: string;
    if (variability <= 0.33) {
      variabilityLabel = "low";
    } else if (variability <= 0.66) {
      variabilityLabel = "medium";
    } else {
      variabilityLabel = "high";
    }
    
    // Add stability metadata
    if (ignore) {
      schema["x-drift-ignore"] = true;
      schema["x-drift-stability"] = stabilityLabel;
    } else {
      schema["x-drift-stability"] = stabilityLabel;
      schema["x-drift-variability"] = variability;
      schema["x-drift-variability-label"] = variabilityLabel;
    }
    
    // Add role detection for special fields
    if (fieldPath === "version" || fieldPath.endsWith(".version")) {
      schema["x-drift-role"] = "version";
    }
    
    // Only add enum if field is stable/enum_candidate and has sufficient samples
    if ((stabilityLabel === "stable" || stabilityLabel === "enum_candidate") && samples.length >= 3) {
      schema.enum = uniqueValues;
      
      // Add confidence based on sample size and unique value count
      let enumConfidence: string;
      if (uniqueValues.length === 1) {
        enumConfidence = "low"; // Single value - low confidence
      } else if (uniqueValues.length <= 5) {
        enumConfidence = "high";
      } else if (uniqueValues.length <= 10) {
        enumConfidence = "medium";
      } else {
        enumConfidence = "low";
      }
      
      schema["x-drift-confidence"] = enumConfidence;
    }
    
    return schema;
  }

  const allNumbers = samples.every(s => typeof s === "number");
  if (allNumbers) {
    const allIntegers = samples.every(s => Number.isInteger(s));
    return allIntegers ? { type: "integer", example: firstSample as number } : { type: "number", example: firstSample as number };
  }

  const allBooleans = samples.every(s => typeof s === "boolean");
  if (allBooleans) {
    return { type: "boolean", example: firstSample as boolean };
  }

  return inferSchemaFromValue(firstSample, fieldPath);
};

const inferSchemaFromValue = (value: unknown, fieldPath: string = ""): OpenApiSchema => {
  if (value === null) {
    return { type: "null", nullable: true };
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return { type: "array", items: {} };
    }
    return {
      type: "array",
      items: inferSchemaFromValue(value[0], fieldPath),
    };
  }

  if (typeof value === "object" && value !== null) {
    const properties: Record<string, OpenApiSchema> = {};
    const required: string[] = [];
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      properties[key] = inferSchemaFromValue(val, `${fieldPath}.${key}`);
      required.push(key);
    }
    return { type: "object", properties, required, additionalProperties: false };
  }

  if (typeof value === "string") {
    // Try to detect specific formats
    if (/^\d{4}-\d{2}-\d{2}T/.test(value)) {
      return { type: "string", format: "date-time", example: value, "x-drift-ignore": true };
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return { type: "string", format: "date", example: value, "x-drift-ignore": true };
    }
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return { type: "string", format: "email", example: value };
    }
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) {
      return { type: "string", format: "uuid", example: value, "x-drift-ignore": true };
    }
    return { type: "string", example: value };
  }

  if (typeof value === "number") {
    return Number.isInteger(value) ? { type: "integer", example: value } : { type: "number", example: value };
  }

  if (typeof value === "boolean") {
    return { type: "boolean", example: value };
  }

  return {};
};

const discoverEndpoints = async (
  baseUrl: string,
  authType: string | null,
  authToken: string | null,
): Promise<{ path: string; method: string; schema: OpenApiSchema; sampleSize: number }[]> => {
  const discovered: { path: string; method: string; schema: OpenApiSchema; sampleSize: number }[] = [];
  const SAMPLE_COUNT = 3; // Collect 3 samples per endpoint for statistical reliability

  for (const path of COMMON_ENDPOINTS) {
    for (const method of ["get"] as const) {
      const samples: unknown[] = [];
      
      for (let i = 0; i < SAMPLE_COUNT; i++) {
        try {
          const url = `${baseUrl}${path}`;
          const result = await fetchOperationResponse(method, url, authType, authToken);

          if (result.statusCode === 200 && result.responseBody) {
            samples.push(result.responseBody);
          }
        } catch {
          // Endpoint doesn't exist or errors - skip
        }
      }

      if (samples.length > 0) {
        discovered.push({
          path,
          method: method.toUpperCase(),
          schema: inferSchemaFromSamples(samples),
          sampleSize: samples.length,
        });
      }
    }
  }

  return discovered;
};

const generateOpenApiSpec = (
  baseUrl: string,
  discoveredEndpoints: { path: string; method: string; schema: OpenApiSchema; sampleSize: number }[],
): OpenApiSpec => {
  const paths: Record<string, Record<string, { responses: Record<string, unknown> }>> = {};
  let totalSampleSize = 0;

  for (const endpoint of discoveredEndpoints) {
    totalSampleSize += endpoint.sampleSize;
    
    if (!paths[endpoint.path]) {
      paths[endpoint.path] = {};
    }

    paths[endpoint.path][endpoint.method.toLowerCase()] = {
      responses: {
        "200": {
          description: "Success",
          content: {
            "application/json": {
              schema: endpoint.schema,
            },
          },
        },
        "400": {
          description: "Bad Request",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  error: { type: "string", example: "Bad request" },
                },
                required: ["error"],
                additionalProperties: false,
              },
            },
          },
        },
        "401": {
          description: "Unauthorized",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  error: { type: "string", example: "Unauthorized" },
                },
                required: ["error"],
                additionalProperties: false,
              },
            },
          },
        },
        "500": {
          description: "Internal Server Error",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  error: { type: "string", example: "Internal server error" },
                },
                required: ["error"],
                additionalProperties: false,
              },
            },
          },
        },
      },
    };
  }

  // Dynamic confidence scoring: 1-3 low, 4-10 medium, 10+ high
  let confidence: string;
  if (totalSampleSize <= 3) {
    confidence = "low";
  } else if (totalSampleSize <= 10) {
    confidence = "medium";
  } else {
    confidence = "high";
  }

  return {
    openapi: "3.0.0",
    info: {
      title: "Auto-Discovered API",
      version: "1.0.0",
    },
    paths,
    "x-driftmap": {
      createdAt: new Date().toISOString(),
      source: "auto-discovery",
      sampleSize: totalSampleSize,
      confidence,
      baseUrl,
      baselineVersion: 1,
    },
  };
};

const getBaselinePath = (baseUrl: string): string => {
  const hash = createHash("sha256").update(baseUrl).digest("hex").slice(0, 16);
  return resolve(process.cwd(), ".driftmap", `baseline-${hash}.yaml`);
};

const saveBaseline = (spec: OpenApiSpec, baseUrl: string) => {
  const baselinePath = getBaselinePath(baseUrl);
  const baselineDir = dirname(baselinePath);

  if (!existsSync(baselineDir)) {
    mkdirSync(baselineDir, { recursive: true });
  }

  writeFileSync(baselinePath, YAML.stringify(spec));
  return baselinePath;
};

const loadBaseline = (baseUrl: string): OpenApiSpec | null => {
  const baselinePath = getBaselinePath(baseUrl);

  if (!existsSync(baselinePath)) {
    return null;
  }

  const content = readFileSync(baselinePath, "utf-8");
  return YAML.parse(content) as OpenApiSpec;
};

export const autoDiscover = async (
  baseUrl: string,
  authType: string | null,
  authToken: string | null,
): Promise<{ spec: OpenApiSpec; isNew: boolean; baselinePath: string }> => {
  const normalizedUrl = normalizeBaseUrl(baseUrl);

  // Check if baseline exists
  const existingBaseline = loadBaseline(normalizedUrl);
  if (existingBaseline) {
    return { spec: existingBaseline, isNew: false, baselinePath: getBaselinePath(normalizedUrl) };
  }

  // Discover endpoints
  const discoveredEndpoints = await discoverEndpoints(normalizedUrl, authType, authToken);

  if (discoveredEndpoints.length === 0) {
    throw new ScannerError(
      "No endpoints discovered. The API might not be accessible or might not return JSON responses.",
    );
  }

  // Generate spec
  const spec = generateOpenApiSpec(normalizedUrl, discoveredEndpoints);

  // Save baseline
  const baselinePath = saveBaseline(spec, normalizedUrl);

  return { spec, isNew: true, baselinePath };
};

export const scan = async (input: ScanInput): Promise<ScanReport> => {
  const startTime = Date.now();

  const spec = loadSpec(input);
  const baseUrl = normalizeBaseUrl(input.baseUrl);
  const operations = extractScannableOperations(spec);

  if (operations.length === 0) {
    throw new ScannerError(
      "No scannable operations found. Ensure responses include application/json schema.",
    );
  }

  const authType = input.auth?.type?.trim().toLowerCase() ?? null;
  const authToken = input.auth?.token?.trim() ?? null;

  if (authType && authType !== "bearer") {
    throw new ScannerError("Only bearer auth is supported in MVP 1.0.");
  }

  if (authType === "bearer" && !authToken) {
    throw new ScannerError("auth.token is required when auth.type is bearer.");
  }

  const endpointResults: EndpointResult[] = [];
  const endpointScores: number[] = [];
  let failedCount = 0;

  for (const operation of operations) {
    const result = await runOperation(baseUrl, authType, authToken, spec, operation);

    if (result.errorMessage) {
      failedCount += 1;
    }

    endpointResults.push(result);
    endpointScores.push(result.driftScore);
  }

  const durationMs = Date.now() - startTime;

  return {
    totalEndpoints: operations.length,
    scannedEndpoints: operations.length,
    failedEndpoints: failedCount,
    driftScore: calculateOverallScore(endpointScores),
    endpointResults,
    durationMs,
  };
};
