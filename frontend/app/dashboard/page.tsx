import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardShell from "@/components/dashboard/DashboardShell";
import MetricsGrid from "@/components/dashboard/MetricsGrid";
import AlertsPanel from "@/components/dashboard/AlertsPanel";
import EndpointHealthTable from "@/components/dashboard/EndpointHealthTable";
import type {
  DashboardMetric,
  DriftAlert,
  EndpointHealth,
} from "@/components/dashboard/types";

const metrics: DashboardMetric[] = [
  { label: "Overall Drift", value: "36", delta: "-8 vs last week", tone: "good" },
  { label: "Scans Today", value: "42", delta: "+6 vs yesterday", tone: "good" },
  { label: "Critical Alerts", value: "3", delta: "+1 in last 24h", tone: "bad" },
  { label: "Healthy Endpoints", value: "28", delta: "82% coverage", tone: "warn" },
];

const alerts: DriftAlert[] = [
  {
    id: "a-1",
    endpoint: "GET /api/v1/orders/{id}",
    issue: "Type mismatch: amount is string in live response, expected number in OpenAPI spec.",
    severity: "error",
    when: "8 min ago",
  },
  {
    id: "a-2",
    endpoint: "POST /api/v1/users",
    issue: "Undocumented field internal_ref detected in 73% responses.",
    severity: "warn",
    when: "21 min ago",
  },
  {
    id: "a-3",
    endpoint: "GET /api/v1/invoices/{id}",
    issue: "Nullable violation: customer_id returned null but marked required.",
    severity: "critical",
    when: "34 min ago",
  },
];

const endpointRows: EndpointHealth[] = [
  {
    endpoint: "GET /api/v1/orders/{id}",
    score: 72,
    findings: 4,
    status: "critical",
    lastScan: "2m ago",
  },
  {
    endpoint: "GET /api/v1/users/{id}",
    score: 28,
    findings: 1,
    status: "watch",
    lastScan: "6m ago",
  },
  {
    endpoint: "POST /api/v1/payments",
    score: 11,
    findings: 0,
    status: "healthy",
    lastScan: "11m ago",
  },
  {
    endpoint: "GET /api/v1/invoices/{id}",
    score: 64,
    findings: 3,
    status: "critical",
    lastScan: "15m ago",
  },
  {
    endpoint: "PATCH /api/v1/projects/{id}",
    score: 19,
    findings: 1,
    status: "watch",
    lastScan: "19m ago",
  },
];

export default function DashboardPage() {
  return (
    <DashboardShell>
      <DashboardHeader workspaceName="DriftMap • Production API" />
      <MetricsGrid metrics={metrics} />

      <section className="grid gap-3 mb-3 md:grid-cols-2">
        <EndpointHealthTable rows={endpointRows} />
        <AlertsPanel alerts={alerts} />
      </section>
    </DashboardShell>
  );
}
