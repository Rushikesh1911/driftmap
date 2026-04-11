export type DashboardMetric = {
  label: string;
  value: string;
  delta: string;
  tone: "good" | "warn" | "bad";
};

export type DriftAlert = {
  id: string;
  endpoint: string;
  issue: string;
  severity: "info" | "warn" | "error" | "critical";
  when: string;
};

export type EndpointHealth = {
  endpoint: string;
  score: number;
  findings: number;
  status: "healthy" | "watch" | "critical";
  lastScan: string;
};
