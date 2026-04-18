#!/usr/bin/env node
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import YAML from "yaml";
import { scan, autoDiscover, type ScanReport, type DriftFinding } from "./scanner/standaloneScanner.js";

const PACKAGE_NAME = "driftmap";
const CURRENT_VERSION = "1.0.0";

const checkForUpdates = async () => {
  try {
    const response = await fetch(`https://registry.npmjs.org/${PACKAGE_NAME}/latest`);
    const data = await response.json();
    const latestVersion = data.version;

    if (latestVersion !== CURRENT_VERSION) {
      console.log(`\n${"─".repeat(50)}`);
      console.log(`📦 Update available: ${CURRENT_VERSION} → ${latestVersion}`);
      console.log(`   Run: npm install -g ${PACKAGE_NAME}@latest`);
      console.log(`${"─".repeat(50)}\n`);
    }
  } catch {
    // Silently fail - network issues shouldn't block CLI
  }
};

interface CliArgs {
  spec?: string;
  url?: string;
  authType?: string;
  authToken?: string;
  output?: string;
  sync?: boolean;
  backend?: string;
  apiKey?: string;
  autoDiscover?: boolean;
}

const parseArgs = (): CliArgs => {
  const args = process.argv.slice(2);
  const result: CliArgs = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === "--spec" || arg === "-s") {
      if (i + 1 < args.length && !args[i + 1].startsWith("-")) {
        result.spec = args[++i];
      }
    } else if (arg === "--url" || arg === "-u") {
      if (i + 1 < args.length && !args[i + 1].startsWith("-")) {
        result.url = args[++i];
      }
    } else if (arg === "--auth-type") {
      if (i + 1 < args.length && !args[i + 1].startsWith("-")) {
        result.authType = args[++i];
      }
    } else if (arg === "--auth-token") {
      if (i + 1 < args.length && !args[i + 1].startsWith("-")) {
        result.authToken = args[++i];
      }
    } else if (arg === "--output" || arg === "-o") {
      if (i + 1 < args.length && !args[i + 1].startsWith("-")) {
        result.output = args[++i];
      }
    } else if (arg === "--sync") {
      result.sync = true;
    } else if (arg === "--backend") {
      if (i + 1 < args.length && !args[i + 1].startsWith("-")) {
        result.backend = args[++i];
      }
    } else if (arg === "--api-key") {
      if (i + 1 < args.length && !args[i + 1].startsWith("-")) {
        result.apiKey = args[++i];
      }
    } else if (arg === "--auto-discover") {
      result.autoDiscover = true;
    } else if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    } else if (arg === "check") {
      // Main command, do nothing
    } else if (arg.startsWith("--")) {
      console.error(`Unknown option: ${arg}`);
      process.exit(1);
    }
  }

  return result;
};

const printHelp = () => {
  console.log(`
DriftMap CLI - API Drift Detection Tool

USAGE:
  driftmap check [OPTIONS]

OPTIONS:
  -s, --spec <path>        Path to OpenAPI spec file (JSON or YAML)
  -u, --url <url>          Base URL of the API to scan
  --auto-discover          Auto-discover API endpoints (no spec required)
  --auth-type <type>       Authentication type (only 'bearer' supported)
  --auth-token <token>     Authentication token
  -o, --output <format>    Output format: 'table' (default), 'json'
  --sync                   Upload results to DriftMap cloud (requires --backend and --api-key)
  --backend <url>          Backend API URL (default: https://api.driftmap.com)
  --api-key <key>          DriftMap API key for cloud sync
  -h, --help               Show this help message

EXAMPLES:
  # Auto-discover mode (no spec required)
  driftmap check --url https://api.example.com --auto-discover

  # Local scan with spec
  driftmap check --spec openapi.yaml --url https://api.example.com

  # Scan with authentication
  driftmap check --spec openapi.yaml --url https://api.example.com \\
    --auth-type bearer --auth-token your-token-here

  # Scan and sync to cloud
  driftmap check --spec openapi.yaml --url https://api.example.com \\
    --sync --backend http://localhost:4000 --api-key your-api-key

  # Output as JSON
  driftmap check --spec openapi.yaml --url https://api.example.com --output json

For more information, visit https://driftmap.com
`);
};

const severityColors = {
  info: "\x1b[36m", // cyan
  warning: "\x1b[33m", // yellow
  error: "\x1b[31m", // red
  critical: "\x1b[35m", // magenta
  reset: "\x1b[0m",
};

const printSeverity = (severity: string) => {
  const color = severityColors[severity as keyof typeof severityColors] || severityColors.reset;
  return `${color}${severity.toUpperCase()}${severityColors.reset}`;
};

