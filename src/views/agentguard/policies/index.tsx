import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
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
import { PolicyDecisionBadge, RiskBadge } from '@/components/agentguard/StatusBadges';
import { AccessPolicy, PolicyDecision, RiskLevel } from '@/types/agentguard';

interface PolicyFormState {
  name: string;
  resource: string;
  action: string;
  assignedTargets: string;
  decision: PolicyDecision;
  riskLevel: RiskLevel;
  enabled: boolean;
  description: string;
}

const EMPTY_FORM: PolicyFormState = {
  name: '',
  resource: '',
  action: 'Read',
  assignedTargets: 'All Registered Agents',
  decision: 'Require Approval',
  riskLevel: 'Medium',
  enabled: true,
  description: '',
};

export default function PoliciesPage() {
  const { state, togglePolicyEnabled, addPolicy, updatePolicy, deletePolicy } = useAgentGuard();

  const [query, setQuery] = useState('');
  const [decisionFilter, setDecisionFilter] = useState<'All' | PolicyDecision>('All');
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<AccessPolicy | null>(null);
  const [form, setForm] = useState<PolicyFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<AccessPolicy | null>(null);

  const filteredPolicies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.policies.filter((pol) => {
      const matchesQuery =
        !q ||
        pol.name.toLowerCase().includes(q) ||
        pol.resource.toLowerCase().includes(q) ||
        pol.assignedTargets.toLowerCase().includes(q) ||
        pol.id.toLowerCase().includes(q);
      const matchesDecision = decisionFilter === 'All' || pol.decision === decisionFilter;
      const matchesRisk = riskFilter === 'All' || pol.riskLevel === riskFilter;
      return matchesQuery && matchesDecision && matchesRisk;
    });
  }, [state.policies, query, decisionFilter, riskFilter]);

  const openCreateModal = () => {
    setEditingPolicy(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (policy: AccessPolicy) => {
    setEditingPolicy(policy);
    setForm({
      name: policy.name,
      resource: policy.resource,
      action: policy.action,
      assignedTargets: policy.assignedTargets,
      decision: policy.decision,
      riskLevel: policy.riskLevel,
      enabled: policy.enabled,
      description: policy.description,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.resource.trim()) return;

    if (editingPolicy) {
      updatePolicy({
        ...editingPolicy,
        ...form,
        name: form.name.trim(),
        resource: form.resource.trim(),
      });
    } else {
      addPolicy({
        ...form,
        name: form.name.trim(),
        resource: form.resource.trim(),
      });
    }
    setModalOpen(false);
  };

  const enabledCount = state.policies.filter((p) => p.enabled).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Access Policies</h1>
          <p className="text-xs text-muted-foreground mt-1">
            {enabledCount} of {state.policies.length} rules enforced • Changes immediately apply to the Policy Simulator
          </p>
        </div>

        <Button size="sm" onClick={openCreateModal} className="gap-1.5">
          <Plus className="size-3.5" />
          Add Policy
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-3 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-56">
            <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search policies, resources, or assigned targets..."
              className="pl-8! h-8 text-xs"
            />
          </div>

          <Select
            value={decisionFilter}
            onValueChange={(v) => v && setDecisionFilter(v as 'All' | PolicyDecision)}
          >
            <SelectTrigger className="w-40 h-8 text-xs">
              <SelectValue placeholder="Decision" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All" className="text-xs">All Decisions</SelectItem>
              <SelectItem value="Allow" className="text-xs">Allow</SelectItem>
              <SelectItem value="Require Approval" className="text-xs">Require Approval</SelectItem>
              <SelectItem value="Deny" className="text-xs">Deny</SelectItem>
            </SelectContent>
          </Select>

          <Select value={riskFilter} onValueChange={(v) => v && setRiskFilter(v as 'All' | RiskLevel)}>
            <SelectTrigger className="w-36 h-8 text-xs">
              <SelectValue placeholder="Risk Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All" className="text-xs">All Risks</SelectItem>
              <SelectItem value="Low" className="text-xs">Low</SelectItem>
              <SelectItem value="Medium" className="text-xs">Medium</SelectItem>
              <SelectItem value="High" className="text-xs">High</SelectItem>
              <SelectItem value="Critical" className="text-xs">Critical</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Policies Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-4 text-xs">Policy Name</TableHead>
                <TableHead className="text-xs">Resource</TableHead>
                <TableHead className="text-xs">Action</TableHead>
                <TableHead className="text-xs">Assigned Agents / Roles</TableHead>
                <TableHead className="text-xs">Decision</TableHead>
                <TableHead className="text-xs">Risk</TableHead>
                <TableHead className="text-xs">Status</TableHead>
                <TableHead className="text-right pr-4 text-xs">Edit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPolicies.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-xs text-muted-foreground">
                    No policies match your search criteria.
                  </TableCell>
                </TableRow>
              ) : (
                filteredPolicies.map((policy) => (
                  <TableRow key={policy.id} className={!policy.enabled ? 'opacity-60' : ''}>
                    <TableCell className="pl-4 max-w-[180px] whitespace-normal!">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="size-3.5 text-cyan-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-foreground leading-snug">
                            {policy.name}
                          </div>
                          <div className="text-[10px] font-mono text-muted-foreground">
                            {policy.id} • {policy.hitCount} hits
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-[11px] max-w-[170px] whitespace-normal! break-words text-foreground/90 leading-snug">
                      {policy.resource}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] font-mono">
                        {policy.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-[150px] whitespace-normal! leading-snug">
                      {policy.assignedTargets}
                    </TableCell>
                    <TableCell>
                      <PolicyDecisionBadge decision={policy.decision} />
                    </TableCell>
                    <TableCell>
                      <RiskBadge risk={policy.riskLevel} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={policy.enabled}
                          onCheckedChange={() => togglePolicyEnabled(policy.id)}
                          aria-label={`Toggle ${policy.name}`}
                        />
                        <span className="text-[11px] text-muted-foreground">
                          {policy.enabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-4">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="xs"
                          variant="ghost"
                          title="Edit policy"
                          onClick={() => openEditModal(policy)}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          size="xs"
                          variant="ghost"
                          title="Delete policy"
                          onClick={() => setDeleteTarget(policy)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add / Edit Policy Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={handleSubmit} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>{editingPolicy ? `Edit Policy (${editingPolicy.id})` : 'Add Access Policy'}</DialogTitle>
              <DialogDescription>
                Define deterministic resource, action, and risk-based controls for AI agents.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="pol-name">Policy Name</Label>
                <Input
                  id="pol-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Export Customer Billing Ledger"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="pol-resource">Target Resource Pattern</Label>
                  <Input
                    id="pol-resource"
                    required
                    value={form.resource}
                    onChange={(e) => setForm({ ...form, resource: e.target.value })}
                    placeholder="e.g. billing_exports/*"
                    className="font-mono"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="pol-action">Action</Label>
                  <Input
                    id="pol-action"
                    required
                    value={form.action}
                    onChange={(e) => setForm({ ...form, action: e.target.value })}
                    placeholder="Read / Export / Delete"
                  />
                </div>
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="pol-targets">Assigned Agents or Roles</Label>
                <Input
                  id="pol-targets"
                  required
                  value={form.assignedTargets}
                  onChange={(e) => setForm({ ...form, assignedTargets: e.target.value })}
                  placeholder="e.g. Finance Copilot, Security Officer"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label>Enforcement Decision</Label>
                  <Select
                    value={form.decision}
                    onValueChange={(v) => v && setForm({ ...form, decision: v as PolicyDecision })}
                  >
                    <SelectTrigger className="w-full h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Allow">Allow</SelectItem>
                      <SelectItem value="Require Approval">Require Approval</SelectItem>
                      <SelectItem value="Deny">Deny</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-1.5">
                  <Label>Risk Level</Label>
                  <Select
                    value={form.riskLevel}
                    onValueChange={(v) => v && setForm({ ...form, riskLevel: v as RiskLevel })}
                  >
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
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="pol-desc">Rationale / Description</Label>
                <Textarea
                  id="pol-desc"
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Explain why this policy is enforced..."
                />
              </div>

              <div className="flex items-center justify-between rounded-md border border-border p-2.5 bg-muted/20">
                <span className="text-xs font-medium">Enable rule immediately</span>
                <Switch
                  checked={form.enabled}
                  onCheckedChange={(checked) => setForm({ ...form, enabled: checked })}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingPolicy ? 'Save Changes' : 'Create Policy'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Policy Confirm */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Access Policy?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deleteTarget?.name}</strong> (
              {deleteTarget?.id})? Future simulations will no longer match this rule.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (deleteTarget) {
                  deletePolicy(deleteTarget.id);
                  setDeleteTarget(null);
                }
              }}
            >
              Delete Policy
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
