import { Link } from 'react-router';
import {
  Activity,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Clock,
  Cpu,
  DatabaseZap,
  FileLock2,
  KeyRound,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAgentGuard } from '@/hooks/use-agentguard';
import PolicySimulator from '@/components/agentguard/overview/PolicySimulator';
import {
  DecisionsBreakdownChart,
  RequestsOverTimeChart,
} from '@/components/agentguard/overview/OverviewCharts';
import {
  AgentStatusBadge,
  AuditDecisionBadge,
  RiskBadge,
  ThreatStatusBadge,
} from '@/components/agentguard/StatusBadges';
import { cn } from '@/lib/utils';

export default function OverviewPage() {
  const {
    state,
    registeredAgentsCount,
    activeAgentsCount,
    pendingApprovalsCount,
    unresolvedThreatsCount,
    securityScore,
    resolveThreat,
    resetDemoData,
  } = useAgentGuard();

  const pausedCount = state.agents.filter((a) => a.status === 'Paused').length;
  const restrictedCount = state.agents.filter((a) => a.status === 'Restricted').length;

  const activePolicies = state.policies.filter((p) => p.enabled);
  const allowPoliciesCount = activePolicies.filter((p) => p.decision === 'Allow').length;
  const approvalPoliciesCount = activePolicies.filter(
    (p) => p.decision === 'Require Approval'
  ).length;
  const denyPoliciesCount = activePolicies.filter((p) => p.decision === 'Deny').length;

  const recentActivity = state.activityLogs.slice(0, 6);
  const recentAlerts = state.threats.slice(0, 4);

  const kpiCards = [
    {
      label: 'Registered AI Agents',
      value: String(registeredAgentsCount).padStart(2, '0'),
      sub: 'Across 8 departments',
      icon: Bot,
      accent: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
      href: '/agents',
    },
    {
      label: 'Active Agents',
      value: String(activeAgentsCount).padStart(2, '0'),
      sub: `${pausedCount} paused • ${restrictedCount} restricted`,
      icon: CheckCircle2,
      accent: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
      href: '/agents',
    },
    {
      label: 'Total Requests Today',
      value: state.totalRequestsToday.toLocaleString(),
      sub: '99.4% evaluated <12ms',
      icon: Activity,
      accent: 'text-blue-400 border-blue-500/30 bg-blue-500/10',
      href: '/activity',
    },
    {
      label: 'Blocked Actions',
      value: String(state.blockedActionsToday).padStart(2, '0'),
      sub: 'Zero-trust rules enforced',
      icon: ShieldX,
      accent: 'text-red-400 border-red-500/30 bg-red-500/10',
      href: '/activity',
    },
    {
      label: 'Pending Approvals',
      value: String(pendingApprovalsCount).padStart(2, '0'),
      sub: 'Human review required',
      icon: Clock,
      accent: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
      href: '/approvals',
    },
    {
      label: 'Security Score',
      value: `${securityScore}/100`,
      sub: `${unresolvedThreatsCount} open threat alerts`,
      icon: ShieldCheck,
      accent: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
      href: '/threats',
    },
  ];

  const protectionModules = [
    {
      title: 'RBAC Enforcement',
      status: 'Active',
      metric: `${state.roles.length} Roles • ${state.teamMembers.length} Operators`,
      detail: 'Least-privilege role matrix bound to policy & approval permissions.',
      icon: KeyRound,
      color: 'text-cyan-400',
    },
    {
      title: 'Policy Engine',
      status: state.settings.zeroTrustStrictMode ? 'Enforcing (Strict)' : 'Enforcing',
      metric: `${activePolicies.length}/${state.policies.length} Rules Loaded`,
      detail: 'Deterministic pre-execution evaluation with <12ms decision latency.',
      icon: Cpu,
      color: 'text-emerald-400',
    },
    {
      title: 'Sensitive-Data Protection',
      status: state.settings.piiRedactionInLogs ? 'Active (DLP ON)' : 'Monitoring',
      metric: 'Payroll, PII & FinOps Guard',
      detail: 'Blocks unauthorized reads/exports of SSNs, tokens, and payroll files.',
      icon: FileLock2,
      color: 'text-blue-400',
    },
    {
      title: 'Audit Monitoring',
      status: 'Active',
      metric: `${state.activityLogs.length} Events Buffered`,
      detail: `Immutable audit stream (${state.settings.auditRetentionDays}-day retention).`,
      icon: DatabaseZap,
      color: 'text-amber-400',
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Command Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              AGENTGUARD Security Operations
            </h1>
            <Badge
              variant="outline"
              className="border-emerald-500/30 bg-emerald-500/10 text-emerald-400 font-mono text-[11px]"
            >
              <span className="size-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
              POLICY ENGINE LIVE
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            AI Governance &amp; Security Operations — Every Agent. Every Action. Under Control.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={resetDemoData} className="gap-1.5">
            <RotateCcw className="size-3.5" />
            Reset Demo
          </Button>
          <Button variant="outline" size="sm" render={<Link to="/activity" />} className="gap-1.5">
            <Activity className="size-3.5" />
            Audit Logs
          </Button>
          <Button size="sm" render={<Link to="/approvals" />} className="gap-1.5">
            <Clock className="size-3.5" />
            Pending Queue ({String(pendingApprovalsCount).padStart(2, '0')})
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpiCards.map((kpi) => (
          <Link key={kpi.label} to={kpi.href} className="group">
            <Card className="h-full transition-colors hover:border-cyan-500/40 bg-card/85">
              <CardContent className="p-4 flex flex-col justify-between gap-3 h-full">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={cn(
                      'size-8 rounded-md border flex items-center justify-center shrink-0',
                      kpi.accent
                    )}
                  >
                    <kpi.icon className="size-4" />
                  </div>
                  <ArrowUpRight className="size-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div>
                  <div className="text-2xl font-bold font-mono tracking-tight text-foreground">
                    {kpi.value}
                  </div>
                  <div className="text-xs font-medium text-foreground/90 mt-0.5">{kpi.label}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5 truncate">{kpi.sub}</div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Core Demonstration Feature — Policy Simulator */}
      <PolicySimulator />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7">
          <RequestsOverTimeChart />
        </div>
        <div className="lg:col-span-5">
          <DecisionsBreakdownChart />
        </div>
      </div>

      {/* Recent Activity & Security Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Recent Agent Activity Table */}
        <Card className="xl:col-span-7 flex flex-col">
          <CardHeader className="border-b border-border pb-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-sm font-semibold">Recent Agent Activity</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Latest access evaluations intercepted by AGENTGUARD proxy
                </CardDescription>
              </div>
              <Button variant="ghost" size="xs" render={<Link to="/activity" />} className="gap-1">
                View All <ArrowUpRight className="size-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0 flex-1">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-xs pl-4">Time</TableHead>
                  <TableHead className="text-xs">Agent</TableHead>
                  <TableHead className="text-xs">Action / Resource</TableHead>
                  <TableHead className="text-xs">Decision</TableHead>
                  <TableHead className="text-xs pr-4">Risk</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentActivity.map((entry) => (
                  <TableRow key={entry.eventId}>
                    <TableCell className="pl-4 font-mono text-[11px] text-muted-foreground">
                      {entry.timestamp}
                    </TableCell>
                    <TableCell className="text-xs font-medium">{entry.agentName}</TableCell>
                    <TableCell className="text-xs max-w-[230px]">
                      <div className="font-medium text-foreground truncate">{entry.action}</div>
                      <div className="font-mono text-[11px] text-muted-foreground truncate">
                        {entry.resource}
                      </div>
                    </TableCell>
                    <TableCell>
                      <AuditDecisionBadge decision={entry.decision} />
                    </TableCell>
                    <TableCell className="pr-4">
                      <RiskBadge risk={entry.riskLevel} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Recent Security Alerts Panel */}
        <Card className="xl:col-span-5 flex flex-col">
          <CardHeader className="border-b border-border pb-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <ShieldAlert className="size-4 text-red-400" />
                  Recent Security Alerts
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Real-time anomaly &amp; threat telemetry
                </CardDescription>
              </div>
              <Button variant="ghost" size="xs" render={<Link to="/threats" />} className="gap-1">
                Threat Console <ArrowUpRight className="size-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 flex flex-col gap-3 flex-1">
            {recentAlerts.map((alert) => (
              <div
                key={alert.id}
                className="rounded-md border border-border bg-muted/20 p-3 flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <RiskBadge risk={alert.severity} />
                      <ThreatStatusBadge status={alert.status} />
                      <span className="text-[11px] text-muted-foreground ml-auto">
                        {alert.timeDetected}
                      </span>
                    </div>
                    <h4 className="text-xs font-semibold text-foreground mt-1.5">{alert.title}</h4>
                    <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">
                      {alert.affectedAgentName} — {alert.detectionReason}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-border/50">
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {alert.indicator}
                  </span>
                  {alert.status !== 'Resolved' ? (
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => resolveThreat(alert.id)}
                      className="h-6 text-[11px]"
                    >
                      Mark Resolved
                    </Button>
                  ) : (
                    <span className="text-[11px] text-emerald-400 font-medium">Resolved</span>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Agent Status Overview & Policy Enforcement Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-6">
          <CardHeader className="border-b border-border pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Agent Status Overview</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Fleet lifecycle distribution &amp; highest-volume agents
                </CardDescription>
              </div>
              <Button variant="ghost" size="xs" render={<Link to="/agents" />}>
                Manage Fleet →
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-md border border-emerald-500/25 bg-emerald-500/5 p-2.5">
                <div className="text-lg font-mono font-bold text-emerald-400">
                  {String(activeAgentsCount).padStart(2, '0')}
                </div>
                <div className="text-[11px] text-muted-foreground">Active</div>
              </div>
              <div className="rounded-md border border-amber-500/25 bg-amber-500/5 p-2.5">
                <div className="text-lg font-mono font-bold text-amber-400">
                  {String(pausedCount).padStart(2, '0')}
                </div>
                <div className="text-[11px] text-muted-foreground">Paused</div>
              </div>
              <div className="rounded-md border border-red-500/25 bg-red-500/5 p-2.5">
                <div className="text-lg font-mono font-bold text-red-400">
                  {String(restrictedCount).padStart(2, '0')}
                </div>
                <div className="text-[11px] text-muted-foreground">Restricted</div>
              </div>
            </div>

            <div className="divide-y divide-border/60">
              {state.agents.slice(0, 5).map((ag) => (
                <div key={ag.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-medium text-foreground truncate">{ag.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {ag.id} • {ag.department}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-mono text-muted-foreground">
                      {ag.requestsToday} req
                    </span>
                    <AgentStatusBadge status={ag.status} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader className="border-b border-border pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Policy Enforcement Summary</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Active rule distribution and zero-trust coverage
                </CardDescription>
              </div>
              <Button variant="ghost" size="xs" render={<Link to="/policies" />}>
                Configure Rules →
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 flex flex-col gap-4">
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-emerald-400 font-medium">Allow Rules ({allowPoliciesCount})</span>
                  <span className="font-mono text-muted-foreground">Public / Sanitized Read</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${(allowPoliciesCount / Math.max(1, state.policies.length)) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-amber-400 font-medium">
                    Require Approval Gates ({approvalPoliciesCount})
                  </span>
                  <span className="font-mono text-muted-foreground">Human-in-the-Loop</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full"
                    style={{
                      width: `${(approvalPoliciesCount / Math.max(1, state.policies.length)) * 100}%`,
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-red-400 font-medium">Hard Deny Rules ({denyPoliciesCount})</span>
                  <span className="font-mono text-muted-foreground">Payroll, Delete &amp; IAM</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-red-500 rounded-full"
                    style={{ width: `${(denyPoliciesCount / Math.max(1, state.policies.length)) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-md border border-border bg-muted/20 p-3 flex items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-medium text-foreground">Top Triggered Policy Today</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  POL-101 — Read Public Documents ({state.policies.find((p) => p.id === 'POL-101')?.hitCount ?? 842} evaluations)
                </div>
              </div>
              <Badge variant="outline" className="border-cyan-500/30 bg-cyan-500/10 text-cyan-400 font-mono">
                {activePolicies.length}/{state.policies.length} Enabled
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Protection Status Cards */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          System Protection Modules
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {protectionModules.map((mod) => (
            <Card key={mod.title} className="bg-card/85">
              <CardContent className="p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <mod.icon className={cn('size-4', mod.color)} />
                    <span className="text-xs font-semibold text-foreground">{mod.title}</span>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-[10px] border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                  >
                    {mod.status}
                  </Badge>
                </div>
                <div className="text-xs font-mono font-medium text-foreground">{mod.metric}</div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">{mod.detail}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
