import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Cpu,
  FileCode2,
  Play,
  Send,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SIMULATOR_RESOURCE_OPTIONS } from '@/data/agentguard-data';
import { useAgentGuard } from '@/hooks/use-agentguard';
import { SimulationInput, SimulationResult } from '@/types/agentguard';
import { RiskBadge } from '@/components/agentguard/StatusBadges';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const ACTION_OPTIONS: SimulationInput['action'][] = [
  'Read',
  'Export',
  'Execute',
  'Delete',
  'Send External',
  'Modify Permissions',
];

interface ScenarioPreset {
  label: string;
  agentId: string;
  action: SimulationInput['action'];
  resource: string;
}

const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    label: 'Read Public Docs',
    agentId: 'AGT-004',
    action: 'Read',
    resource: 'public_knowledge_base/onboarding_guide.md',
  },
  {
    label: 'Export Financial Records',
    agentId: 'AGT-001',
    action: 'Export',
    resource: 'quarterly_financial_report.xlsx',
  },
  {
    label: 'HR Payroll Export',
    agentId: 'AGT-002',
    action: 'Export',
    resource: 'employee_payroll.csv',
  },
  {
    label: 'Delete Restricted Files',
    agentId: 'AGT-003',
    action: 'Delete',
    resource: 'restricted_audit_archive/2025_q4.zip',
  },
];

