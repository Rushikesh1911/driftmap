#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";

type Severity = "info" | "warning" | "error" | "critical";

type CliOptions = {
  command: string;
  specPath?: string;
  url?: string;
  configPath: string;
  backendUrl: string;
  backendApiKey?: string;
  authToken?: string;
  pollMs: number;
};

type DriftmapConfig = {
  backend?: string;
  apiKey?: string;
  pollMs?: number;
  authToken?: string;
};

type ScanCreateResponse = {
  scanId: string;
  status: string;
  totalEndpoints: number;
  message: string;
};

type ScanStatusResponse = {
  id: string;
  status: "queued" | "running" | "completed" | "failed";
  totalEndpoints: number;
  scannedEndpoints: number;
  failedEndpoints: number;
  driftScore: number | null;
  errorMessage: string | null;
};

type ScanReportResponse = ScanStatusResponse & {
  endpointResults: Array<{
    method: string;
    path: string;
    statusCode: number | null;
    driftScore: number;
    findingCount: number;
    errorMessage: string | null;
    cacheHit: boolean;
    attemptCount: number;
    findings: Array<{
      kind: string;
      severity: Severity;
      fieldPath: string;
      message: string;
      expectedType: string | null;
      actualType: string | null;
    }>;
  }>;
};

const color = {
  reset: "\x1b[0m",
  dim: "\x1b[2m",
  cyan: "\x1b[36m",
  blue: "\x1b[34m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  magenta: "\x1b[35m",
  bold: "\x1b[1m",
};

const sleep = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const paint = (text: string, tone: keyof typeof color) => `${color[tone]}${text}${color.reset}`;

const showUsage = () => {
  console.log(`
${paint("DriftMap CLI", "bold")}

Usage:
  driftmap check --spec openapi.yaml --url https://api.example.com [options]

Options:
  --config <path>         Path to .driftmaprc JSON (default: ./.driftmaprc)
  --spec <path>           Path to OpenAPI file (.json/.yaml/.yml)
  --url <api-url>         Target API base URL for scan
  --backend <url>         DriftMap backend URL (default: http://localhost:4000)
  --api-key <key>         DriftMap backend API key for /cli routes
  --auth-token <token>    Bearer token used for target API calls
  --poll-ms <ms>          Poll interval in milliseconds (default: 2000)
`);
};

const loadDriftmapConfig = async (configPath: string): Promise<DriftmapConfig> => {
  const absolutePath = path.resolve(process.cwd(), configPath);

  try {
    const raw = await readFile(absolutePath, "utf8");
    const parsed = JSON.parse(raw) as unknown;

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error(".driftmaprc must be a JSON object.");
    }

    const config = parsed as DriftmapConfig;

    if (config.backend && typeof config.backend !== "string") {
      throw new Error(".driftmaprc field backend must be a string.");
    }

    if (config.apiKey && typeof config.apiKey !== "string") {
      throw new Error(".driftmaprc field apiKey must be a string.");
    }

    if (config.pollMs !== undefined) {
      if (!Number.isInteger(config.pollMs) || config.pollMs < 500) {
        throw new Error(".driftmaprc field pollMs must be an integer >= 500.");
      }
    }

    if (config.authToken && typeof config.authToken !== "string") {
      throw new Error(".driftmaprc field authToken must be a string.");
    }

    return config;
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: string }).code === "ENOENT"
    ) {
      return {};
    }

    if (error instanceof Error) {
      throw new Error(`Failed to parse config ${configPath}: ${error.message}`);
    }

    throw new Error(`Failed to parse config ${configPath}.`);
  }
};

const resolveApiKeyReference = (apiKey?: string) => {
  if (!apiKey) {
    return undefined;
  }

  if (!apiKey.startsWith("env:")) {
    return apiKey;
  }

  const envName = apiKey.slice(4).trim();

  if (!envName) {
    throw new Error("Invalid apiKey value in config. Use env:VARIABLE_NAME format.");
  }

  const envValue = process.env[envName]?.trim();

  if (!envValue) {
    throw new Error(`Config apiKey references env:${envName} but it is not set.`);
  }

  return envValue;
};

