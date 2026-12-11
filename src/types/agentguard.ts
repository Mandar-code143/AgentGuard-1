export type AgentStatus = 'Active' | 'Paused' | 'Restricted';
export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type PolicyDecision = 'Allow' | 'Require Approval' | 'Deny';
export type AuditDecision = 'ALLOWED' | 'BLOCKED' | 'APPROVAL REQUIRED';

export interface AgentScope {
  resource: string;
  access: 'Read' | 'Write' | 'Execute' | 'Admin';
  granted: boolean;
}

export interface AIAgent {
  id: string;
  name: string;
  owner: string;
  department: string;
  permissionLevel: string;
  status: AgentStatus;
  lastActivity: string;
  riskClassification: RiskLevel;
  model: string;
  requestsToday: number;
  blockedToday: number;
  description: string;
  environment: string;
  scopes: AgentScope[];
}

export interface AccessPolicy {
  id: string;
  name: string;
  resource: string;
  action: string;
  assignedTargets: string;
  decision: PolicyDecision;
  riskLevel: RiskLevel;
  enabled: boolean;
  description: string;
  hitCount: number;
  updatedAt: string;
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface ApprovalRequest {
  id: string;
  agentId: string;
  agentName: string;
  department: string;
  requestedAction: string;
  targetResource: string;
  riskLevel: RiskLevel;
  reason: string;
  timestamp: string;
  proposedDetails: {
    commandOrQuery: string;
    estimatedRecords?: string;
    destination?: string;
    policyMatched: string;
    initiator: string;
  };
  status: ApprovalStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNote?: string;
}

export interface ActivityLogEntry {
  eventId: string;
  timestamp: string;
  dateBucket: 'Today' | 'Yesterday' | 'Last 7 Days';
  agentId: string;
  agentName: string;
  action: string;
  resource: string;
  policyEvaluated: string;
  decision: AuditDecision;
  riskLevel: RiskLevel;
  sourceIp?: string;
  latencyMs?: number;
}

export type ThreatStatus = 'Active' | 'Investigating' | 'Resolved';

export interface ThreatAlert {
  id: string;
  title: string;
  severity: RiskLevel;
  affectedAgentId: string;
  affectedAgentName: string;
  detectionReason: string;
  timeDetected: string;
  status: ThreatStatus;
  recommendedMitigation: string;
  indicator: string;
}

export type RoleName = 'Administrator' | 'Security Officer' | 'Reviewer' | 'Operator' | 'Viewer';

export interface RolePermissionMatrix {
  role: RoleName;
  description: string;
  manageAgents: boolean;
  createPolicies: boolean;
  approveRequests: boolean;
  viewAuditLogs: boolean;
  manageUsers: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: RoleName;
  department: string;
  status: 'Active' | 'Invited';
  lastActive: string;
}

export interface AgentGuardSettings {
  zeroTrustStrictMode: boolean;
  autoQuarantineOnRepeatedDenials: boolean;
  piiRedactionInLogs: boolean;
  requireJustificationOnHighRisk: boolean;
  notifyCriticalThreats: boolean;
  notifyPendingApprovals: boolean;
  siemWebhookEnabled: boolean;
  slackAlertsEnabled: boolean;
  approvalExpiryHours: number;
  dualReviewMinRisk: 'High' | 'Critical';
  maxUnapprovedExportMb: number;
  sessionTimeoutMinutes: number;
  requireMfaForPolicyEdits: boolean;
  auditRetentionDays: number;
}

export interface SimulationInput {
  agentId: string;
  action: 'Read' | 'Export' | 'Execute' | 'Delete' | 'Send External' | 'Modify Permissions';
  resource: string;
}

export interface SimulationResult {
  decision: PolicyDecision;
  auditDecision: AuditDecision;
  policyMatched: string;
  policyId: string;
  riskLevel: RiskLevel;
  explanation: string;
  recommendedAction: string;
  evaluatedAt: string;
  agentName: string;
  action: string;
  resource: string;
}

export interface AgentGuardState {
  agents: AIAgent[];
  policies: AccessPolicy[];
  approvals: ApprovalRequest[];
  activityLogs: ActivityLogEntry[];
  threats: ThreatAlert[];
  roles: RolePermissionMatrix[];
  teamMembers: TeamMember[];
  settings: AgentGuardSettings;
  totalRequestsToday: number;
  blockedActionsToday: number;
}