export default function PolicySimulator() {
  const { state, runSimulation, queueSimulationApproval } = useAgentGuard();

  const [agentId, setAgentId] = useState<string>('AGT-002');
  const [action, setAction] = useState<SimulationInput['action']>('Export');
  const [resource, setResource] = useState<string>('employee_payroll.csv');
  const [customResource, setCustomResource] = useState<string>('');
  const [useCustomResource, setUseCustomResource] = useState<boolean>(false);
  const [recordAudit, setRecordAudit] = useState<boolean>(true);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [queuedForCurrent, setQueuedForCurrent] = useState<boolean>(false);

  const [result, setResult] = useState<SimulationResult>(() =>
    runSimulation(
      {
        agentId: 'AGT-002',
        action: 'Export',
        resource: 'employee_payroll.csv',
      },
      false
    )
  );

  const effectiveResource = useCustomResource && customResource.trim() ? customResource.trim() : resource;

  const triggerEvaluation = (override?: Partial<SimulationInput>) => {
    const nextInput: SimulationInput = {
      agentId: override?.agentId ?? agentId,
      action: override?.action ?? action,
      resource: override?.resource ?? effectiveResource,
    };
    setIsEvaluating(true);
    setQueuedForCurrent(false);

    window.setTimeout(() => {
      const evaluated = runSimulation(nextInput, recordAudit);
      setResult(evaluated);
      setIsEvaluating(false);

      if (evaluated.decision === 'Allow') {
        toast.success(`Policy Simulator: ALLOWED (${evaluated.policyId})`);
      } else if (evaluated.decision === 'Require Approval') {
        toast.warning(`Policy Simulator: APPROVAL REQUIRED (${evaluated.policyId})`);
      } else {
        toast.error(`Policy Simulator: DENIED (${evaluated.policyId})`);
      }
    }, 260);
  };

  const applyPreset = (preset: ScenarioPreset) => {
    setUseCustomResource(false);
    setAgentId(preset.agentId);
    setAction(preset.action);
    setResource(preset.resource);
    triggerEvaluation({
      agentId: preset.agentId,
      action: preset.action,
      resource: preset.resource,
    });
  };

  const handleQueueApproval = () => {
    if (queuedForCurrent) return;
    queueSimulationApproval(result, agentId, result.riskLevel);
    setQueuedForCurrent(true);
  };

  const decisionStyles = {
    Allow: {
      border: 'border-emerald-500/40',
      bg: 'bg-emerald-500/5',
      badge: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400',
      icon: ShieldCheck,
      iconColor: 'text-emerald-400',
      label: 'ALLOW',
    },
    'Require Approval': {
      border: 'border-amber-500/40',
      bg: 'bg-amber-500/5',
      badge: 'border-amber-500/40 bg-amber-500/15 text-amber-400',
      icon: Clock,
      iconColor: 'text-amber-400',
      label: 'REQUIRE APPROVAL',
    },
    Deny: {
      border: 'border-red-500/40',
      bg: 'bg-red-500/5',
      badge: 'border-red-500/40 bg-red-500/15 text-red-400',
      icon: ShieldX,
      iconColor: 'text-red-400',
      label: 'DENY',
    },
  }[result.decision];

  const DecisionIcon = decisionStyles.icon;

  return (
    <Card className="border-cyan-500/25 bg-card/90 overflow-hidden">
      <CardHeader className="border-b border-border bg-muted/20 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-cyan-500/35 bg-cyan-500/10 text-cyan-400">
              <Cpu className="size-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle className="text-base font-semibold">
                  Test Access Control — Simulate Agent Action
                </CardTitle>
                <Badge
                  variant="outline"
                  className="font-mono text-[10px] border-cyan-500/30 bg-cyan-500/10 text-cyan-400"
                >
                  <Sparkles className="size-3 mr-1" />
                  INTERACTIVE POLICY ENGINE
                </Badge>
              </div>
              <CardDescription className="mt-1 text-xs">
                Deterministic frontend policy evaluator demonstrating zero-trust enforcement against live agent status &amp; active policies.
              </CardDescription>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] text-muted-foreground mr-1">Quick scenarios:</span>
            {SCENARIO_PRESETS.map((preset) => (
              <Button
                key={preset.label}
                type="button"
                variant="outline"
                size="xs"
                onClick={() => applyPreset(preset)}
                className="rounded-md text-[11px] h-7 border-border hover:border-cyan-500/40 hover:bg-cyan-500/10"
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Request Builder */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-lg border border-border bg-muted/20 p-4">
            <div className="grid gap-3.5">
              <div className="grid gap-1.5">
                <Label className="text-xs font-medium flex items-center gap-1.5">
                  <Bot className="size-3.5 text-cyan-400" />
                  AI Agent Identity
                </Label>
                <Select value={agentId} onValueChange={(v) => v && setAgentId(v)}>
                  <SelectTrigger className="w-full h-9 text-xs bg-background">
                    <SelectValue placeholder="Select AI Agent" />
                  </SelectTrigger>
                  <SelectContent>
                    {state.agents.map((ag) => (
                      <SelectItem key={ag.id} value={ag.id} className="text-xs">
                        <span className="font-medium">{ag.name}</span>
                        <span className="text-muted-foreground ml-1.5">
                          ({ag.id} • {ag.status})
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-1.5">
                <Label className="text-xs font-medium flex items-center gap-1.5">
                  <Play className="size-3.5 text-cyan-400" />
                  Requested Action
                </Label>
                <Select
                  value={action}
                  onValueChange={(v) => v && setAction(v as SimulationInput['action'])}
                >
                  <SelectTrigger className="w-full h-9 text-xs bg-background">
                    <SelectValue placeholder="Select Action" />
                  </SelectTrigger>
                  <SelectContent>
                    {ACTION_OPTIONS.map((act) => (
                      <SelectItem key={act} value={act} className="text-xs">
                        {act}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium flex items-center gap-1.5">
                    <FileCode2 className="size-3.5 text-cyan-400" />
                    Target Resource
                  </Label>
                  <button
                    type="button"
                    onClick={() => setUseCustomResource((prev) => !prev)}
                    className="text-[11px] text-cyan-400 hover:underline cursor-pointer"
                  >
                    {useCustomResource ? 'Use preset list' : 'Enter custom path'}
                  </button>
                </div>

                {useCustomResource ? (
                  <Input
                    value={customResource}
                    onChange={(e) => setCustomResource(e.target.value)}
                    placeholder="e.g. confidential_docs/board_deck.pdf"
                    className="h-9 text-xs font-mono bg-background"
                  />
                ) : (
                  <Select value={resource} onValueChange={(v) => v && setResource(v)}>
                    <SelectTrigger className="w-full h-9 text-xs font-mono bg-background">
                      <SelectValue placeholder="Select Target Resource" />
                    </SelectTrigger>
                    <SelectContent>
                      {SIMULATOR_RESOURCE_OPTIONS.map((resOpt) => (
                        <SelectItem
                          key={resOpt.value}
                          value={resOpt.value}
                          className="text-xs font-mono"
                        >
                          {resOpt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-2 border-t border-border/70">
              <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={recordAudit}
                  onChange={(e) => setRecordAudit(e.target.checked)}
                  className="accent-cyan-400 rounded size-3.5"
                />
                Record evaluation in Activity Monitoring &amp; live KPIs
              </label>

              <Button
                type="button"
                onClick={() => triggerEvaluation()}
                disabled={isEvaluating}
                className="w-full h-9 gap-2 font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950"
              >
                <ShieldCheck className="size-4" />
                {isEvaluating ? 'Evaluating Policy Graph...' : 'Evaluate Request'}
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>

          {/* Right: Animated Decision Panel */}
          <div className="lg:col-span-7 flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${result.evaluatedAt}-${result.policyId}-${result.decision}-${result.agentName}-${result.resource}`}
                initial={{ opacity: 0, y: 8, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className={cn(
                  'flex-1 rounded-lg border-2 p-5 flex flex-col justify-between gap-4 transition-colors',
                  decisionStyles.border,
                  decisionStyles.bg
                )}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'flex size-10 shrink-0 items-center justify-center rounded-lg border bg-background/80',
                          decisionStyles.border
                        )}
                      >
                        <DecisionIcon className={cn('size-5', decisionStyles.iconColor)} />
                      </div>
                      <div>
                        <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                          Policy Enforcement Verdict
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge
                            variant="outline"
                            className={cn('font-mono text-xs font-bold px-2.5 py-0.5', decisionStyles.badge)}
                          >
                            {decisionStyles.label}
                          </Badge>
                          <RiskBadge risk={result.riskLevel} />
                        </div>
                      </div>
                    </div>

                    <span className="text-[11px] font-mono text-muted-foreground">
                      Evaluated at {result.evaluatedAt}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-md border border-border/80 bg-background/70 p-3 text-xs">
                    <div>
                      <span className="text-[11px] text-muted-foreground block">Evaluated Request</span>
                      <span className="font-medium text-foreground">
                        {result.agentName} → <span className="font-mono text-cyan-400">{result.action}</span>
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-muted-foreground block">Target Resource</span>
                      <span className="font-mono text-foreground break-all">{result.resource}</span>
                    </div>
                    <div className="sm:col-span-2 pt-2 border-t border-border/60">
                      <span className="text-[11px] text-muted-foreground block">Policy Matched</span>
                      <span className="font-semibold text-foreground">{result.policyMatched}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Security Explanation
                      </span>
                      <p className="text-foreground/90 leading-relaxed mt-0.5">{result.explanation}</p>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Recommended Next Action
                      </span>
                      <p className="text-muted-foreground leading-relaxed mt-0.5">
                        {result.recommendedAction}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-border/60 flex-wrap">
                  <span className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                    <ShieldAlert className="size-3.5 text-cyan-400" />
                    Simulated enforcement preview — no external backend required
                  </span>

                  {result.decision === 'Require Approval' && (
                    <Button
                      type="button"
                      size="sm"
                      variant={queuedForCurrent ? 'outline' : 'default'}
                      disabled={queuedForCurrent}
                      onClick={handleQueueApproval}
                      className="gap-1.5"
                    >
                      {queuedForCurrent ? (
                        <>
                          <CheckCircle2 className="size-3.5 text-emerald-400" />
                          Queued in Approval Center
                        </>
                      ) : (
                        <>
                          <Send className="size-3.5" />
                          Send to Approval Center
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
