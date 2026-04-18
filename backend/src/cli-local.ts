#!/usr/bin/env node
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import YAML from "yaml";
import { scan, autoDiscover, type ScanReport, type DriftFinding } from "./scanner/standaloneScanner.js";

const PACKAGE_NAME = "driftmap";
const CURRENT_VERSION = "1.0.4";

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
  driftmap check -u <url> [options]

OPTIONS:
  -s, --spec <path>        Path to OpenAPI spec file (JSON or YAML)
  -u, --url <url>          Base URL of the API to scan
  --auto-discover          Auto-discover API endpoints (default if no spec)
  -a, --auth-type <type>   Auth type (bearer)
  -t, --auth-token <token> Auth token
  -o, --output <format>    Output format: table or json
  --sync                   Sync results to cloud
  -b, --backend <url>      Backend URL for sync
  -k, --api-key <key>      API key for cloud sync

EXAMPLES:
  # Auto-discover (default - no spec needed)
  driftmap check --url https://api.example.com

  # With OpenAPI spec
  driftmap check -s openapi.yaml -u https://api.example.com

  # With auth
  driftmap check -u https://api.example.com -a bearer -t your-token

  # Sync to cloud
  driftmap check -u https://api.example.com \\
    --sync -b http://localhost:4000 -k your-api-key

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
  if (report.driftScore === 0) {
    console.log(`                     Perfect match with baseline`);
  } else if (report.driftScore < 20) {
    console.log(`                     Minor drift detected`);
  } else if (report.driftScore < 50) {
    console.log(`                     Moderate drift detected`);
  } else {
    console.log(`                     Severe drift detected`);
  }
  console.log(`  Duration           ${(report.durationMs / 1000).toFixed(2)}s`);
  console.log("");

  // Severity counts
  const severityCounts: Record<string, number> = { info: 0, warning: 0, error: 0, critical: 0 };
  report.endpointResults.forEach((result) => {
    result.findings.forEach((finding) => {
      severityCounts[finding.severity]++;
    });
  });

  console.log("  " + "─".repeat(50));
  console.log(`  INFO      ${severityCounts.info.toString().padStart(3)}  ${printSeverity("warning").padStart(8)}  ${severityCounts.warning.toString().padStart(3)}  ERROR     ${severityCounts.error.toString().padStart(3)}  ${printSeverity("critical").padStart(8)}  ${severityCounts.critical.toString().padStart(3)}`);
  console.log("");

  // Endpoint findings
  console.log("\nEndpoint Findings");
  console.log("  " + "─".repeat(50));

  for (const endpoint of report.endpointResults) {
    const statusCode = endpoint.statusCode ?? 0;
    const statusColor = statusCode >= 200 && statusCode < 300 ? severityColors.reset : severityColors.error;
    const statusText = statusCode >= 200 && statusCode < 300 ? "OK" : "ERROR";
    const scoreColor = endpoint.driftScore === 0 ? severityColors.reset : (endpoint.driftScore < 20 ? severityColors.warning : severityColors.error);
    const driftText = endpoint.driftScore === 0 ? "No drift" : `Drift (${endpoint.driftScore})`;

    console.log(
      `${endpoint.method.padEnd(4)} ${endpoint.path.padEnd(12)}  ${statusColor}${statusCode} ${statusText}${severityColors.reset}  ${scoreColor}${driftText}${severityColors.reset}`
    );

    if (endpoint.findings.length === 0) {
      console.log(`  ${severityColors.reset}✓${severityColors.reset} No drift findings`);
    } else {
      for (const finding of endpoint.findings) {
        console.log(`  [${printSeverity(finding.severity)}] ${finding.kind} at ${finding.fieldPath} -> ${finding.message}`);
      }
    }
    console.log("");
  };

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

  // Show helpful default output if no command provided
  if (!args.url) {
    console.log(`
DriftMap CLI - API Drift Detection Tool

USAGE:
  npx driftmap check --url <your-api-url>

EXAMPLES:
  npx driftmap check --url https://api.example.com
  npx driftmap check --url http://localhost:4000

TIP:
  Run 'npx driftmap check --help' for full options
`);
    process.exit(0);
  }

  // Smart default: if no URL provided, try localhost:4000
  const url = args.url || "http://localhost:4000";
  if (!args.url) {
    console.log("No URL provided, using default: http://localhost:4000\n");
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

  // Default to auto-discovery if neither spec nor auto-discover flag provided
  if (!args.spec && !useAutoDiscover) {
    useAutoDiscover = true;
  }

  if (args.sync && (!args.backend || !args.apiKey)) {
    console.error("Error: --sync requires --backend and --api-key");
    console.log("Run 'driftmap check --help' for usage information");
    process.exit(1);
  }

  console.log("▶ Starting scan...");
  console.log(`  URL:   ${url}`);
  if (args.spec && !useAutoDiscover) {
    console.log(`  Spec:  ${args.spec}`);
  }
  console.log(`  Mode:  ${useAutoDiscover ? "Auto-discovery (no OpenAPI spec provided)" : "Spec-based"}`);
  console.log("");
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
        url,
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
      
      // Show confidence warning for low confidence baselines
      if (!isNewBaseline) {
        try {
          const baselineContent = readFileSync(baselinePath, "utf-8");
          const baseline = YAML.parse(baselineContent);
          const confidence = baseline["x-driftmap"]?.confidence;
          const sampleSize = baseline["x-driftmap"]?.sampleSize;
          
          if (confidence === "low" || confidence === "medium") {
            console.log(`  ⚠  Low confidence baseline (only ${sampleSize} samples)`);
          }
        } catch {
          // Ignore if baseline can't be read
        }
      } else {
        // First scan warning
        console.log(`  ⚠  First scan - baseline confidence will be low initially`);
      }
      
      console.log("");
    } else {
      spec = args.spec;
    }

    const report = await scan({
      spec: useAutoDiscover ? spec : undefined,
      specPath: useAutoDiscover ? undefined : args.spec,
      baseUrl: url,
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
      process.exit(0);
    }

    // Exit with error code if drift detected (for CI/CD)
    if (report.driftScore > 0 && !isNewBaseline) {
      console.log("\n⚠  Drift detected - API does not match baseline");
      process.exit(1);
    }

    console.log("\n✓ No breaking changes detected");
    
    // Show confidence warning if applicable
    if (useAutoDiscover && !isNewBaseline) {
      try {
        const baselineContent = readFileSync(baselinePath, "utf-8");
        const baseline = YAML.parse(baselineContent);
        const confidence = baseline["x-driftmap"]?.confidence;
        const sampleSize = baseline["x-driftmap"]?.sampleSize;
        
        if (confidence === "low" || confidence === "medium") {
          console.log(`⚠  Baseline confidence is low (only ${sampleSize} samples)`);
        }
      } catch {
        // Ignore if baseline can't be read
      }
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
