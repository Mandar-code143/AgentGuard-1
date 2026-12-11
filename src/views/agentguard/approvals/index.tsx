import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bot,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  FileCode2,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAgentGuard } from '@/hooks/use-agentguard';
import { RiskBadge } from '@/components/agentguard/StatusBadges';
import { ApprovalRequest } from '@/types/agentguard';

export default function ApprovalsPage() {
  const { state, pendingApprovalsCount, approveRequest, rejectRequest } = useAgentGuard();

  const [selectedRequest, setSelectedRequest] = useState<ApprovalRequest | null>(null);
  const [reviewNote, setReviewNote] = useState('');

  const pendingRequests = state.approvals.filter((a) => a.status === 'pending');
  const historyRequests = state.approvals.filter((a) => a.status !== 'pending');

  const handleActionFromModal = (action: 'approve' | 'reject') => {
    if (!selectedRequest) return;
    if (action === 'approve') {
      approveRequest(selectedRequest.id, reviewNote.trim() || undefined);
    } else {
      rejectRequest(selectedRequest.id, reviewNote.trim() || undefined);
    }
    setReviewNote('');
    setSelectedRequest(null);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight">Approval Center</h1>
            <Badge
              variant="outline"
              className="border-amber-500/35 bg-amber-500/15 text-amber-400 font-mono text-xs"
            >
              {String(pendingApprovalsCount).padStart(2, '0')} Pending
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Human-in-the-loop governance queue for high-impact AI agent actions
          </p>
        </div>
      </div>

      <Tabs defaultValue="pending" className="w-full flex flex-col gap-4">
        <TabsList className="w-fit">
          <TabsTrigger value="pending" className="text-xs gap-1.5">
            <Clock className="size-3.5" />
            Pending Queue ({String(pendingApprovalsCount).padStart(2, '0')})
          </TabsTrigger>
          <TabsTrigger value="history" className="text-xs gap-1.5">
            <CheckCircle2 className="size-3.5" />
            Decision History ({historyRequests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-4">
          {pendingRequests.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center flex flex-col items-center gap-2">
                <CheckCircle2 className="size-10 text-emerald-400" />
                <h3 className="text-sm font-semibold">All Pending Approvals Cleared</h3>
                <p className="text-xs text-muted-foreground max-w-md">
                  No gated AI agent requests are currently waiting for review. You can simulate a new approval-gated request from the Overview Policy Simulator.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <AnimatePresence mode="popLayout">
                {pendingRequests.map((req) => (
                  <motion.div
                    key={req.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card className="h-full flex flex-col justify-between border-amber-500/25 bg-card/90">
                      <CardHeader className="border-b border-border pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="size-9 rounded-md border border-amber-500/30 bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                              <Bot className="size-4.5" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <CardTitle className="text-sm">{req.agentName}</CardTitle>
                                <span className="text-[11px] font-mono text-muted-foreground">
                                  {req.agentId}
                                </span>
                              </div>
                              <CardDescription className="text-[11px] mt-0.5">
                                {req.department} • {req.timestamp} • {req.id}
                              </CardDescription>
                            </div>
                          </div>
                          <RiskBadge risk={req.riskLevel} />
                        </div>
                      </CardHeader>

                      <CardContent className="p-4 flex flex-col gap-3 flex-1 justify-between text-xs">
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-md border border-border bg-muted/20 p-3">
                            <div>
                              <span className="text-[11px] text-muted-foreground block">
                                Requested Action
                              </span>
                              <span className="font-semibold text-foreground">
                                {req.requestedAction}
                              </span>
                            </div>
                            <div>
                              <span className="text-[11px] text-muted-foreground block">
                                Target Resource
                              </span>
                              <span className="font-mono text-cyan-400 break-all">
                                {req.targetResource}
                              </span>
                            </div>
                          </div>

                          <div>
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                              <ShieldAlert className="size-3 text-amber-400" />
                              Reason Approval Is Required
                            </span>
                            <p className="text-foreground/90 mt-1 leading-relaxed">{req.reason}</p>
                          </div>

                          <div className="rounded-md border border-border/80 bg-background/60 p-2.5">
                            <span className="text-[10px] font-mono uppercase text-muted-foreground block mb-1">
                              Proposed Action Payload
                            </span>
                            <code className="text-[11px] font-mono text-cyan-300 break-all">
                              {req.proposedDetails.commandOrQuery}
                            </code>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-border/70 flex-wrap">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setReviewNote('');
                              setSelectedRequest(req);
                            }}
                            className="gap-1.5"
                          >
                            <Eye className="size-3.5" />
                            View Details
                          </Button>

                          <div className="flex items-center gap-2 ml-auto">
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => rejectRequest(req.id)}
                              className="gap-1.5"
                            >
                              <X className="size-3.5" />
                              Reject
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => approveRequest(req.id)}
                              className="gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white"
                            >
                              <Check className="size-3.5" />
                              Approve
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <div className="grid grid-cols-1 gap-3">
            {historyRequests.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    {item.status === 'approved' ? (
                      <CheckCircle2 className="size-5 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="size-5 text-red-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-foreground">{item.agentName}</span>
                        <span className="font-mono text-muted-foreground">({item.id})</span>
                        <RiskBadge risk={item.riskLevel} />
                      </div>
                      <p className="text-muted-foreground mt-0.5">
                        {item.requestedAction} •{' '}
                        <span className="font-mono">{item.targetResource}</span>
                      </p>
                      {item.reviewNote && (
                        <p className="text-[11px] text-muted-foreground italic mt-0.5">
                          Note: “{item.reviewNote}” — {item.reviewedBy} ({item.reviewedAt})
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      item.status === 'approved'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 uppercase font-mono'
                        : 'border-red-500/30 bg-red-500/10 text-red-400 uppercase font-mono'
                    }
                  >
                    {item.status}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Request Inspection Modal */}
      <Dialog
        open={Boolean(selectedRequest)}
        onOpenChange={(open) => !open && setSelectedRequest(null)}
      >
        <DialogContent className="sm:max-w-lg">
          {selectedRequest && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <DialogTitle>Review Request {selectedRequest.id}</DialogTitle>
                  <RiskBadge risk={selectedRequest.riskLevel} />
                </div>
                <DialogDescription>
                  {selectedRequest.agentName} ({selectedRequest.agentId}) •{' '}
                  {selectedRequest.department}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3 rounded-md border border-border p-3 bg-muted/20">
                  <div>
                    <span className="text-[11px] text-muted-foreground block">Initiator</span>
                    <span className="font-medium">{selectedRequest.proposedDetails.initiator}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-muted-foreground block">Policy Matched</span>
                    <span className="font-medium">
                      {selectedRequest.proposedDetails.policyMatched}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-muted-foreground block">Scope / Volume</span>
                    <span className="font-medium">
                      {selectedRequest.proposedDetails.estimatedRecords ?? 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-muted-foreground block">Destination</span>
                    <span className="font-medium">
                      {selectedRequest.proposedDetails.destination ?? 'Internal'}
                    </span>
                  </div>
                </div>

                <div className="rounded-md border border-border p-3 bg-background/80">
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-1">
                    <FileCode2 className="size-3.5 text-cyan-400" />
                    Proposed Action Details
                  </div>
                  <code className="font-mono text-[11px] text-cyan-300 break-all">
                    {selectedRequest.proposedDetails.commandOrQuery}
                  </code>
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="review-note">Reviewer Decision Note (optional)</Label>
                  <Textarea
                    id="review-note"
                    rows={2}
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    placeholder="Add audit justification for approving or rejecting..."
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedRequest(null)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleActionFromModal('reject')}
                  className="gap-1.5"
                >
                  <X className="size-3.5" /> Reject
                </Button>
                <Button
                  onClick={() => handleActionFromModal('approve')}
                  className="gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  <Check className="size-3.5" /> Approve
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
