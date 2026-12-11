import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { evaluatePolicySimulation, INITIAL_STATE } from '@/data/agentguard-data';
import {
  AccessPolicy,
  ActivityLogEntry,
  AgentGuardSettings,
  AgentGuardState,
  AgentStatus,
  AIAgent,
  ApprovalRequest,
  RiskLevel,
  RoleName,
  RolePermissionMatrix,
  SimulationInput,
  SimulationResult,
  TeamMember,
} from '@/types/agentguard';
import { AgentGuardContext } from './context';

const STORAGE_KEY = 'agentguard_demo_state_v1';

function loadInitialState(): AgentGuardState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AgentGuardState>;
    if (!parsed || !Array.isArray(parsed.agents) || !Array.isArray(parsed.policies)) {
      return INITIAL_STATE;
    }
    return {
      ...INITIAL_STATE,
      ...parsed,
      settings: {
        ...INITIAL_STATE.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return INITIAL_STATE;
  }
}

function nowTimeString(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function nextEventId(logs: ActivityLogEntry[]): string {
  const numericIds = logs
    .map((l) => Number.parseInt(l.eventId.replace('EVT-', ''), 10))
    .filter((n) => !Number.isNaN(n));
  const max = numericIds.length ? Math.max(...numericIds) : 90428;
  return `EVT-${max + 1}`;
}

export function AgentGuardProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AgentGuardState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [state]);

  const registeredAgentsCount = state.agents.length;
  const activeAgentsCount = useMemo(
    () => state.agents.filter((a) => a.status === 'Active').length,
    [state.agents]
  );
  const pendingApprovalsCount = useMemo(
    () => state.approvals.filter((a) => a.status === 'pending').length,
    [state.approvals]
  );
  const unresolvedThreatsCount = useMemo(
    () => state.threats.filter((t) => t.status !== 'Resolved').length,
    [state.threats]
  );

  // Baseline Security Score starts at 96/100 with initial seeded state:
  // 5 unresolved threats (2 critical, 2 high, 1 medium), 8/8 policies enabled, strictMode true.
  const securityScore = useMemo(() => {
    const initialUnresolved = INITIAL_STATE.threats.filter((t) => t.status !== 'Resolved').length;
    const resolvedDelta = initialUnresolved - unresolvedThreatsCount;
    const disabledPolicies = state.policies.filter((p) => !p.enabled).length;
    const strictBonus = state.settings.zeroTrustStrictMode ? 0 : -4;
    const quarantineBonus = state.settings.autoQuarantineOnRepeatedDenials ? 0 : -2;
    const raw = 96 + resolvedDelta * 1 - disabledPolicies * 2 + strictBonus + quarantineBonus;
    return Math.max(40, Math.min(100, raw));
  }, [
    unresolvedThreatsCount,
    state.policies,
    state.settings.zeroTrustStrictMode,
    state.settings.autoQuarantineOnRepeatedDenials,
  ]);

  const toggleAgentStatus = useCallback((agentId: string) => {
    setState((prev) => {
      const target = prev.agents.find((a) => a.id === agentId);
      if (!target || target.status === 'Restricted') return prev;
      const nextStatus: AgentStatus = target.status === 'Active' ? 'Paused' : 'Active';
      const updatedAgents = prev.agents.map((a) =>
        a.id === agentId ? { ...a, status: nextStatus, lastActivity: 'Just now' } : a
      );
      const logEntry: ActivityLogEntry = {
        eventId: nextEventId(prev.activityLogs),
        timestamp: nowTimeString(),
        dateBucket: 'Today',
        agentId: target.id,
        agentName: target.name,
        action: nextStatus === 'Paused' ? 'Pause Agent' : 'Resume Agent',
        resource: `agent_registry/${target.id}`,
        policyEvaluated: 'Admin Lifecycle Control',
        decision: 'ALLOWED',
        riskLevel: 'Low',
        sourceIp: '10.24.0.10',
        latencyMs: 5,
      };
      toast.success(
        nextStatus === 'Paused'
          ? `${target.name} paused — runtime execution suspended.`
          : `${target.name} resumed — active policy monitoring restored.`
      );
      return {
        ...prev,
        agents: updatedAgents,
        activityLogs: [logEntry, ...prev.activityLogs],
      };
    });
  }, []);

  const revokeAgentAccess = useCallback((agentId: string) => {
    setState((prev) => {
      const target = prev.agents.find((a) => a.id === agentId);
      if (!target) return prev;
      const updatedAgents = prev.agents.map((a) =>
        a.id === agentId
          ? {
              ...a,
              status: 'Restricted' as const,
              permissionLevel: 'Quarantined — Access Revoked',
              lastActivity: 'Just now',
              scopes: a.scopes.map((s) => ({ ...s, granted: false })),
            }
          : a
      );
      const logEntry: ActivityLogEntry = {
        eventId: nextEventId(prev.activityLogs),
        timestamp: nowTimeString(),
        dateBucket: 'Today',
        agentId: target.id,
        agentName: target.name,
        action: 'Revoke Access',
        resource: `iam_tokens/${target.id}`,
        policyEvaluated: 'Zero-Trust Access Revocation',
        decision: 'BLOCKED',
        riskLevel: 'High',
        sourceIp: '10.24.0.10',
        latencyMs: 4,
      };
      toast.error(`Access revoked for ${target.name} (${target.id}). All scopes quarantined.`);
      return {
        ...prev,
        agents: updatedAgents,
        activityLogs: [logEntry, ...prev.activityLogs],
        blockedActionsToday: prev.blockedActionsToday + 1,
      };
    });
  }, []);

  const restoreAgentAccess = useCallback((agentId: string) => {
    setState((prev) => {
      const target = prev.agents.find((a) => a.id === agentId);
      if (!target) return prev;
      const updatedAgents = prev.agents.map((a) =>
        a.id === agentId
          ? {
              ...a,
              status: 'Active' as const,
              permissionLevel: 'Standard Restored Scope',
              lastActivity: 'Just now',
              scopes: a.scopes.map((s, idx) => (idx === 0 ? { ...s, granted: true } : s)),
            }
          : a
      );
      const logEntry: ActivityLogEntry = {
        eventId: nextEventId(prev.activityLogs),
        timestamp: nowTimeString(),
        dateBucket: 'Today',
        agentId: target.id,
        agentName: target.name,
        action: 'Restore Access',
        resource: `iam_tokens/${target.id}`,
        policyEvaluated: 'Admin Lifecycle Control',
        decision: 'ALLOWED',
        riskLevel: 'Medium',
        sourceIp: '10.24.0.10',
        latencyMs: 6,
      };
      toast.success(`${target.name} restored to Active with baseline read scope.`);
      return {
        ...prev,
        agents: updatedAgents,
        activityLogs: [logEntry, ...prev.activityLogs],
      };
    });
  }, []);

  const toggleAgentScope = useCallback((agentId: string, resource: string) => {
    setState((prev) => {
      const target = prev.agents.find((a) => a.id === agentId);
      if (!target) return prev;
      let nextGranted = false;
      const updatedAgents = prev.agents.map((a) => {
        if (a.id !== agentId) return a;
        return {
          ...a,
          scopes: a.scopes.map((s) => {
            if (s.resource !== resource) return s;
            nextGranted = !s.granted;
            return { ...s, granted: nextGranted };
          }),
        };
      });
      toast.info(
        `${nextGranted ? 'Granted' : 'Revoked'} scope "${resource}" on ${target.name}.`
      );
      return { ...prev, agents: updatedAgents };
    });
  }, []);

  const registerAgent = useCallback(
    (agent: Omit<AIAgent, 'id' | 'requestsToday' | 'blockedToday' | 'lastActivity'>) => {
      setState((prev) => {
        const nextNum = prev.agents.length + 1;
        const id = `AGT-${String(nextNum).padStart(3, '0')}`;
        const newAgent: AIAgent = {
          ...agent,
          id,
          requestsToday: 0,
          blockedToday: 0,
          lastActivity: 'Just registered',
        };
        const logEntry: ActivityLogEntry = {
          eventId: nextEventId(prev.activityLogs),
          timestamp: nowTimeString(),
          dateBucket: 'Today',
          agentId: id,
          agentName: agent.name,
          action: 'Register Agent',
          resource: `agent_registry/${id}`,
          policyEvaluated: 'Zero-Trust Onboarding',
          decision: 'ALLOWED',
          riskLevel: agent.riskClassification,
          sourceIp: '10.24.0.10',
          latencyMs: 9,
        };
        toast.success(`Registered ${agent.name} (${id}).`);
        return {
          ...prev,
          agents: [newAgent, ...prev.agents],
          activityLogs: [logEntry, ...prev.activityLogs],
        };
      });
    },
    []
  );

  const togglePolicyEnabled = useCallback((policyId: string) => {
    setState((prev) => {
      const target = prev.policies.find((p) => p.id === policyId);
      if (!target) return prev;
      const nextEnabled = !target.enabled;
      const updated = prev.policies.map((p) =>
        p.id === policyId ? { ...p, enabled: nextEnabled, updatedAt: 'Just now' } : p
      );
      toast[nextEnabled ? 'success' : 'warning'](
        `Policy "${target.name}" ${nextEnabled ? 'enabled' : 'disabled'}.`
      );
      return { ...prev, policies: updated };
    });
  }, []);

  const addPolicy = useCallback(
    (policy: Omit<AccessPolicy, 'id' | 'hitCount' | 'updatedAt'>) => {
      setState((prev) => {
        const numericIds = prev.policies
          .map((p) => Number.parseInt(p.id.replace('POL-', ''), 10))
          .filter((n) => !Number.isNaN(n));
        const max = numericIds.length ? Math.max(...numericIds) : 108;
        const newPolicy: AccessPolicy = {
          ...policy,
          id: `POL-${max + 1}`,
          hitCount: 0,
          updatedAt: 'Just now',
        };
        toast.success(`Created access policy "${newPolicy.name}" (${newPolicy.id}).`);
        return { ...prev, policies: [newPolicy, ...prev.policies] };
      });
    },
    []
  );

  const updatePolicy = useCallback((policy: AccessPolicy) => {
    setState((prev) => {
      const updated = prev.policies.map((p) =>
        p.id === policy.id ? { ...policy, updatedAt: 'Just now' } : p
      );
      toast.success(`Updated policy "${policy.name}".`);
      return { ...prev, policies: updated };
    });
  }, []);

  const deletePolicy = useCallback((policyId: string) => {
    setState((prev) => {
      const target = prev.policies.find((p) => p.id === policyId);
      toast.warning(`Removed policy "${target?.name ?? policyId}".`);
      return {
        ...prev,
        policies: prev.policies.filter((p) => p.id !== policyId),
      };
    });
  }, []);

  const approveRequest = useCallback((approvalId: string, note?: string) => {
    setState((prev) => {
      const target = prev.approvals.find((a) => a.id === approvalId);
      if (!target || target.status !== 'pending') return prev;
      const updatedApprovals = prev.approvals.map((a) =>
        a.id === approvalId
          ? {
              ...a,
              status: 'approved' as const,
              reviewedBy: 'Security Administrator',
              reviewedAt: 'Just now',
              reviewNote: note || 'Approved by Security Operations.',
            }
          : a
      );
      const logEntry: ActivityLogEntry = {
        eventId: nextEventId(prev.activityLogs),
        timestamp: nowTimeString(),
        dateBucket: 'Today',
        agentId: target.agentId,
        agentName: target.agentName,
        action: `${target.requestedAction} (Approved)`,
        resource: target.targetResource,
        policyEvaluated: target.proposedDetails.policyMatched,
        decision: 'ALLOWED',
        riskLevel: target.riskLevel,
        sourceIp: '10.24.0.10',
        latencyMs: 11,
      };
      toast.success(`Approved ${target.agentName}: ${target.requestedAction}.`);
      return {
        ...prev,
        approvals: updatedApprovals,
        activityLogs: [logEntry, ...prev.activityLogs],
        totalRequestsToday: prev.totalRequestsToday + 1,
      };
    });
  }, []);

  const rejectRequest = useCallback((approvalId: string, note?: string) => {
    setState((prev) => {
      const target = prev.approvals.find((a) => a.id === approvalId);
      if (!target || target.status !== 'pending') return prev;
      const updatedApprovals = prev.approvals.map((a) =>
        a.id === approvalId
          ? {
              ...a,
              status: 'rejected' as const,
              reviewedBy: 'Security Administrator',
              reviewedAt: 'Just now',
              reviewNote: note || 'Rejected by Security Operations.',
            }
          : a
      );
      const logEntry: ActivityLogEntry = {
        eventId: nextEventId(prev.activityLogs),
        timestamp: nowTimeString(),
        dateBucket: 'Today',
        agentId: target.agentId,
        agentName: target.agentName,
        action: `${target.requestedAction} (Rejected)`,
        resource: target.targetResource,
        policyEvaluated: target.proposedDetails.policyMatched,
        decision: 'BLOCKED',
        riskLevel: target.riskLevel,
        sourceIp: '10.24.0.10',
        latencyMs: 7,
      };
      toast.error(`Rejected ${target.agentName}: ${target.requestedAction}. Action blocked.`);
      return {
        ...prev,
        approvals: updatedApprovals,
        activityLogs: [logEntry, ...prev.activityLogs],
        totalRequestsToday: prev.totalRequestsToday + 1,
        blockedActionsToday: prev.blockedActionsToday + 1,
      };
    });
  }, []);

  const resolveThreat = useCallback((threatId: string) => {
    setState((prev) => {
      const target = prev.threats.find((t) => t.id === threatId);
      if (!target || target.status === 'Resolved') return prev;
      const updated = prev.threats.map((t) =>
        t.id === threatId ? { ...t, status: 'Resolved' as const } : t
      );
      const logEntry: ActivityLogEntry = {
        eventId: nextEventId(prev.activityLogs),
        timestamp: nowTimeString(),
        dateBucket: 'Today',
        agentId: target.affectedAgentId,
        agentName: target.affectedAgentName,
        action: 'Resolve Threat Alert',
        resource: `${target.id} — ${target.title}`,
        policyEvaluated: 'SOC Incident Response',
        decision: 'ALLOWED',
        riskLevel: target.severity,
        sourceIp: '10.24.0.10',
        latencyMs: 6,
      };
      toast.success(`Marked "${target.title}" as Resolved.`);
      return {
        ...prev,
        threats: updated,
        activityLogs: [logEntry, ...prev.activityLogs],
      };
    });
  }, []);

  const investigateThreat = useCallback((threatId: string) => {
    setState((prev) => {
      const target = prev.threats.find((t) => t.id === threatId);
      if (!target) return prev;
      const updated = prev.threats.map((t) =>
        t.id === threatId ? { ...t, status: 'Investigating' as const } : t
      );
      toast.info(`Threat ${target.id} moved to Investigating status.`);
      return { ...prev, threats: updated };
    });
  }, []);

  const toggleRolePermission = useCallback(
    (role: RoleName, perm: keyof Omit<RolePermissionMatrix, 'role' | 'description'>) => {
      setState((prev) => {
        const updated = prev.roles.map((r) =>
          r.role === role ? { ...r, [perm]: !r[perm] } : r
        );
        toast.info(`Updated "${role}" permission matrix.`);
        return { ...prev, roles: updated };
      });
    },
    []
  );

  const updateMemberRole = useCallback((memberId: string, role: RoleName) => {
    setState((prev) => {
      const target = prev.teamMembers.find((m) => m.id === memberId);
      const updated = prev.teamMembers.map((m) =>
        m.id === memberId ? { ...m, role } : m
      );
      toast.success(`Updated ${target?.name ?? 'member'} role to ${role}.`);
      return { ...prev, teamMembers: updated };
    });
  }, []);

  const addTeamMember = useCallback(
    (member: Omit<TeamMember, 'id' | 'lastActive' | 'status'>) => {
      setState((prev) => {
        const id = `USR-${String(prev.teamMembers.length + 1).padStart(2, '0')}`;
        const newMember: TeamMember = {
          ...member,
          id,
          status: 'Active',
          lastActive: 'Just added',
        };
        toast.success(`Added ${member.name} (${member.role}) to AGENTGUARD RBAC.`);
        return { ...prev, teamMembers: [newMember, ...prev.teamMembers] };
      });
    },
    []
  );

  const updateSettings = useCallback((partial: Partial<AgentGuardSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
    toast.success('Security configuration saved.');
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
    toast.success('Demo environment reset to clean baseline telemetry.');
  }, []);

  const runSimulation = useCallback(
    (input: SimulationInput, recordToAudit = true): SimulationResult => {
      const result = evaluatePolicySimulation(
        input,
        state.agents,
        state.policies,
        state.settings.zeroTrustStrictMode
      );

      if (recordToAudit) {
        setState((prev) => {
          const logEntry: ActivityLogEntry = {
            eventId: nextEventId(prev.activityLogs),
            timestamp: nowTimeString(),
            dateBucket: 'Today',
            agentId: input.agentId,
            agentName: result.agentName,
            action: `${input.action} (Simulated)`,
            resource: input.resource,
            policyEvaluated: result.policyMatched,
            decision: result.auditDecision,
            riskLevel: result.riskLevel,
            sourceIp: '10.24.0.99',
            latencyMs: 9,
          };
          const updatedPolicies = prev.policies.map((p) =>
            p.id === result.policyId ? { ...p, hitCount: p.hitCount + 1 } : p
          );
          const updatedAgents = prev.agents.map((a) =>
            a.id === input.agentId
              ? {
                  ...a,
                  requestsToday: a.requestsToday + 1,
                  blockedToday:
                    result.decision === 'Deny' ? a.blockedToday + 1 : a.blockedToday,
                  lastActivity: 'Just now',
                }
              : a
          );
          return {
            ...prev,
            agents: updatedAgents,
            policies: updatedPolicies,
            activityLogs: [logEntry, ...prev.activityLogs],
            totalRequestsToday: prev.totalRequestsToday + 1,
            blockedActionsToday:
              result.decision === 'Deny'
                ? prev.blockedActionsToday + 1
                : prev.blockedActionsToday,
          };
        });
      }

      return result;
    },
    [state.agents, state.policies, state.settings.zeroTrustStrictMode]
  );

  const queueSimulationApproval = useCallback(
    (result: SimulationResult, agentId: string, riskLevel: RiskLevel) => {
      setState((prev) => {
        const agent = prev.agents.find((a) => a.id === agentId);
        const numericIds = prev.approvals
          .map((a) => Number.parseInt(a.id.replace('APR-', ''), 10))
          .filter((n) => !Number.isNaN(n));
        const max = numericIds.length ? Math.max(...numericIds) : 4094;
        const newApproval: ApprovalRequest = {
          id: `APR-${max + 1}`,
          agentId,
          agentName: result.agentName,
          department: agent?.department ?? 'Operations',
          requestedAction: `${result.action} on ${result.resource}`,
          targetResource: result.resource,
          riskLevel,
          reason: `Triggered ${result.policyMatched}: ${result.explanation}`,
          timestamp: 'Just now',
          proposedDetails: {
            commandOrQuery: `${result.action.toUpperCase()} target="${result.resource}"`,
            estimatedRecords: 'Simulated policy evaluation payload',
            destination: 'Human Approval Gate',
            policyMatched: result.policyMatched,
            initiator: 'Policy Simulator Test',
          },
          status: 'pending',
        };
        toast.info(`Queued ${newApproval.id} in Approval Center.`);
        return {
          ...prev,
          approvals: [newApproval, ...prev.approvals],
        };
      });
    },
    []
  );

  const value = useMemo(
    () => ({
      state,
      registeredAgentsCount,
      activeAgentsCount,
      pendingApprovalsCount,
      unresolvedThreatsCount,
      securityScore,
      toggleAgentStatus,
      revokeAgentAccess,
      restoreAgentAccess,
      toggleAgentScope,
      registerAgent,
      togglePolicyEnabled,
      addPolicy,
      updatePolicy,
      deletePolicy,
      approveRequest,
      rejectRequest,
      resolveThreat,
      investigateThreat,
      toggleRolePermission,
      updateMemberRole,
      addTeamMember,
      updateSettings,
      resetDemoData,
      runSimulation,
      queueSimulationApproval,
    }),
    [
      state,
      registeredAgentsCount,
      activeAgentsCount,
      pendingApprovalsCount,
      unresolvedThreatsCount,
      securityScore,
      toggleAgentStatus,
      revokeAgentAccess,
      restoreAgentAccess,
      toggleAgentScope,
      registerAgent,
      togglePolicyEnabled,
      addPolicy,
      updatePolicy,
      deletePolicy,
      approveRequest,
      rejectRequest,
      resolveThreat,
      investigateThreat,
      toggleRolePermission,
      updateMemberRole,
      addTeamMember,
      updateSettings,
      resetDemoData,
      runSimulation,
      queueSimulationApproval,
    ]
  );

  return <AgentGuardContext.Provider value={value}>{children}</AgentGuardContext.Provider>;
}