const parseArgs = async (): Promise<CliOptions> => {
  const args = process.argv.slice(2);
  const command = args[0] ?? "";

  const getOption = (name: string) => {
    const index = args.indexOf(name);
    if (index === -1) {
      return undefined;
    }

    return args[index + 1];
  };

  const configPath = getOption("--config") ?? ".driftmaprc";
  const config = await loadDriftmapConfig(configPath);

  const pollMsRaw = getOption("--poll-ms");
  const envPollMsRaw = process.env.DRIFTMAP_POLL_MS;
  const pollMs = Number(
    pollMsRaw ?? envPollMsRaw ?? config.pollMs ?? 2000,
  );

  if (!Number.isInteger(pollMs) || pollMs < 500) {
    throw new Error("--poll-ms must be an integer >= 500.");
  }

  const backendUrl = (
    getOption("--backend") ??
    process.env.DRIFTMAP_BACKEND_URL ??
    config.backend ??
    "http://localhost:4000"
  ).replace(/\/$/, "");

  const backendApiKey =
    getOption("--api-key") ??
    process.env.DRIFTMAP_CLI_API_KEY ??
    resolveApiKeyReference(config.apiKey);

  const authToken =
    getOption("--auth-token") ??
    process.env.DRIFTMAP_TARGET_API_BEARER_TOKEN ??
    config.authToken;

  return {
    command,
    configPath,
    specPath: getOption("--spec"),
    url: getOption("--url"),
    backendUrl,
    backendApiKey,
    authToken,
    pollMs,
  };
};

const parseSpecFile = async (specPath: string): Promise<unknown> => {
  const absolutePath = path.resolve(process.cwd(), specPath);
  const fileContent = await readFile(absolutePath, "utf8");
  const extension = path.extname(specPath).toLowerCase();

  if (extension === ".json") {
    return JSON.parse(fileContent);
  }

  if (extension === ".yml" || extension === ".yaml") {
    return YAML.parse(fileContent);
  }

  try {
    return JSON.parse(fileContent);
  } catch {
    return YAML.parse(fileContent);
  }
};

const severityColor = (severity: Severity) => {
  if (severity === "critical") return "magenta" as const;
  if (severity === "error") return "red" as const;
  if (severity === "warning") return "yellow" as const;
  return "blue" as const;
};

const printSummary = (report: ScanReportResponse) => {
  const severityCounter: Record<Severity, number> = {
    info: 0,
    warning: 0,
    error: 0,
    critical: 0,
  };

  for (const endpoint of report.endpointResults) {
    for (const finding of endpoint.findings) {
      severityCounter[finding.severity] += 1;
    }
  }

  const scoreText = report.driftScore ?? 0;
  const scoreColor = scoreText >= 70 ? "red" : scoreText >= 35 ? "yellow" : "green";

  console.log(`\n${paint("Scan Summary", "bold")}`);
  console.log(`  Scan ID          ${paint(report.id, "cyan")}`);
  console.log(`  Status           ${paint(report.status.toUpperCase(), report.status === "completed" ? "green" : "yellow")}`);
  console.log(`  Endpoints        ${report.scannedEndpoints}/${report.totalEndpoints} (failed: ${report.failedEndpoints})`);
  console.log(`  Drift Score      ${paint(String(scoreText), scoreColor)}`);

  console.log(`\n${paint("Severity Counts", "bold")}`);
  console.log(`  ${paint("INFO", "blue")}      ${severityCounter.info}`);
  console.log(`  ${paint("WARNING", "yellow")}   ${severityCounter.warning}`);
  console.log(`  ${paint("ERROR", "red")}     ${severityCounter.error}`);
  console.log(`  ${paint("CRITICAL", "magenta")}  ${severityCounter.critical}`);
};

