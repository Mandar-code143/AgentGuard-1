import { createContext } from 'react';
import {
  AccessPolicy,
  AgentGuardSettings,
  AgentGuardState,
  AIAgent,
  RiskLevel,
  RoleName,
  RolePermissionMatrix,
  SimulationInput,
  SimulationResult,
  TeamMember,
} from '@/types/agentguard';

export interface AgentGuardContextValue {
  state: AgentGuardState;
  // Derived KPIs
  registeredAgentsCount: number;
  activeAgentsCount: number;
  pendingApprovalsCount: number;
  unresolvedThreatsCount: number;
  securityScore: number;
  // Agent actions
  toggleAgentStatus: (agentId: string) => void;
  revokeAgentAccess: (agentId: string) => void;
  restoreAgentAccess: (agentId: string) => void;
  toggleAgentScope: (agentId: string, resource: string) => void;
  registerAgent: (agent: Omit<AIAgent, 'id' | 'requestsToday' | 'blockedToday' | 'lastActivity'>) => void;
  // Policy actions
  togglePolicyEnabled: (policyId: string) => void;
  addPolicy: (policy: Omit<AccessPolicy, 'id' | 'hitCount' | 'updatedAt'>) => void;
  updatePolicy: (policy: AccessPolicy) => void;
  deletePolicy: (policyId: string) => void;
  // Approval actions
  approveRequest: (approvalId: string, note?: string) => void;
  rejectRequest: (approvalId: string, note?: string) => void;
  // Threat actions
  resolveThreat: (threatId: string) => void;
  investigateThreat: (threatId: string) => void;
  // Users & Roles actions
  toggleRolePermission: (
    role: RoleName,
    perm: keyof Omit<RolePermissionMatrix, 'role' | 'description'>
  ) => void;
  updateMemberRole: (memberId: string, role: RoleName) => void;
  addTeamMember: (member: Omit<TeamMember, 'id' | 'lastActive' | 'status'>) => void;
  // Settings & Reset
  updateSettings: (partial: Partial<AgentGuardSettings>) => void;
  resetDemoData: () => void;
  // Simulator
  runSimulation: (input: SimulationInput, recordToAudit?: boolean) => SimulationResult;
  queueSimulationApproval: (result: SimulationResult, agentId: string, riskLevel: RiskLevel) => void;
}

export const AgentGuardContext = createContext<AgentGuardContextValue | undefined>(undefined);
