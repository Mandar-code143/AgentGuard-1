# AGENTGUARD — Secure AI Agent Access Control & Activity Monitoring System

**AI Governance & Security Operations**  
*Every Agent. Every Action. Under Control.*

> **Hackathon Prototype Notice:** This application is an interactive frontend demonstration powered by realistic seeded demo data and `localStorage` persistence. It simulates policy evaluation, approval workflows, threat resolution, and RBAC management client-side without connecting to an external enforcement backend or authentication server.

---

## Features

1. **Overview Command Center (`/`)**
   - Live KPI telemetry cards (`Registered AI Agents`, `Active Agents`, `Total Requests Today`, `Blocked Actions`, `Pending Approvals`, `Security Score`).
   - **Interactive Policy Simulator ("Test Access Control — Simulate Agent Action")**: Deterministically evaluates any agent + action + target resource against active policies and live agent status, with animated decision verdicts (`ALLOW`, `REQUIRE APPROVAL`, `DENY`), audit logging, and one-click queuing into the Approval Center.
   - Recharts visualizations for *Agent Requests Over Time* (`24h` / `7d` / `30d`) and *Allowed vs Blocked vs Approval-Required Actions*.
   - Recent Agent Activity, Recent Security Alerts, Agent Status Overview, Policy Enforcement Summary, and System Protection Module cards (`RBAC`, `Policy Engine`, `Sensitive-Data Protection`, `Audit Monitoring`).
2. **AI Agents Registry (`/agents`)**
   - Table and Card views with search and status/risk filters.
   - Lifecycle controls: View Details, Open Permission Scopes (interactive toggles), Pause/Resume, and Revoke Access (with confirmation dialog) / Restore Access.
3. **Access Policies (`/policies`)**
   - Enable/disable rules with instant effect on the Policy Simulator, plus Add, Edit, and Delete policy modals.
4. **Approval Center (`/approvals`)**
   - Human-in-the-loop queue with Approve, Reject, and Inspect Payload Details actions. Decisions immediately update KPIs, move items to Decision History, and append immutable audit entries.
5. **Activity Monitoring (`/activity`)**
   - Searchable and filterable audit log (by Agent, Decision, Risk Level, and Date) with real client-side **Export CSV** download.
6. **Risk & Threat Detection (`/threats`)**
   - Behavioral anomaly, unauthorized file access, data-export, DLP, and privilege-escalation alerts with Investigate, Restrict Agent, and Mark as Resolved actions.
7. **Users & Roles (`/users-roles`)**
   - Interactive Role Permission Matrix (`Administrator`, `Security Officer`, `Reviewer`, `Operator`, `Viewer`) and Team Members role management.
8. **Settings (`/settings`)**
   - Zero-trust security toggles, notification preferences, approval thresholds, session retention settings, and a **Reset Demo Data** control.

---

## Installation & Development

### Prerequisites
- Node.js 18+ or 20+
- npm

### Setup

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production Build & Lint

```bash
npm run lint
npm run build
npm run preview
```

### Vercel Deployment
The repository includes `vercel.json` with SPA rewrite rules so all client-side routes work cleanly on Vercel.

---

## Credits & License

- Built on top of [Shadcn Dashboard](https://shadcndashboard.dev/) (MIT License — preserved in `LICENSE`).
- UI primitives powered by Base UI, Tailwind CSS v4, Lucide Icons, Recharts, Motion, and Sonner.