const printEndpointResults = (report: ScanReportResponse) => {
  console.log(`\n${paint("Endpoint Findings", "bold")}`);

  for (const endpoint of report.endpointResults) {
    const header = `${endpoint.method} ${endpoint.path}`;
    const statusLabel = endpoint.statusCode ?? "ERR";
    const cacheLabel = endpoint.cacheHit ? paint("CACHE", "cyan") : paint("LIVE", "dim");
    const scoreTone = endpoint.driftScore >= 70 ? "red" : endpoint.driftScore >= 35 ? "yellow" : "green";

    console.log(
      `\n${paint(header, "cyan")}  status:${statusLabel}  score:${paint(String(endpoint.driftScore), scoreTone)}  attempts:${endpoint.attemptCount}  ${cacheLabel}`,
    );

    if (endpoint.errorMessage) {
      console.log(`  ${paint("endpoint error:", "red")} ${endpoint.errorMessage}`);
    }

    if (endpoint.findings.length === 0) {
      console.log(`  ${paint("✓ no drift findings", "green")}`);
      continue;
    }

    for (const finding of endpoint.findings) {
      const label = finding.severity.toUpperCase();
      console.log(
        `  ${paint(`[${label}]`, severityColor(finding.severity))} ${finding.kind} at ${finding.fieldPath} -> ${finding.message}`,
      );
    }
  }
};

const buildBackendHeaders = (backendApiKey?: string) => {
  const headers: Record<string, string> = {
    "content-type": "application/json",
  };

  if (backendApiKey) {
    headers["x-driftmap-api-key"] = backendApiKey;
  }

  return headers;
};

const createScan = async (
  backendUrl: string,
  payload: Record<string, unknown>,
  backendApiKey?: string,
) => {
  const response = await fetch(`${backendUrl}/cli/scans`, {
    method: "POST",
    headers: buildBackendHeaders(backendApiKey),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`create scan failed (${response.status}): ${body}`);
  }

  return (await response.json()) as ScanCreateResponse;
};

const getScanStatus = async (
  backendUrl: string,
  scanId: string,
  backendApiKey?: string,
) => {
  const authorizedResponse = await fetch(`${backendUrl}/cli/scans/${scanId}`, {
    headers: backendApiKey
      ? {
          "x-driftmap-api-key": backendApiKey,
        }
      : undefined,
  });

  if (!authorizedResponse.ok) {
    const body = await authorizedResponse.text();
    throw new Error(`status fetch failed (${authorizedResponse.status}): ${body}`);
  }

  return (await authorizedResponse.json()) as ScanStatusResponse;
};

const getScanReport = async (
  backendUrl: string,
  scanId: string,
  backendApiKey?: string,
) => {
  const response = await fetch(`${backendUrl}/cli/scans/${scanId}/report`, {
    headers: backendApiKey
      ? {
          "x-driftmap-api-key": backendApiKey,
        }
      : undefined,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`report fetch failed (${response.status}): ${body}`);
  }

  return (await response.json()) as ScanReportResponse;
};

const runCheckCommand = async (options: CliOptions) => {
  if (!options.specPath) {
    throw new Error("--spec is required.");
  }

  if (!options.url) {
    throw new Error("--url is required.");
  }

  const spec = await parseSpecFile(options.specPath);

  console.log(`${paint("▶", "cyan")} submitting scan...`);
  const created = await createScan(options.backendUrl, {
    baseUrl: options.url,
    spec,
    auth: options.authToken
      ? {
          type: "bearer",
          token: options.authToken,
        }
      : undefined,
  }, options.backendApiKey);

  console.log(`${paint("✓", "green")} ${created.message} ${paint(created.scanId, "cyan")}`);

  let status: ScanStatusResponse;

  while (true) {
    await sleep(options.pollMs);
    status = await getScanStatus(options.backendUrl, created.scanId, options.backendApiKey);

    const progress = `${status.scannedEndpoints}/${status.totalEndpoints}`;
    process.stdout.write(`\r${paint("…", "dim")} status=${status.status} progress=${progress}   `);

    if (status.status === "completed" || status.status === "failed") {
      break;
    }
  }

  process.stdout.write("\n");

  if (status.status === "failed") {
    throw new Error(status.errorMessage ?? "scan failed.");
  }

  const report = await getScanReport(options.backendUrl, created.scanId, options.backendApiKey);
  printSummary(report);
  printEndpointResults(report);
};

const main = async () => {
  const options = await parseArgs();

  if (!options.command || options.command === "--help" || options.command === "-h") {
    showUsage();
    return;
  }

  if (options.command !== "check") {
    throw new Error(`Unknown command: ${options.command}`);
  }

  await runCheckCommand(options);
};

void main().catch((error) => {
  console.error(`\n${paint("✖", "red")} ${error instanceof Error ? error.message : "Unexpected error"}`);
  process.exit(1);
});
