import { useState } from 'react';
import { KeyRound, Plus, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { RoleName, RolePermissionMatrix } from '@/types/agentguard';

const ROLES: RoleName[] = ['Administrator', 'Security Officer', 'Reviewer', 'Operator', 'Viewer'];

const PERMISSION_COLUMNS: {
  key: keyof Omit<RolePermissionMatrix, 'role' | 'description'>;
  label: string;
}[] = [
  { key: 'manageAgents', label: 'Manage Agents' },
  { key: 'createPolicies', label: 'Create Policies' },
  { key: 'approveRequests', label: 'Approve Requests' },
  { key: 'viewAuditLogs', label: 'View Audit Logs' },
  { key: 'manageUsers', label: 'Manage Users' },
];

export default function UsersRolesPage() {
  const { state, toggleRolePermission, updateMemberRole, addTeamMember } = useAgentGuard();

  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Security Operations');
  const [role, setRole] = useState<RoleName>('Reviewer');

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    addTeamMember({
      name: name.trim(),
      email: email.trim(),
      department: department.trim() || 'Operations',
      role,
    });
    setName('');
    setEmail('');
    setAddOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Users &amp; Roles (RBAC)</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Role-based governance matrix and operator access administration
          </p>
        </div>

        <Button size="sm" onClick={() => setAddOpen(true)} className="gap-1.5">
          <UserPlus className="size-3.5" />
          Add Team Member
        </Button>
      </div>

      {/* Role Permission Matrix */}
      <Card>
        <CardHeader className="border-b border-border pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <KeyRound className="size-4 text-cyan-400" />
            Role Permission Matrix
          </CardTitle>
          <CardDescription className="text-xs">
            Toggle permissions per role to customize least-privilege boundaries (persisted in localStorage)
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-4 text-xs">Role</TableHead>
                {PERMISSION_COLUMNS.map((col) => (
                  <TableHead key={col.key} className="text-center text-xs">
                    {col.label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.roles.map((row) => (
                <TableRow key={row.role}>
                  <TableCell className="pl-4 min-w-[240px] max-w-[300px] whitespace-normal!">
                    <div className="flex items-start gap-2">
                      <ShieldCheck className="size-4 text-cyan-400 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-foreground">{row.role}</div>
                        <div className="text-[11px] text-muted-foreground leading-snug whitespace-normal">
                          {row.description}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  {PERMISSION_COLUMNS.map((col) => (
                    <TableCell key={col.key} className="text-center">
                      <div className="flex justify-center">
                        <Checkbox
                          checked={row[col.key]}
                          disabled={row.role === 'Administrator' && col.key === 'manageUsers'}
                          onCheckedChange={() => toggleRolePermission(row.role, col.key)}
                          aria-label={`${row.role} ${col.label}`}
                        />
                      </div>
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Team Members Table */}
      <Card>
        <CardHeader className="border-b border-border pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Users className="size-4 text-emerald-400" />
            Governance Team Members ({state.teamMembers.length})
          </CardTitle>
          <CardDescription className="text-xs">
            Reassign operator roles interactively using the role selector
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-4 text-xs">Member</TableHead>
                <TableHead className="text-xs">Department</TableHead>
                <TableHead className="text-xs">Status</TableHead>
                <TableHead className="text-xs">Last Active</TableHead>
                <TableHead className="pr-4 text-xs">Assigned Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.teamMembers.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="pl-4">
                    <div>
                      <div className="text-xs font-semibold text-foreground">{member.name}</div>
                      <div className="text-[11px] font-mono text-muted-foreground">
                        {member.email}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {member.department}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[11px]"
                    >
                      {member.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {member.lastActive}
                  </TableCell>
                  <TableCell className="pr-4">
                    <Select
                      value={member.role}
                      onValueChange={(v) => v && updateMemberRole(member.id, v as RoleName)}
                    >
                      <SelectTrigger className="w-44 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLES.map((r) => (
                          <SelectItem key={r} value={r} className="text-xs">
                            {r}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Team Member Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleAddMember} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Add Governance Team Member</DialogTitle>
              <DialogDescription>
                Assign an operator role for reviewing approvals and monitoring AI agents.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="mem-name">Full Name</Label>
                <Input
                  id="mem-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Jordan Mercer"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="mem-email">Corporate Email</Label>
                <Input
                  id="mem-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="j.mercer@enterprise.io"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="mem-dept">Department</Label>
                  <Input
                    id="mem-dept"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label>Role</Label>
                  <Select value={role} onValueChange={(v) => v && setRole(v as RoleName)}>
                    <SelectTrigger className="w-full h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => (
                        <SelectItem key={r} value={r} className="text-xs">
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="gap-1.5">
                <Plus className="size-3.5" /> Add Member
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
