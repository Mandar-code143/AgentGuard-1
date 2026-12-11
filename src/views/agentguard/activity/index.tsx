import { useMemo, useState } from 'react';
import { Download, FilterX, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAgentGuard } from '@/hooks/use-agentguard';
import { AuditDecisionBadge, RiskBadge } from '@/components/agentguard/StatusBadges';
import { ActivityLogEntry, AuditDecision, RiskLevel } from '@/types/agentguard';

export default function ActivityPage() {
  const { state } = useAgentGuard();

  const [query, setQuery] = useState('');
  const [agentFilter, setAgentFilter] = useState<string>('All');
  const [decisionFilter, setDecisionFilter] = useState<'All' | AuditDecision>('All');
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');
  const [dateFilter, setDateFilter] = useState<'All' | 'Today' | 'Yesterday' | 'Last 7 Days'>('All');
  const [selectedEvent, setSelectedEvent] = useState<ActivityLogEntry | null>(null);

  const agentOptions = useMemo(() => {
    const names = Array.from(new Set(state.activityLogs.map((l) => l.agentName)));
    return names.sort();
  }, [state.activityLogs]);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.activityLogs.filter((entry) => {
      const matchesQuery =
        !q ||
        entry.eventId.toLowerCase().includes(q) ||
        entry.agentName.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.resource.toLowerCase().includes(q) ||
        entry.policyEvaluated.toLowerCase().includes(q);
      const matchesAgent = agentFilter === 'All' || entry.agentName === agentFilter;
      const matchesDecision = decisionFilter === 'All' || entry.decision === decisionFilter;
      const matchesRisk = riskFilter === 'All' || entry.riskLevel === riskFilter;
      const matchesDate = dateFilter === 'All' || entry.dateBucket === dateFilter;
      return matchesQuery && matchesAgent && matchesDecision && matchesRisk && matchesDate;
    });
  }, [state.activityLogs, query, agentFilter, decisionFilter, riskFilter, dateFilter]);

  const clearFilters = () => {
    setQuery('');
    setAgentFilter('All');
    setDecisionFilter('All');
    setRiskFilter('All');
    setDateFilter('All');
  };

  const handleExportCsv = () => {
    if (!filteredLogs.length) {
      toast.warning('No audit logs match the current filter to export.');
      return;
    }

    const headers = [
      'Event ID',
      'Timestamp',
      'Date',
      'Agent',
      'Action',
      'Resource',
      'Policy Evaluated',
      'Decision',
      'Risk Level',
    ];

    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;

    const rows = filteredLogs.map((log) =>
      [
        log.eventId,
        log.timestamp,
        log.dateBucket,
        log.agentName,
        log.action,
        log.resource,
        log.policyEvaluated,
        log.decision,
        log.riskLevel,
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'agentguard-activity-logs.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(`Exported ${filteredLogs.length} audit log records to CSV.`);
  };

  const hasActiveFilters =
    query.trim() !== '' ||
    agentFilter !== 'All' ||
    decisionFilter !== 'All' ||
    riskFilter !== 'All' ||
    dateFilter !== 'All';

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Activity Monitoring</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Immutable AI agent audit trail • Showing {filteredLogs.length} of{' '}
            {state.activityLogs.length} recorded telemetry events
          </p>
        </div>

        <Button size="sm" onClick={handleExportCsv} className="gap-1.5">
          <Download className="size-3.5" />
          Export CSV ({filteredLogs.length})
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-3 flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-52">
            <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Event ID, resource, policy, or agent..."
              className="pl-8! h-8 text-xs"
            />
          </div>

          <Select value={agentFilter} onValueChange={(v) => v && setAgentFilter(v)}>
            <SelectTrigger className="w-44 h-8 text-xs">
              <SelectValue placeholder="Agent" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All" className="text-xs">All Agents</SelectItem>
              {agentOptions.map((name) => (
                <SelectItem key={name} value={name} className="text-xs">
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={decisionFilter}
            onValueChange={(v) => v && setDecisionFilter(v as 'All' | AuditDecision)}
          >
            <SelectTrigger className="w-44 h-8 text-xs">
              <SelectValue placeholder="Decision" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All" className="text-xs">All Decisions</SelectItem>
              <SelectItem value="ALLOWED" className="text-xs">ALLOWED</SelectItem>
              <SelectItem value="BLOCKED" className="text-xs">BLOCKED</SelectItem>
              <SelectItem value="APPROVAL REQUIRED" className="text-xs">APPROVAL REQUIRED</SelectItem>
            </SelectContent>
          </Select>

          <Select value={riskFilter} onValueChange={(v) => v && setRiskFilter(v as 'All' | RiskLevel)}>
            <SelectTrigger className="w-32 h-8 text-xs">
              <SelectValue placeholder="Risk" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All" className="text-xs">All Risks</SelectItem>
              <SelectItem value="Low" className="text-xs">Low</SelectItem>
              <SelectItem value="Medium" className="text-xs">Medium</SelectItem>
              <SelectItem value="High" className="text-xs">High</SelectItem>
              <SelectItem value="Critical" className="text-xs">Critical</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={dateFilter}
            onValueChange={(v) =>
              v && setDateFilter(v as 'All' | 'Today' | 'Yesterday' | 'Last 7 Days')
            }
          >
            <SelectTrigger className="w-36 h-8 text-xs">
              <SelectValue placeholder="Date" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All" className="text-xs">All Dates</SelectItem>
              <SelectItem value="Today" className="text-xs">Today</SelectItem>
              <SelectItem value="Yesterday" className="text-xs">Yesterday</SelectItem>
              <SelectItem value="Last 7 Days" className="text-xs">Last 7 Days</SelectItem>
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button variant="ghost" size="xs" onClick={clearFilters} className="h-8 gap-1">
              <FilterX className="size-3.5" /> Clear
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Audit Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-4 text-xs">Event ID</TableHead>
                <TableHead className="text-xs">Timestamp</TableHead>
                <TableHead className="text-xs">Agent</TableHead>
                <TableHead className="text-xs">Action</TableHead>
                <TableHead className="text-xs">Resource</TableHead>
                <TableHead className="text-xs">Policy Evaluated</TableHead>
                <TableHead className="text-xs">Decision</TableHead>
                <TableHead className="pr-4 text-xs">Risk</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-xs text-muted-foreground">
                    No activity logs match the selected filters.
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log) => (
                  <TableRow
                    key={log.eventId}
                    onClick={() => setSelectedEvent(log)}
                    className="cursor-pointer"
                  >
                    <TableCell className="pl-4 font-mono text-[11px] text-cyan-400">
                      {log.eventId}
                    </TableCell>
                    <TableCell className="text-[11px] font-mono text-muted-foreground whitespace-normal!">
                      {log.timestamp}
                    </TableCell>
                    <TableCell className="text-xs font-medium whitespace-normal! max-w-[130px]">
                      {log.agentName}
                    </TableCell>
                    <TableCell className="text-xs whitespace-normal! max-w-[110px]">
                      {log.action}
                    </TableCell>
                    <TableCell className="font-mono text-[11px] max-w-[165px] whitespace-normal! break-all text-foreground/90 leading-snug">
                      {log.resource}
                    </TableCell>
                    <TableCell className="text-xs max-w-[160px] whitespace-normal! text-muted-foreground leading-snug">
                      {log.policyEvaluated}
                    </TableCell>
                    <TableCell>
                      <AuditDecisionBadge decision={log.decision} />
                    </TableCell>
                    <TableCell className="pr-4">
                      <RiskBadge risk={log.riskLevel} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Event Telemetry Modal */}
      <Dialog open={Boolean(selectedEvent)} onOpenChange={(open) => !open && setSelectedEvent(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedEvent && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <DialogTitle className="font-mono">{selectedEvent.eventId}</DialogTitle>
                  <AuditDecisionBadge decision={selectedEvent.decision} />
                  <RiskBadge risk={selectedEvent.riskLevel} />
                </div>
                <DialogDescription>
                  Captured {selectedEvent.dateBucket} at {selectedEvent.timestamp}
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-3 text-xs rounded-md border border-border p-3 bg-muted/20">
                <div>
                  <span className="text-[11px] text-muted-foreground block">Agent Identity</span>
                  <span className="font-medium">
                    {selectedEvent.agentName} ({selectedEvent.agentId})
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-muted-foreground block">Source Enclave IP</span>
                  <span className="font-mono">{selectedEvent.sourceIp ?? '10.24.0.10'}</span>
                </div>
                <div>
                  <span className="text-[11px] text-muted-foreground block">Evaluation Latency</span>
                  <Badge variant="outline" className="font-mono text-[11px] mt-0.5">
                    {selectedEvent.latencyMs ?? 9} ms
                  </Badge>
                </div>
                <div>
                  <span className="text-[11px] text-muted-foreground block">Action</span>
                  <span className="font-medium">{selectedEvent.action}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[11px] text-muted-foreground block">Resource</span>
                  <span className="font-mono text-cyan-400 break-all">{selectedEvent.resource}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[11px] text-muted-foreground block">Policy Evaluated</span>
                  <span className="font-medium">{selectedEvent.policyEvaluated}</span>
                </div>
              </div>

              <DialogFooter showCloseButton />
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
