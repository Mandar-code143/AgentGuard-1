import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useAgentGuard } from '@/hooks/use-agentguard';
import { RiskBadge, ThreatStatusBadge } from '@/components/agentguard/StatusBadges';
import { RiskLevel, ThreatStatus } from '@/types/agentguard';

export default function ThreatsPage() {
  const {
    state,
    unresolvedThreatsCount,
    securityScore,
    resolveThreat,
    investigateThreat,
    revokeAgentAccess,
  } = useAgentGuard();

  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | RiskLevel>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | ThreatStatus>('All');
  const [quarantineCandidate, setQuarantineCandidate] = useState<{
    agentId: string;
    agentName: string;
  } | null>(null);

  const filteredThreats = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.threats.filter((t) => {
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.affectedAgentName.toLowerCase().includes(q) ||
        t.detectionReason.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q);
      const matchesSeverity = severityFilter === 'All' || t.severity === severityFilter;
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      return matchesQuery && matchesSeverity && matchesStatus;
    });
  }, [state.threats, query, severityFilter, statusFilter]);

  const criticalActiveCount = state.threats.filter(
    (t) => t.status !== 'Resolved' && (t.severity === 'Critical' || t.severity === 'High')
  ).length;
  const resolvedCount = state.threats.filter((t) => t.status === 'Resolved').length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Risk &amp; Threat Detection</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Behavioral anomaly detection, prompt-injection containment &amp; DLP exposure alerts
          </p>
        </div>

        <Badge
          variant="outline"
          className="border-cyan-500/30 bg-cyan-500/10 text-cyan-400 font-mono text-xs px-3 py-1"
        >
          Security Score: {securityScore}/100
        </Badge>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground">Open Threat Alerts</span>
              <div className="text-2xl font-mono font-bold text-red-400 mt-1">
                {String(unresolvedThreatsCount).padStart(2, '0')}
              </div>
            </div>
            <ShieldAlert className="size-7 text-red-400/80" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground">High / Critical Active</span>
              <div className="text-2xl font-mono font-bold text-amber-400 mt-1">
                {String(criticalActiveCount).padStart(2, '0')}
              </div>
            </div>
            <AlertTriangle className="size-7 text-amber-400/80" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground">Resolved Incidents</span>
              <div className="text-2xl font-mono font-bold text-emerald-400 mt-1">
                {String(resolvedCount).padStart(2, '0')}
              </div>
            </div>
            <CheckCircle2 className="size-7 text-emerald-400/80" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground">Auto-Quarantine</span>
              <div className="text-sm font-semibold text-foreground mt-2">
                {state.settings.autoQuarantineOnRepeatedDenials ? 'Enabled' : 'Disabled'}
              </div>
            </div>
            <ShieldCheck className="size-7 text-cyan-400/80" />
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-3 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-56">
            <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search threat alerts, affected agent, or reason..."
              className="pl-8! h-8 text-xs"
            />
          </div>

          <Select
            value={severityFilter}
            onValueChange={(v) => v && setSeverityFilter(v as 'All' | RiskLevel)}
          >
            <SelectTrigger className="w-36 h-8 text-xs">
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All" className="text-xs">All Severities</SelectItem>
              <SelectItem value="Critical" className="text-xs">Critical</SelectItem>
              <SelectItem value="High" className="text-xs">High</SelectItem>
              <SelectItem value="Medium" className="text-xs">Medium</SelectItem>
              <SelectItem value="Low" className="text-xs">Low</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={statusFilter}
            onValueChange={(v) => v && setStatusFilter(v as 'All' | ThreatStatus)}
          >
            <SelectTrigger className="w-36 h-8 text-xs">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All" className="text-xs">All Statuses</SelectItem>
              <SelectItem value="Active" className="text-xs">Active</SelectItem>
              <SelectItem value="Investigating" className="text-xs">Investigating</SelectItem>
              <SelectItem value="Resolved" className="text-xs">Resolved</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Threat Cards */}
      <div className="grid grid-cols-1 gap-3">
        {filteredThreats.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-xs text-muted-foreground">
              No threat alerts match your filters.
            </CardContent>
          </Card>
        ) : (
          filteredThreats.map((threat) => {
            const agentObj = state.agents.find((a) => a.id === threat.affectedAgentId);
            const isAgentRestricted = agentObj?.status === 'Restricted';

            return (
              <Card
                key={threat.id}
                className={
                  threat.status === 'Resolved'
                    ? 'opacity-75'
                    : threat.severity === 'Critical'
                      ? 'border-red-500/35'
                      : 'border-amber-500/25'
                }
              >
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs text-muted-foreground">{threat.id}</span>
                      <RiskBadge risk={threat.severity} />
                      <ThreatStatusBadge status={threat.status} />
                      <CardTitle className="text-sm font-semibold ml-1">{threat.title}</CardTitle>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">
                      {threat.timeDetected}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="pt-1 flex flex-col gap-3 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-md border border-border bg-muted/20 p-3">
                    <div className="md:col-span-3">
                      <span className="text-[11px] text-muted-foreground block">Affected Agent</span>
                      <span className="font-semibold text-foreground">
                        {threat.affectedAgentName}
                      </span>
                      <span className="text-[11px] font-mono text-muted-foreground block">
                        {threat.affectedAgentId} {isAgentRestricted ? '(Restricted)' : ''}
                      </span>
                    </div>
                    <div className="md:col-span-5">
                      <span className="text-[11px] text-muted-foreground block">Detection Reason</span>
                      <p className="text-foreground/90 leading-relaxed">{threat.detectionReason}</p>
                    </div>
                    <div className="md:col-span-4">
                      <span className="text-[11px] text-muted-foreground block">
                        Recommended Mitigation
                      </span>
                      <p className="text-muted-foreground leading-relaxed">
                        {threat.recommendedMitigation}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="outline" className="font-mono text-[11px]">
                      Signal: {threat.indicator}
                    </Badge>

                    <div className="flex items-center gap-2">
                      {!isAgentRestricted && threat.status !== 'Resolved' && (
                        <Button
                          size="xs"
                          variant="destructive"
                          onClick={() =>
                            setQuarantineCandidate({
                              agentId: threat.affectedAgentId,
                              agentName: threat.affectedAgentName,
                            })
                          }
                          className="gap-1 h-7"
                        >
                          <ShieldOff className="size-3" /> Restrict Agent
                        </Button>
                      )}
                      {threat.status === 'Active' && (
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => investigateThreat(threat.id)}
                          className="gap-1 h-7"
                        >
                          <Eye className="size-3" /> Investigate
                        </Button>
                      )}
                      {threat.status !== 'Resolved' ? (
                        <Button
                          size="xs"
                          onClick={() => resolveThreat(threat.id)}
                          className="gap-1 h-7 bg-emerald-600 hover:bg-emerald-500 text-white"
                        >
                          <CheckCircle2 className="size-3" /> Mark as Resolved
                        </Button>
                      ) : (
                        <span className="text-xs font-medium text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="size-3.5" /> Resolved
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Confirm Restrict Agent */}
      <AlertDialog
        open={Boolean(quarantineCandidate)}
        onOpenChange={(open) => !open && setQuarantineCandidate(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Quarantine &amp; Restrict Agent?</AlertDialogTitle>
            <AlertDialogDescription>
              This will immediately revoke runtime access for{' '}
              <strong>{quarantineCandidate?.agentName}</strong> ({quarantineCandidate?.agentId}) and
              block all subsequent tool invocations.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (quarantineCandidate) {
                  revokeAgentAccess(quarantineCandidate.agentId);
                  setQuarantineCandidate(null);
                }
              }}
            >
              Restrict Agent
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
