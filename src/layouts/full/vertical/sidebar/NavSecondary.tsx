import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';
import { useAgentGuard } from '@/hooks/use-agentguard';

export function NavSecondary() {
  const { securityScore, state } = useAgentGuard();
  const enabledPolicies = state.policies.filter((p) => p.enabled).length;

  return (
    <div className="-mx-4 border-t border-b border-border px-4 py-4 bg-muted/20">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-emerald-400 shrink-0" />
            <span className="font-semibold text-xs tracking-wide uppercase text-foreground">
              Policy Engine
            </span>
          </div>
          <span className="text-xs font-mono font-semibold text-cyan-400">
            {securityScore}/100
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-foreground/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all duration-500"
            style={{ width: `${securityScore}%` }}
          />
        </div>

        <p className="text-[11px] leading-4 text-muted-foreground">
          {enabledPolicies}/{state.policies.length} rules active •{' '}
          {state.settings.zeroTrustStrictMode ? 'Zero-Trust ON' : 'Standard Mode'}
        </p>

        <Link
          to="/approvals"
          className="w-full h-8 flex items-center justify-center bg-primary/15 border border-primary/30 text-primary hover:bg-primary/25 rounded-md text-xs font-medium transition-colors"
        >
          Review Pending Queue
        </Link>
      </div>
    </div>
  );
}
