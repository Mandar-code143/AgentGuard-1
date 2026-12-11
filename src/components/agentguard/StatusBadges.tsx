import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  AgentStatus,
  AuditDecision,
  PolicyDecision,
  RiskLevel,
  ThreatStatus,
} from '@/types/agentguard';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  PauseCircle,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  XCircle,
} from 'lucide-react';

export function RiskBadge({ risk, className }: { risk: RiskLevel; className?: string }) {
  const styles: Record<RiskLevel, string> = {
    Low: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    Medium: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400',
    High: 'border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400',
    Critical: 'border-red-500/35 bg-red-500/15 text-red-600 dark:text-red-400',
  };

  return (
    <Badge
      variant="outline"
      className={cn('font-medium rounded-md px-2 py-0.5 text-[11px]', styles[risk], className)}
    >
      {risk === 'Critical' && <ShieldAlert className="size-3 mr-0.5" />}
      {risk}
    </Badge>
  );
}

export function AgentStatusBadge({
  status,
  className,
}: {
  status: AgentStatus;
  className?: string;
}) {
  if (status === 'Active') {
    return (
      <Badge
        variant="outline"
        className={cn(
          'rounded-md border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 gap-1.5',
          className
        )}
      >
        <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
        Active
      </Badge>
    );
  }
  if (status === 'Paused') {
    return (
      <Badge
        variant="outline"
        className={cn(
          'rounded-md border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 gap-1',
          className
        )}
      >
        <PauseCircle className="size-3" />
        Paused
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className={cn(
        'rounded-md border-red-500/35 bg-red-500/15 text-red-600 dark:text-red-400 gap-1',
        className
      )}
    >
      <ShieldX className="size-3" />
      Restricted
    </Badge>
  );
}

export function PolicyDecisionBadge({
  decision,
  className,
}: {
  decision: PolicyDecision;
  className?: string;
}) {
  if (decision === 'Allow') {
    return (
      <Badge
        variant="outline"
        className={cn(
          'rounded-md border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 gap-1',
          className
        )}
      >
        <CheckCircle2 className="size-3" />
        Allow
      </Badge>
    );
  }
  if (decision === 'Require Approval') {
    return (
      <Badge
        variant="outline"
        className={cn(
          'rounded-md border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 gap-1',
          className
        )}
      >
        <Clock className="size-3" />
        Require Approval
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className={cn(
        'rounded-md border-red-500/35 bg-red-500/15 text-red-600 dark:text-red-400 gap-1',
        className
      )}
    >
      <XCircle className="size-3" />
      Deny
    </Badge>
  );
}

export function AuditDecisionBadge({
  decision,
  className,
}: {
  decision: AuditDecision;
  className?: string;
}) {
  if (decision === 'ALLOWED') {
    return (
      <Badge
        variant="outline"
        className={cn(
          'rounded-md font-mono text-[11px] border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 gap-1',
          className
        )}
      >
        <ShieldCheck className="size-3" />
        ALLOWED
      </Badge>
    );
  }
  if (decision === 'APPROVAL REQUIRED') {
    return (
      <Badge
        variant="outline"
        className={cn(
          'rounded-md font-mono text-[11px] border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 gap-1',
          className
        )}
      >
        <AlertTriangle className="size-3" />
        APPROVAL REQUIRED
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className={cn(
        'rounded-md font-mono text-[11px] border-red-500/35 bg-red-500/15 text-red-600 dark:text-red-400 gap-1',
        className
      )}
    >
      <ShieldX className="size-3" />
      BLOCKED
    </Badge>
  );
}

export function ThreatStatusBadge({
  status,
  className,
}: {
  status: ThreatStatus;
  className?: string;
}) {
  if (status === 'Resolved') {
    return (
      <Badge
        variant="outline"
        className={cn(
          'rounded-md border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
          className
        )}
      >
        Resolved
      </Badge>
    );
  }
  if (status === 'Investigating') {
    return (
      <Badge
        variant="outline"
        className={cn(
          'rounded-md border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
          className
        )}
      >
        Investigating
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className={cn(
        'rounded-md border-red-500/35 bg-red-500/15 text-red-600 dark:text-red-400 gap-1',
        className
      )}
    >
      <span className="size-1.5 rounded-full bg-red-500 animate-ping" />
      Active
    </Badge>
  );
}
