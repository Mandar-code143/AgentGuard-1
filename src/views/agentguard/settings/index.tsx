import { useState } from 'react';
import {
  Bell,
  Clock,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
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

export default function SettingsPage() {
  const { state, updateSettings, resetDemoData } = useAgentGuard();
  const { settings } = state;
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Settings &amp; Governance Controls</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Configure zero-trust policy thresholds, notifications, session security, and demo persistence
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Security Configuration */}
        <Card>
          <CardHeader className="border-b border-border pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ShieldCheck className="size-4 text-cyan-400" />
              Security Configuration
            </CardTitle>
            <CardDescription className="text-xs">
              Core zero-trust enforcement toggles for runtime policy evaluation
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-4 text-xs">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-foreground">Zero-Trust Strict Mode</div>
                <div className="text-muted-foreground">
                  Gate unrecognized write/export/exec actions unless explicitly allowed
                </div>
              </div>
              <Switch
                checked={settings.zeroTrustStrictMode}
                onCheckedChange={(v) => updateSettings({ zeroTrustStrictMode: v })}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-foreground">Auto-Quarantine on Repeated Denials</div>
                <div className="text-muted-foreground">
                  Restrict agent tokens automatically after 4 policy violations in 2 minutes
                </div>
              </div>
              <Switch
                checked={settings.autoQuarantineOnRepeatedDenials}
                onCheckedChange={(v) => updateSettings({ autoQuarantineOnRepeatedDenials: v })}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-foreground">PII Redaction in Audit Logs</div>
                <div className="text-muted-foreground">
                  Mask SSNs, API keys, and payment tokens in telemetry streams
                </div>
              </div>
              <Switch
                checked={settings.piiRedactionInLogs}
                onCheckedChange={(v) => updateSettings({ piiRedactionInLogs: v })}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-foreground">Require Justification on High Risk</div>
                <div className="text-muted-foreground">
                  Prompt reviewers for audit rationale on High &amp; Critical approvals
                </div>
              </div>
              <Switch
                checked={settings.requireJustificationOnHighRisk}
                onCheckedChange={(v) => updateSettings({ requireJustificationOnHighRisk: v })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notification Preferences */}
        <Card>
          <CardHeader className="border-b border-border pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Bell className="size-4 text-amber-400" />
              Notification Preferences
            </CardTitle>
            <CardDescription className="text-xs">
              Real-time alert routing for SOC officers and approval reviewers
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-4 text-xs">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-foreground">Critical Threat Alerts</div>
                <div className="text-muted-foreground">
                  Immediate push banner when Critical severity threats fire
                </div>
              </div>
              <Switch
                checked={settings.notifyCriticalThreats}
                onCheckedChange={(v) => updateSettings({ notifyCriticalThreats: v })}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-foreground">Pending Approval Alerts</div>
                <div className="text-muted-foreground">
                  Notify assigned reviewers when requests enter Approval Center
                </div>
              </div>
              <Switch
                checked={settings.notifyPendingApprovals}
                onCheckedChange={(v) => updateSettings({ notifyPendingApprovals: v })}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-foreground">SIEM Webhook Streaming</div>
                <div className="text-muted-foreground">
                  Forward JSON audit events to Splunk / Datadog SIEM endpoint
                </div>
              </div>
              <Switch
                checked={settings.siemWebhookEnabled}
                onCheckedChange={(v) => updateSettings({ siemWebhookEnabled: v })}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-foreground">Slack #secops-agents Escalation</div>
                <div className="text-muted-foreground">
                  Post blocked high-risk attempts to SecOps triage channel
                </div>
              </div>
              <Switch
                checked={settings.slackAlertsEnabled}
                onCheckedChange={(v) => updateSettings({ slackAlertsEnabled: v })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Approval Thresholds */}
        <Card>
          <CardHeader className="border-b border-border pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Sliders className="size-4 text-emerald-400" />
              Approval Thresholds
            </CardTitle>
            <CardDescription className="text-xs">
              Configure automatic expiration and export volume limits
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 grid gap-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="exp-hours">Approval Expiry (Hours)</Label>
                <Input
                  id="exp-hours"
                  type="number"
                  min={1}
                  max={72}
                  value={settings.approvalExpiryHours}
                  onChange={(e) =>
                    updateSettings({ approvalExpiryHours: Math.max(1, Number(e.target.value) || 4) })
                  }
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="max-mb">Max Unapproved Export (MB)</Label>
                <Input
                  id="max-mb"
                  type="number"
                  min={0}
                  max={500}
                  value={settings.maxUnapprovedExportMb}
                  onChange={(e) =>
                    updateSettings({
                      maxUnapprovedExportMb: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                />
              </div>
            </div>

            <div className="grid gap-1.5">
              <Label>Dual-Reviewer Minimum Risk Level</Label>
              <Select
                value={settings.dualReviewMinRisk}
                onValueChange={(v) =>
                  v && updateSettings({ dualReviewMinRisk: v as 'High' | 'Critical' })
                }
              >
                <SelectTrigger className="w-full h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="High" className="text-xs">High &amp; Critical</SelectItem>
                  <SelectItem value="Critical" className="text-xs">Critical Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Session Settings */}
        <Card>
          <CardHeader className="border-b border-border pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Lock className="size-4 text-blue-400" />
              Session &amp; Audit Retention
            </CardTitle>
            <CardDescription className="text-xs">
              Operator console timeout, MFA gates, and telemetry retention
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 grid gap-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="sess-min" className="flex items-center gap-1">
                  <Clock className="size-3" /> Session Timeout (Mins)
                </Label>
                <Input
                  id="sess-min"
                  type="number"
                  min={5}
                  max={480}
                  value={settings.sessionTimeoutMinutes}
                  onChange={(e) =>
                    updateSettings({
                      sessionTimeoutMinutes: Math.max(5, Number(e.target.value) || 30),
                    })
                  }
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="ret-days">Audit Retention (Days)</Label>
                <Input
                  id="ret-days"
                  type="number"
                  min={30}
                  max={3650}
                  value={settings.auditRetentionDays}
                  onChange={(e) =>
                    updateSettings({
                      auditRetentionDays: Math.max(30, Number(e.target.value) || 365),
                    })
                  }
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-1">
              <div>
                <div className="font-medium text-foreground">Require MFA for Policy Edits</div>
                <div className="text-muted-foreground">
                  Enforce hardware key / TOTP re-verification on Deny rule edits
                </div>
              </div>
              <Switch
                checked={settings.requireMfaForPolicyEdits}
                onCheckedChange={(v) => updateSettings({ requireMfaForPolicyEdits: v })}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Demo Data Reset Control */}
      <Card className="border-red-500/30 bg-red-500/5">
        <CardContent className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Demo Data Reset Control</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Restore all 12 AI agents, 8 access policies, 4 pending approvals, threat alerts, audit logs, and RBAC roles back to clean hackathon demo defaults.
            </p>
          </div>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => setConfirmResetOpen(true)}
            className="gap-1.5"
          >
            <RotateCcw className="size-3.5" />
            Reset Demo Data
          </Button>
        </CardContent>
      </Card>

      <AlertDialog open={confirmResetOpen} onOpenChange={setConfirmResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset All Demo Data?</AlertDialogTitle>
            <AlertDialogDescription>
              This clears localStorage changes and restores AGENTGUARD to its seeded hackathon demonstration state (12 agents, 09 active, 04 pending approvals, Security Score 96/100).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                resetDemoData();
                setConfirmResetOpen(false);
              }}
            >
              Reset Demo Data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
