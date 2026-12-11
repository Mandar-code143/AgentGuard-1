import { useMemo, useState } from 'react';
import {
  Bot,
  Eye,
  KeyRound,
  LayoutGrid,
  List,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShieldOff,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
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
import { AgentStatusBadge, RiskBadge } from '@/components/agentguard/StatusBadges';
import { AgentStatus, AIAgent, RiskLevel } from '@/types/agentguard';

export default function AgentsPage() {
  const {
    state,
    registeredAgentsCount,
    activeAgentsCount,
    toggleAgentStatus,
    revokeAgentAccess,
    restoreAgentAccess,
    toggleAgentScope,
    registerAgent,
  } = useAgentGuard();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | AgentStatus>('All');
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  const [detailAgentId, setDetailAgentId] = useState<string | null>(null);
  const [permAgentId, setPermAgentId] = useState<string | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<AIAgent | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  // New agent form state
  const [newName, setNewName] = useState('');
  const [newOwner, setNewOwner] = useState('');
  const [newDept, setNewDept] = useState('Operations');
  const [newPermLevel, setNewPermLevel] = useState('Standard Read');
  const [newRisk, setNewRisk] = useState<RiskLevel>('Medium');
  const [newModel, setNewModel] = useState('GPT-4o Enterprise');

  const filteredAgents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.agents.filter((ag) => {
      const matchesQuery =
        !q ||
        ag.name.toLowerCase().includes(q) ||
        ag.id.toLowerCase().includes(q) ||
        ag.owner.toLowerCase().includes(q) ||
        ag.department.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || ag.status === statusFilter;
      const matchesRisk = riskFilter === 'All' || ag.riskClassification === riskFilter;
      return matchesQuery && matchesStatus && matchesRisk;
    });
  }, [state.agents, query, statusFilter, riskFilter]);

  const detailAgent = state.agents.find((a) => a.id === detailAgentId) ?? null;
  const permAgent = state.agents.find((a) => a.id === permAgentId) ?? null;

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newOwner.trim()) return;
    registerAgent({
      name: newName.trim(),
      owner: newOwner.trim(),
      department: newDept.trim() || 'Operations',
      permissionLevel: newPermLevel.trim() || 'Standard Read',
      status: 'Active',
      riskClassification: newRisk,
      model: newModel.trim() || 'GPT-4o Enterprise',
      description: 'Enterprise AI agent onboarded with AGENTGUARD zero-trust telemetry.',
      environment: 'Production — Managed Enclave',
      scopes: [
        { resource: 'public_knowledge_base/*', access: 'Read', granted: true },
        { resource: 'confidential_docs/*', access: 'Read', granted: false },
      ],
    });
    setNewName('');
    setNewOwner('');
    setAddOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">AI Agents Registry</h1>
          <p className="text-xs text-muted-foreground mt-1">
            {registeredAgentsCount} registered agents • {activeAgentsCount} active • Lifecycle &amp; scope enforcement
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center border border-border rounded-md p-0.5 bg-muted/30">
            <Button
              type="button"
              variant={viewMode === 'table' ? 'secondary' : 'ghost'}
              size="xs"
              onClick={() => setViewMode('table')}
              className="h-7 px-2"
            >
              <List className="size-3.5 mr-1" /> Table
            </Button>
            <Button
              type="button"
              variant={viewMode === 'cards' ? 'secondary' : 'ghost'}
              size="xs"
              onClick={() => setViewMode('cards')}
              className="h-7 px-2"
            >
              <LayoutGrid className="size-3.5 mr-1" /> Cards
            </Button>
          </div>
          <Button size="sm" onClick={() => setAddOpen(true)} className="gap-1.5">
            <Plus className="size-3.5" />
            Register Agent
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-3 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-56">
            <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by agent name, ID, owner, or department..."
              className="pl-8! h-8 text-xs"
            />
          </div>

          <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v as 'All' | AgentStatus)}>
            <SelectTrigger className="w-36 h-8 text-xs">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All" className="text-xs">All Statuses</SelectItem>
              <SelectItem value="Active" className="text-xs">Active</SelectItem>
              <SelectItem value="Paused" className="text-xs">Paused</SelectItem>
              <SelectItem value="Restricted" className="text-xs">Restricted</SelectItem>
            </SelectContent>
          </Select>

          <Select value={riskFilter} onValueChange={(v) => v && setRiskFilter(v as 'All' | RiskLevel)}>
            <SelectTrigger className="w-36 h-8 text-xs">
              <SelectValue placeholder="Risk" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All" className="text-xs">All Risk Levels</SelectItem>
              <SelectItem value="Low" className="text-xs">Low</SelectItem>
              <SelectItem value="Medium" className="text-xs">Medium</SelectItem>
              <SelectItem value="High" className="text-xs">High</SelectItem>
              <SelectItem value="Critical" className="text-xs">Critical</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Table or Card View */}
      {viewMode === 'table' ? (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-3 pr-1.5 text-xs">Agent &amp; ID</TableHead>
                  <TableHead className="px-1.5 text-xs">Owner</TableHead>
                  <TableHead className="px-1.5 text-xs">Department</TableHead>
                  <TableHead className="px-1.5 text-xs">Permission Level</TableHead>
                  <TableHead className="px-1.5 text-xs">Status</TableHead>
                  <TableHead className="px-1.5 text-xs">Activity</TableHead>
                  <TableHead className="px-1.5 text-xs">Risk</TableHead>
                  <TableHead className="text-right pl-1.5 pr-3 text-xs">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAgents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-xs text-muted-foreground">
                      No AI agents match your current filter criteria.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAgents.map((agent) => (
                    <TableRow key={agent.id}>
                      <TableCell className="pl-3 pr-1.5">
                        <div className="flex items-center gap-2">
                          <div className="size-7 rounded-md border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0">
                            <Bot className="size-3.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-foreground truncate max-w-[140px]">
                              {agent.name}
                            </div>
                            <div className="text-[10px] font-mono text-muted-foreground">{agent.id}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-1.5 text-xs whitespace-normal! max-w-[95px]">
                        {agent.owner}
                      </TableCell>
                      <TableCell className="px-1.5 text-xs text-muted-foreground whitespace-normal! max-w-[100px]">
                        {agent.department}
                      </TableCell>
                      <TableCell className="px-1.5 text-[11px] whitespace-normal! max-w-[140px] leading-snug">
                        {agent.permissionLevel}
                      </TableCell>
                      <TableCell className="px-1.5">
                        <AgentStatusBadge status={agent.status} />
                      </TableCell>
                      <TableCell className="px-1.5 text-[11px] text-muted-foreground whitespace-normal! max-w-[75px]">
                        {agent.lastActivity}
                      </TableCell>
                      <TableCell className="px-1.5">
                        <RiskBadge risk={agent.riskClassification} />
                      </TableCell>
                      <TableCell className="text-right pl-1.5 pr-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="xs"
                            variant="ghost"
                            title="View agent details"
                            onClick={() => setDetailAgentId(agent.id)}
                          >
                            <Eye className="size-3.5" />
                          </Button>
                          <Button
                            size="xs"
                            variant="ghost"
                            title="Permission details"
                            onClick={() => setPermAgentId(agent.id)}
                          >
                            <KeyRound className="size-3.5 text-cyan-400" />
                          </Button>
                          {agent.status !== 'Restricted' ? (
                            <>
                              <Button
                                size="xs"
                                variant="outline"
                                onClick={() => toggleAgentStatus(agent.id)}
                                className="h-7 gap-1 text-[11px]"
                              >
                                {agent.status === 'Active' ? (
                                  <>
                                    <Pause className="size-3" /> Pause
                                  </>
                                ) : (
                                  <>
                                    <Play className="size-3 text-emerald-400" /> Resume
                                  </>
                                )}
                              </Button>
                              <Button
                                size="xs"
                                variant="destructive"
                                onClick={() => setRevokeTarget(agent)}
                                className="h-7 gap-1 text-[11px]"
                              >
                                <ShieldOff className="size-3" /> Revoke
                              </Button>
                            </>
                          ) : (
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() => restoreAgentAccess(agent.id)}
                              className="h-7 gap-1 text-[11px] border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                            >
                              <RotateCcw className="size-3" /> Restore
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredAgents.map((agent) => (
            <Card key={agent.id} className="flex flex-col justify-between">
              <CardHeader className="pb-3 border-b border-border">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="size-9 rounded-md border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                      <Bot className="size-4.5" />
                    </div>
                    <div>
                      <CardTitle className="text-sm">{agent.name}</CardTitle>
                      <span className="text-[11px] font-mono text-muted-foreground">
                        {agent.id} • {agent.department}
                      </span>
                    </div>
                  </div>
                  <AgentStatusBadge status={agent.status} />
                </div>
              </CardHeader>
              <CardContent className="p-4 flex flex-col gap-3 text-xs flex-1 justify-between">
                <div className="space-y-2">
                  <p className="text-muted-foreground leading-relaxed">{agent.description}</p>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/60">
                    <div>
                      <span className="text-[11px] text-muted-foreground block">Owner</span>
                      <span className="font-medium">{agent.owner}</span>
                    </div>
                    <div>
                      <span className="text-[11px] text-muted-foreground block">Risk Class</span>
                      <RiskBadge risk={agent.riskClassification} className="mt-0.5" />
                    </div>
                    <div className="col-span-2">
                      <span className="text-[11px] text-muted-foreground block">Permission Level</span>
                      <span className="font-medium">{agent.permissionLevel}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-border/60">
                  <Button size="xs" variant="outline" onClick={() => setDetailAgentId(agent.id)}>
                    <Eye className="size-3 mr-1" /> Details
                  </Button>
                  <Button size="xs" variant="outline" onClick={() => setPermAgentId(agent.id)}>
                    <KeyRound className="size-3 mr-1" /> Permissions
                  </Button>
                  {agent.status !== 'Restricted' ? (
                    <>
                      <Button size="xs" variant="outline" onClick={() => toggleAgentStatus(agent.id)}>
                        {agent.status === 'Active' ? 'Pause' : 'Resume'}
                      </Button>
                      <Button
                        size="xs"
                        variant="destructive"
                        onClick={() => setRevokeTarget(agent)}
                        className="ml-auto"
                      >
                        Revoke
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => restoreAgentAccess(agent.id)}
                      className="ml-auto text-emerald-400 border-emerald-500/30"
                    >
                      Restore
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Agent Details Dialog */}
      <Dialog open={Boolean(detailAgent)} onOpenChange={(open) => !open && setDetailAgentId(null)}>
        <DialogContent className="sm:max-w-lg">
          {detailAgent && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <DialogTitle>{detailAgent.name}</DialogTitle>
                  <Badge variant="outline" className="font-mono text-[11px]">
                    {detailAgent.id}
                  </Badge>
                </div>
                <DialogDescription>{detailAgent.description}</DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-3 text-xs border border-border rounded-md p-3 bg-muted/20">
                <div>
                  <span className="text-muted-foreground block text-[11px]">Owner</span>
                  <span className="font-medium">{detailAgent.owner}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Department</span>
                  <span className="font-medium">{detailAgent.department}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Foundation Model</span>
                  <span className="font-medium">{detailAgent.model}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Environment</span>
                  <span className="font-medium">{detailAgent.environment}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Status</span>
                  <div className="mt-1">
                    <AgentStatusBadge status={detailAgent.status} />
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Risk Classification</span>
                  <div className="mt-1">
                    <RiskBadge risk={detailAgent.riskClassification} />
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Requests Today</span>
                  <span className="font-mono font-semibold">{detailAgent.requestsToday}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Blocked Today</span>
                  <span className="font-mono font-semibold text-red-400">
                    {detailAgent.blockedToday}
                  </span>
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    const id = detailAgent.id;
                    setDetailAgentId(null);
                    setPermAgentId(id);
                  }}
                >
                  Open Permission Details
                </Button>
                <Button onClick={() => setDetailAgentId(null)}>Close</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Permission Details Dialog */}
      <Dialog open={Boolean(permAgent)} onOpenChange={(open) => !open && setPermAgentId(null)}>
        <DialogContent className="sm:max-w-lg">
          {permAgent && (
            <>
              <DialogHeader>
                <DialogTitle>Permission Scopes — {permAgent.name}</DialogTitle>
                <DialogDescription>
                  {permAgent.permissionLevel}. Toggle individual resource bindings below.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {permAgent.scopes.map((scope) => (
                  <div
                    key={scope.resource}
                    className="flex items-center justify-between gap-3 rounded-md border border-border p-3 bg-muted/20"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-xs text-foreground truncate">
                        {scope.resource}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">
                        Capability: <span className="font-medium">{scope.access}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] text-muted-foreground">
                        {scope.granted ? 'Granted' : 'Denied'}
                      </span>
                      <Switch
                        checked={scope.granted}
                        disabled={permAgent.status === 'Restricted'}
                        onCheckedChange={() => toggleAgentScope(permAgent.id, scope.resource)}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <DialogFooter showCloseButton />
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Revoke Access Confirmation Dialog */}
      <AlertDialog
        open={Boolean(revokeTarget)}
        onOpenChange={(open) => !open && setRevokeTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke AI Agent Access?</AlertDialogTitle>
            <AlertDialogDescription>
              This will immediately quarantine <strong>{revokeTarget?.name}</strong> (
              {revokeTarget?.id}), revoke all active API scopes, and mark its status as{' '}
              <strong>Restricted</strong>. All subsequent requests will be blocked.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (revokeTarget) {
                  revokeAgentAccess(revokeTarget.id);
                  setRevokeTarget(null);
                }
              }}
            >
              Revoke Access
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Register New Agent Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleRegisterSubmit} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Register New AI Agent</DialogTitle>
              <DialogDescription>
                Onboard an enterprise AI agent into AGENTGUARD zero-trust governance.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="agent-name">Agent Name</Label>
                <Input
                  id="agent-name"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Compliance Audit Copilot"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="agent-owner">Owner</Label>
                  <Input
                    id="agent-owner"
                    required
                    value={newOwner}
                    onChange={(e) => setNewOwner(e.target.value)}
                    placeholder="e.g. Elena Rostova"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="agent-dept">Department</Label>
                  <Input
                    id="agent-dept"
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label>Risk Classification</Label>
                  <Select value={newRisk} onValueChange={(v) => v && setNewRisk(v as RiskLevel)}>
                    <SelectTrigger className="w-full h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Low">Low</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="agent-model">Model</Label>
                  <Input
                    id="agent-model"
                    value={newModel}
                    onChange={(e) => setNewModel(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="agent-perm">Permission Level</Label>
                <Input
                  id="agent-perm"
                  value={newPermLevel}
                  onChange={(e) => setNewPermLevel(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Register Agent</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
