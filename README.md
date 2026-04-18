# 🗺️ DriftMap

> **Your API says one thing. Your docs say another.**
> DriftMap finds the gap — automatically.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Show HN](https://img.shields.io/badge/Show%20HN-DriftMap-FF6600)](https://news.ycombinator.com)
[![Moat Score](https://img.shields.io/badge/Moat%20Score-94%2F100-brightgreen)]()
[![Pricing](https://img.shields.io/badge/Pricing-%2449–%24149%2Fmo-blueviolet)]()

---

## 📖 Table of Contents

- [The Problem](#-the-problem--api-drift)
- [What DriftMap Does](#-what-driftmap-does)
- [Key Features](#-key-features)
- [Drift Report Example](#-drift-report-example)
- [How It Works](#️-how-it-works)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [GitHub Actions Integration](#-github-actions-integration)
- [Pricing](#-pricing)
- [Roadmap](#️-roadmap)
- [Security](#-security)
- [Contributing](#-contributing)

---

## 🔥 The Problem — API Drift

Every API-first company ships documentation that **lies**.

Not maliciously — developers add fields in production, types change silently, nullable fields get marked as required in the spec. Nobody catches it until a customer's integration breaks at 2am and they're filing a support ticket, furious.

This is called **API Drift**: the gap between what your OpenAPI spec *says* your API returns and what it *actually* returns in the real world.

### The 4 Types of Drift DriftMap Catches

| Drift Type | What Actually Happens |
|---|---|
| **Undocumented fields** | The live API returns `user.internal_id` in every response. It's nowhere in the spec. Consumers start using it. You remove it in v2. Chaos. |
| **Type mismatches** | Spec says `price: number`. Live API returns `price: "19.99"` (a string). Every consumer's type checker silently breaks. |
| **Nullable violations** | Spec marks `address.city` as required. Live responses return `null` for international users. SDK crashes in production. |
| **Deprecated fields still alive** | You marked `legacy_token` as deprecated 6 months ago. It still appears in 100% of responses. Consumers depend on it. |

### Why This Is a Massive Problem

- 🐛 Developers waste hours debugging integration failures caused by undocumented behaviour
- 🤖 SDKs auto-generated from OpenAPI specs **silently break** when the spec drifts from reality
- 📉 Customer trust erodes — developers stop trusting your docs and start hitting prod to figure out what it *actually* does
- ⚠️ In fintech / healthtech, API drift becomes a **compliance and data handling risk**
- 🔒 You can't safely deprecate fields because you don't know who's using the undocumented ones

> **The core insight**: Everyone knows their docs drift. Nobody has a tool that continuously monitors for it and tells them *before* customers feel it. That's DriftMap.

---

## 🚀 What DriftMap Does

DriftMap is a SaaS tool that **continuously compares your live API responses against your OpenAPI specification**, detects every category of drift, scores it by severity, and alerts your team before customers feel the pain.

```
Your OpenAPI Spec ──────┐
                        ├──▶ DriftMap Engine ──▶ Drift Report + Alerts
Your Staging API ───────┘
```

It connects to your staging environment (never production by default), fires real HTTP requests against your endpoints, deeply compares each response field-by-field against your spec, and generates a **drift report with a score from 0 (perfect) to 100 (extremely drifted)**.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| **Spec Ingestion** | Upload your OpenAPI spec (YAML or JSON) or connect your GitHub repo. Handles all `$ref` resolution automatically. |
| **HTTP Crawler** | Fires real requests against your staging API using your auth credentials. Captures every response field, type, and value. |
| **Deep Diff Engine** | Compares response vs. spec: field presence, type coercion (`number` vs `"1.0"`), nullability, enum values, deprecated field detection. |
| **Drift Scoring + Alerts** | Each endpoint gets a drift score 0–100. Slack alerts with the actual diff inline. Email digest. GitHub PR comment on deploys. |
| **Historical Trend Graph** | Drift score over time per endpoint. Shows whether you're improving or getting worse — the reason teams never cancel. |
| **Postman Support** | Import Postman collections for teams without an OpenAPI spec. Doubles the addressable market. |

---

## 📊 Drift Report Example

For a `GET /api/v1/orders/{id}` endpoint:

```
┌─────────────────────────────────────────────────────────────────────┐
│  GET /api/v1/orders/{id}          Drift Score: 72 / 100  🔴 HIGH   │
├──────────────────────────────┬──────────────────────────────────────┤
│  OpenAPI Spec Says           │  Live API Actually Returns           │
├──────────────────────────────┼──────────────────────────────────────┤
│  id: string                  │  id: string                  ✅ OK   │
│  status: string              │  status: string              ✅ OK   │
│  amount: number              │  amount: "19.99"         ❌ TYPE MISMATCH │
│  (not in spec)               │  internal_ref: string  ❌ UNDOCUMENTED  │
│  user_id: string (required)  │  user_id: null      ❌ NULLABLE VIOLATION │
│  (not in spec)               │  _debug: object        ❌ UNDOCUMENTED  │
└──────────────────────────────┴──────────────────────────────────────┘
```

### Severity Levels

| Level | Icon | Examples |
|---|---|---|
| **Info** | 🔵 | Undocumented optional field |
| **Warning** | 🟡 | Nullable violation |
| **Error** | 🔴 | Type mismatch |
| **Critical** | 🚨 | Undocumented field containing PII |

---

## ⚙️ How It Works

```
Step 1: Ingest Spec
  └─ Upload YAML/JSON or connect GitHub repo
     Parsed into normalized internal schema map

Step 2: Schema Extraction
  └─ Every field: name, type, required/nullable, enums, deprecated markers

Step 3: Crawler Fires Requests
  └─ Real HTTP requests to your staging environment
     Bearer token / API key stored with AES-256-GCM encryption

Step 4: Response Capture
  └─ Full response captured — all fields, including nested objects/arrays

Step 5: Deep Diff
  └─ Presence check → Type check → Nullability → Enum validation → Deprecated detection

Step 6: Severity Scoring
  └─ Info / Warning / Error / Critical per finding

Step 7: Report Generation
  └─ Dashboard: per-endpoint score, trend graph, side-by-side spec vs reality

Step 8: Alerts
  └─ Slack (diff inline) + GitHub PR comment + Email digest
```

### The False-Positive Problem — Solved

Dynamic fields like timestamps (`2026-03-29T10:00:00Z`), UUIDs, and paginated cursors will always differ from spec examples. DriftMap's **ignore-pattern system** handles this:

- **Pattern-based ignores** — UUID, ISO 8601, JWT, and cursor patterns are auto-detected and excluded from value-level comparison
- **User-defined ignore list** — Mark specific fields as intentionally dynamic from the dashboard
- **Schema-level comparison** — Primary comparison is field *presence* and *type*, not value equality

---

## 🛠 Tech Stack

| Layer | Technology | Reason |
|---|---|---|
| Frontend | Next.js 14 (App Router) | Full-stack React, file-based routing |
| Styling | Tailwind CSS | Rapid utility-first UI development |
| Backend API | Node.js + Express | Fast, familiar, great ecosystem |
| Job Queue | BullMQ | Scheduled crawl jobs with Redis backing |
| Database | PostgreSQL | Specs, drift reports, user accounts, history |
| Cache / Queue Broker | Redis | BullMQ backend, rate limiting, session cache |
| OpenAPI Parsing | `swagger-parser` | Handles YAML/JSON, resolves `$ref` |
| HTTP Crawling | `axios` | Reliable, handles all auth schemes |
| Schema Diffing | Custom | No existing library handles nuanced drift cases |
| Credential Vault | AES-256-GCM in Postgres | Envelope encryption with env-var master key |
| Auth | NextAuth.js (GitHub OAuth) | Target audience all have GitHub accounts |
| Email | Resend | Generous free tier, excellent DX |
| Billing | Stripe Checkout + Portal | Do not build billing yourself |
| Frontend Hosting | Vercel | Free tier handles MVP traffic |
| Backend Hosting | Railway / Render | Postgres + Redis included, ~$7/month |

---

## 🏁 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Redis 7+

### Installation

```bash
# Clone the repository
git clone https://github.com/rushikesh/driftmap.git
cd driftmap

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database, Redis, and API credentials

# Run database migrations
cd backend && npm run prisma:migrate

# Start the development server
npm run dev
```

### Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/driftmap

# Redis
REDIS_URL=redis://localhost:6379

# Auth (NextAuth)
NEXTAUTH_SECRET=your-secret
GITHUB_CLIENT_ID=your-github-oauth-app-id
GITHUB_CLIENT_SECRET=your-github-oauth-app-secret

# Encryption (for stored API keys)
ENCRYPTION_MASTER_KEY=your-32-byte-hex-key

# Stripe
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Slack (optional)
SLACK_BOT_TOKEN=xoxb-...

# Email (Resend)
RESEND_API_KEY=re_...
```

### CLI Usage

#### Local Development Commands

```bash
# Build CLI for local testing
npm run build:cli
```
**Output:** Compiles TypeScript to JavaScript in `dist/` directory

```bash
# Run CLI locally with tsx (development mode)
npm run cli:local -- check --url http://localhost:5000
```
**Output:**
```
▶ Starting scan...
  URL:   http://localhost:5000
  Mode:  Auto-discovery (no OpenAPI spec provided)

▶ Auto-discovering API endpoints...
✓ Created baseline spec at /home/user/.driftmap/baseline-xxx.yaml
  ⚠  First scan - baseline confidence will be low initially

Scan Summary
  ──────────────────────────────────────────────────
  Total Endpoints    1
  Scanned Endpoints  1
  Failed Endpoints   0
  Drift Score        0/100
                     Perfect match with baseline
```

#### Published npm Package Commands

```bash
# Install globally
npm install -g driftmap
```

```bash
# Basic scan with auto-discovery (default)
driftmap check --url http://localhost:5000
```
**Output:** Same as local mode above

```bash
# Scan with existing OpenAPI spec
driftmap check --spec openapi.yaml --url http://localhost:5000
```
**Output:** Uses provided spec instead of auto-discovery

```bash
# Scan with authentication
driftmap check --url http://localhost:5000 --auth-type bearer --auth-token <token>
```
**Output:** Adds Bearer token to requests

```bash
# Scan with custom output format
driftmap check --url http://localhost:5000 --output json
```
**Output:** JSON format instead of table

```bash
# Sync to cloud (requires backend credentials)
driftmap check --url http://localhost:5000 --sync --backend https://api.driftmap.com --api-key <key>
```
**Output:** Uploads scan results to cloud

```bash
# Show help
driftmap check --help
```
**Output:** Displays all available options

#### Available Options

- `--spec, -s`: Path to OpenAPI spec file
- `--url, -u`: API base URL (default: http://localhost:4000)
- `--auth-type`: Authentication type (bearer)
- `--auth-token`: Authentication token
- `--output`: Output format (table/json)
- `--sync`: Sync results to cloud
- `--backend`: Backend API URL for sync
- `--api-key`: API key for cloud sync
- `--help`: Show help message

#### Exit Codes

- `0`: No breaking changes detected
- `1`: Drift detected (for CI/CD pipelines)

#### Backend Integration (Optional)

```bash
# Run backend (terminal 1)
cd backend
npm run dev

# Set shared backend API key in both backend + CLI shell
export DRIFTMAP_CLI_API_KEY=change-me-strong-key

# Run CLI check with backend sync (terminal 2)
cd backend
npm run cli:dev -- check \
  --spec ./openapi.yaml \
  --url https://staging.yourapi.com \
  --backend http://localhost:4000 \
  --api-key "$DRIFTMAP_CLI_API_KEY" \
  --auth-token "$YOUR_TARGET_API_BEARER_TOKEN"

# Output
# ▶ submitting scan...
# ✓ Scan accepted. cmo2xxxx
# … status=completed progress=12/12
#
# Scan Summary
#   Status           COMPLETED
#   Endpoints        12/12 (failed: 1)
#   Drift Score      42
#
# Severity Counts
#   INFO  4  WARNING  3  ERROR  2  CRITICAL  1
```

Notes:
- If `DRIFTMAP_CLI_API_KEY` is set in your shell, `--api-key` is optional.
- Supported spec formats: `.json`, `.yaml`, `.yml`.
- Backend `/cli/scans*` routes are protected when `DRIFTMAP_CLI_API_KEY` is configured.

### Optional Config File (`.driftmaprc`)

Create a `.driftmaprc` file in your working directory:

```json
{
  "backend": "http://localhost:4000",
  "apiKey": "env:DRIFTMAP_CLI_API_KEY"
}
```

Then run a shorter command:

```bash
npm run cli:dev -- check --spec ./openapi.yaml --url https://staging.yourapi.com
```

Resolution order is: CLI flags > environment variables > `.driftmaprc` > defaults.

---

## 🔧 GitHub Actions Integration

Add DriftMap to your CI/CD pipeline to catch drift on every deploy. Once added, DriftMap becomes **infrastructure** — removing it requires deliberate team action.

```yaml
# .github/workflows/drift-check.yml
name: API Drift Check

on: [push, pull_request]

jobs:
  drift:
    runs-on: ubuntu-latest
    steps:
      - uses: driftmap/action@v1
        with:
          spec-id: ${{ secrets.DRIFTMAP_SPEC_ID }}
          api-key: ${{ secrets.DRIFTMAP_API_KEY }}
          fail-on-drift: error   # fail build on Error+ severity findings
```

### What happens on a PR

```
🗺️ DriftMap — Drift Report for PR #142 "Add order status field"
──────────────────────────────────────────────────────────────
⚠️  1 new drift issue introduced in this PR

  GET /api/v1/orders/{id}  →  NEW: amount field type changed
  Spec:  amount: number
  Live:  amount: "19.99"  ← TYPE MISMATCH

  Was this intentional? Update your spec to match, or fix the API.
  View full report → https://app.driftmap.dev/reports/pr-142
```

---

## 💰 Pricing

| Plan | Price | What You Get | For |
|---|---|---|---|
| **Free** | $0/mo | 1 spec, 5 endpoints, daily crawl. No Slack/CI integration. | Individuals evaluating the tool |
| **Starter** | $49/mo | 5 specs, unlimited endpoints, hourly crawl, Slack + GitHub Actions | Small API teams, early-stage startups |
| **Team** | $149/mo | Unlimited specs, 5 seats, SSO, Postman support, priority support | Growing API-first companies |
| **Enterprise** | Custom | Unlimited seats, on-prem option, SLA, custom integrations | Fintech / healthtech with compliance needs |

---

## 🗓️ Roadmap

| Week | Milestone |
|---|---|
| **Week 1** | OpenAPI parser + schema extractor |
| **Week 2** | HTTP crawler + deep diff engine + ignore-pattern system |
| **Week 3** 🚀 | CLI open-sourced + Show HN launch |
| **Week 4** | Dashboard + drift report UI |
| **Week 5** | Slack integration + scheduled runs |
| **Week 6** | Auth credential vault + encryption |
| **Week 7** | Historical drift graph + Postman support |
| **Week 8** | Billing (Stripe) + team accounts |
| **Week 9** 🎉 | First paying customer + design partner onboarding |

**Year 2 roadmap:** GraphQL support, on-prem deployment, SOC 2 compliance, AI-powered drift root-cause analysis.

---

## 🔐 Security

DriftMap stores API keys for your staging environments. Security is not an afterthought.

- **AES-256-GCM encryption** for all stored credentials
- **Envelope encryption** — master key stored in environment variables, never in the database
- **Staging-only by default** — DriftMap never crawls production unless explicitly opted in
- **Rate limiting** on all crawl jobs to prevent hammering your APIs
- Full encryption documentation published publicly at [driftmap.dev/security](https://driftmap.dev/security)

> ℹ️ DriftMap only reads your API responses. It never writes, modifies, or deletes data via your API.

---

## 🏆 Why DriftMap Has a 94/100 Moat Score

| Moat Layer | Why It's Hard to Replicate |
|---|---|
| **CI/CD lock-in** | Once in GitHub Actions, it's infrastructure. Churn drops to near-zero. |
| **Historical drift data** | Your trend data lives in DriftMap. Switching = losing your history. |
| **Open-source CLI community** | Stars, contributors, inbound links. Competitors can copy features, not community. |
| **Diff engine complexity** | Correct, low-false-positive diffing with type coercion + dynamic fields is genuinely hard. No OSS library solves this. |
| **Trust in security-sensitive verticals** | Fintech / healthtech customers established in year 1 stay for years. |
| **Postman + GitHub marketplace** | Distribution that compounds over time with no ongoing effort. |

---

## 🤝 Contributing

Contributions are welcome! DriftMap's CLI is open-source and community-driven.

```bash
# Fork the repo, then:
git clone https://github.com/Rushikesh1911/driftmap.git
cd driftmap
npm install
npm run dev
```

Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a pull request.

---

## 📄 License

MIT © [Rushikesh](https://github.com/Rushikesh1911)

---

<div align="center">

**Built by Rushikesh** — DriftMap: Stop API Drift Before It Stops You.

[Website](https://driftmap.dev) · [Documentation](https://docs.driftmap.dev) · [Twitter](https://twitter.com/driftmap) · [Discord](https://discord.gg/driftmap)

</div>