const printTable = (report: ScanReport) => {
  console.log("\nScan Summary");
  console.log("  " + "─".repeat(50));
  console.log(`  Total Endpoints    ${report.totalEndpoints}`);
  console.log(`  Scanned Endpoints  ${report.scannedEndpoints}`);
  console.log(`  Failed Endpoints   ${report.failedEndpoints}`);
  console.log(`  Drift Score        ${report.driftScore}/100`);
  console.log(`  Duration           ${(report.durationMs / 1000).toFixed(2)}s`);
  console.log("");

  // Severity counts
  const severityCounts: Record<string, number> = { info: 0, warning: 0, error: 0, critical: 0 };
  report.endpointResults.forEach((result) => {
    result.findings.forEach((finding) => {
      severityCounts[finding.severity]++;
    });
  });

  console.log("Severity Counts");
  console.log("  " + "─".repeat(50));
  console.log(`  INFO      ${severityCounts.info.toString().padStart(3)}  ${printSeverity("warning").padStart(8)}  ${severityCounts.warning.toString().padStart(3)}  ERROR     ${severityCounts.error.toString().padStart(3)}  ${printSeverity("critical").padStart(8)}  ${severityCounts.critical.toString().padStart(3)}`);
  console.log("");

  // Endpoint findings
  console.log("Endpoint Findings");
  console.log("  " + "─".repeat(50));

  report.endpointResults.forEach((result) => {
    const status = result.errorMessage ? "FAILED" : "LIVE";
    const statusColor = result.errorMessage ? "\x1b[31m" : "\x1b[32m";
    console.log(`\n${result.method} ${result.path}  status:${result.statusCode || "N/A"}  score:${result.driftScore}  attempts:${result.attemptCount}  ${statusColor}${status}\x1b[0m`);

    if (result.findings.length === 0) {
      console.log(`  ✓ no drift findings`);
    } else {
      result.findings.forEach((finding) => {
        console.log(`  [${printSeverity(finding.severity)}] ${finding.kind} at ${finding.fieldPath} -> ${finding.message}`);
      });
    }
  });

  console.log("");
};

const printJson = (report: ScanReport) => {
  console.log(JSON.stringify(report, null, 2));
};

const syncToCloud = async (report: ScanReport, backendUrl: string, apiKey: string) => {
  console.log(`\nSyncing results to ${backendUrl}...`);

  try {
    const response = await fetch(`${backendUrl}/cli/scans`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-driftmap-api-key": apiKey,
      },
      body: JSON.stringify({
        spec: report.endpointResults[0]?.responseBody, // This would need the actual spec
        baseUrl: "extracted-from-scan", // This would need to be passed in
        auth: { type: "bearer", token: "extracted" },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Sync failed: ${error}`);
    }

    const data = await response.json();
    console.log(`✓ Sync successful. Scan ID: ${data.id}`);
    return data.id;
  } catch (error) {
    console.error(`✗ Sync failed: ${error instanceof Error ? error.message : error}`);
    throw error;
  }
};

const main = async () => {
  const args = parseArgs();

  if (!args.url) {
    console.error("Error: --url is required");
    console.log("Run 'driftmap check --help' for usage information");
    process.exit(1);
  }

  // Check if spec file exists, if not, auto-fallback to auto-discovery
  let useAutoDiscover = args.autoDiscover;
  if (args.spec && !args.autoDiscover) {
    const specPath = resolve(args.spec);
    if (!existsSync(specPath)) {
      console.log(`⚠  Spec file not found: ${args.spec}`);
      console.log("▶ Falling back to auto-discovery mode...\n");
      useAutoDiscover = true;
    }
  }

  if (!args.spec && !useAutoDiscover) {
    console.error("Error: --spec or --auto-discover is required");
    console.log("Run 'driftmap check --help' for usage information");
    process.exit(1);
  }

  if (args.sync && (!args.backend || !args.apiKey)) {
    console.error("Error: --sync requires --backend and --api-key");
    console.log("Run 'driftmap check --help' for usage information");
    process.exit(1);
  }

  console.log("▶ Starting scan...");
  console.log(`  URL:   ${args.url}`);
  if (args.spec && !useAutoDiscover) {
    console.log(`  Spec:  ${args.spec}`);
  }
  if (useAutoDiscover) {
    console.log(`  Mode:  Auto-discovery`);
  }
  if (args.authType) {
    console.log(`  Auth:  ${args.authType}`);
  }
  console.log("");

  // Check for updates in background (non-blocking)
  checkForUpdates();

  try {
    let spec: unknown;
    let isNewBaseline = false;
    let baselinePath = "";

    if (useAutoDiscover) {
      console.log("▶ Auto-discovering API endpoints...");
      const discoveryResult = await autoDiscover(
        args.url,
        args.authType || null,
        args.authToken || null,
      );

      if (discoveryResult.isNew) {
        console.log(`✓ Created baseline spec at ${discoveryResult.baselinePath}`);
        console.log("  Future scans will use this baseline for drift detection");
      } else {
        console.log(`✓ Using existing baseline at ${discoveryResult.baselinePath}`);
      }

      spec = discoveryResult.spec;
      isNewBaseline = discoveryResult.isNew;
      baselinePath = discoveryResult.baselinePath;
      console.log("");
    } else {
      spec = args.spec;
    }

    const report = await scan({
      spec: useAutoDiscover ? spec : undefined,
      specPath: useAutoDiscover ? undefined : args.spec,
      baseUrl: args.url,
      auth: args.authType && args.authToken ? { type: args.authType, token: args.authToken } : undefined,
    });

    // Output report
    const outputFormat = args.output || "table";
    if (outputFormat === "json") {
      printJson(report);
    } else {
      printTable(report);
    }

    if (useAutoDiscover && isNewBaseline) {
      console.log("\nℹ  This was the first scan - no drift detected yet.");
      console.log("  Run again later to detect drift against this baseline.");
    }

    // Sync to cloud if requested
    if (args.sync && args.backend && args.apiKey) {
      try {
        await syncToCloud(report, args.backend, args.apiKey);
      } catch (error) {
        console.error("\n⚠ Cloud sync failed, but local scan completed successfully");
        process.exit(1);
      }
    }

    // Exit with error code if drift score is high (skip for new baselines)
    if (report.driftScore >= 50 && !isNewBaseline) {
      process.exit(1);
    }

    process.exit(0);
  } catch (error) {
    console.error(`\n✗ Error: ${error instanceof Error ? error.message : error}`);
    process.exit(1);
  }
};

main();
