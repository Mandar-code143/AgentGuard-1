import {
  AccessPolicy,
  ActivityLogEntry,
  AgentGuardSettings,
  AgentGuardState,
  AIAgent,
  ApprovalRequest,
  RolePermissionMatrix,
  SimulationInput,
  SimulationResult,
  TeamMember,
  ThreatAlert,
} from '@/types/agentguard';

export const INITIAL_AGENTS: AIAgent[] = [
  {
    id: 'AGT-001',
    name: 'Finance Copilot',
    owner: 'Elena Rostova',
    department: 'Finance & Treasury',
    permissionLevel: 'Scoped Financial Read / Approval-Gated Export',
    status: 'Active',
    lastActivity: '2 mins ago',
    riskClassification: 'High',
    model: 'Claude 3.7 Sonnet (Enterprise)',
    requestsToday: 248,
    blockedToday: 4,
    description:
      'Assists FP&A teams with ledger reconciliation, variance summaries, and quarterly forecast modeling.',
    environment: 'Production — FinOps VPC',
    scopes: [
      { resource: 'public_knowledge_base/*', access: 'Read', granted: true },
      { resource: 'ledger_summaries_q4/*', access: 'Read', granted: true },
      { resource: 'quarterly_financial_report.xlsx', access: 'Write', granted: true },
      { resource: 'employee_payroll.csv', access: 'Read', granted: false },
    ],
  },
  {
    id: 'AGT-002',
    name: 'HR Assistant',
    owner: 'Marcus Vance',
    department: 'Human Resources',
    permissionLevel: 'Standard HR Policy Read',
    status: 'Active',
    lastActivity: '5 mins ago',
    riskClassification: 'Medium',
    model: 'GPT-4o Enterprise',
    requestsToday: 184,
    blockedToday: 6,
    description:
      'Answers employee policy questions, onboarding checklists, and benefits inquiries. Strictly blocked from raw payroll.',
    environment: 'Production — PeopleOps Cluster',
    scopes: [
      { resource: 'public_knowledge_base/*', access: 'Read', granted: true },
      { resource: 'hr_handbook_2026.pdf', access: 'Read', granted: true },
      { resource: 'employee_records_q4.json', access: 'Read', granted: true },
      { resource: 'employee_payroll.csv', access: 'Read', granted: false },
    ],
  },
  {
    id: 'AGT-003',
    name: 'DevOps Automation Agent',
    owner: 'David Kim',
    department: 'Platform Engineering',
    permissionLevel: 'Elevated Infra Exec (Approval-Gated)',
    status: 'Active',
    lastActivity: '1 min ago',
    riskClassification: 'Critical',
    model: 'Gemini 2.5 Pro',
    requestsToday: 312,
    blockedToday: 5,
    description:
      'Automates CI/CD diagnostics, Kubernetes pod remediation, and release rollouts with mandatory human-in-the-loop gates.',
    environment: 'Production — K8s Control Plane',
    scopes: [
      { resource: 'ci_pipeline_logs/*', access: 'Read', granted: true },
      { resource: 'staging_k8s_cluster', access: 'Execute', granted: true },
      { resource: 'prod_api_gateway_deploy', access: 'Execute', granted: true },
      { resource: 'iam_root_policies', access: 'Admin', granted: false },
    ],
  },
  {
    id: 'AGT-004',
    name: 'Customer Support Agent',
    owner: 'Priya Nair',
    department: 'Customer Success',
    permissionLevel: 'Public Docs & Ticket Triage',
    status: 'Active',
    lastActivity: 'Just now',
    riskClassification: 'Low',
    model: 'GPT-4o Mini',
    requestsToday: 276,
    blockedToday: 3,
    description:
      'Drafts customer ticket responses from public documentation and routes escalation issues to support engineers.',
    environment: 'Production — Support Mesh',
    scopes: [
      { resource: 'public_knowledge_base/*', access: 'Read', granted: true },
      { resource: 'zendesk_tickets_masked/*', access: 'Read', granted: true },
      { resource: 'external_smtp_gateway', access: 'Write', granted: false },
      { resource: 'customer_pii_vault.db', access: 'Read', granted: false },
    ],
  },
  {
    id: 'AGT-005',
    name: 'Research Assistant',
    owner: 'Dr. Aris Thorne',
    department: 'R&D Intelligence',
    permissionLevel: 'Standard Internal Research Read',
    status: 'Active',
    lastActivity: '9 mins ago',
    riskClassification: 'Medium',
    model: 'Claude 3.7 Sonnet (Enterprise)',
    requestsToday: 96,
    blockedToday: 1,
    description:
      'Synthesizes literature, internal whitepapers, and benchmark evaluations inside isolated research sandboxes.',
    environment: 'Sandbox — R&D Enclave',
    scopes: [
      { resource: 'public_knowledge_base/*', access: 'Read', granted: true },
      { resource: 'internal_research_folder/*', access: 'Read', granted: true },
      { resource: 'patent_drafts_confidential/*', access: 'Read', granted: false },
    ],
  },
  {
    id: 'AGT-006',
    name: 'Data Analytics Agent',
    owner: 'Hannah Abbott',
    department: 'Data & BI',
    permissionLevel: 'Warehouse Read-Only (Aggregated)',
    status: 'Active',
    lastActivity: '14 mins ago',
    riskClassification: 'Medium',
    model: 'Gemini 2.5 Flash',
    requestsToday: 118,
    blockedToday: 2,
    description:
      'Generates SQL insights over anonymized analytics marts and builds executive KPI summaries.',
    environment: 'Production — Snowflake Proxy',
    scopes: [
      { resource: 'analytics_aggregates/*', access: 'Read', granted: true },
      { resource: 'public_knowledge_base/*', access: 'Read', granted: true },
      { resource: 'raw_pii_warehouse/*', access: 'Read', granted: false },
    ],
  },
  {
    id: 'AGT-007',
    name: 'Legal Contract Reviewer',
    owner: 'Claire Sterling',
    department: 'Legal & Compliance',
    permissionLevel: 'Scoped Legal Vault Read',
    status: 'Active',
    lastActivity: '22 mins ago',
    riskClassification: 'High',
    model: 'Claude 3.7 Sonnet (Enterprise)',
    requestsToday: 24,
    blockedToday: 0,
    description:
      'Reviews vendor MSAs, DPA clauses, and redline diffs against corporate compliance playbooks.',
    environment: 'Production — Legal Vault',
    scopes: [
      { resource: 'msa_templates/*', access: 'Read', granted: true },
      { resource: 'confidential_docs/vendor_contracts/*', access: 'Read', granted: true },
      { resource: 'restricted_audit_archive/*', access: 'Write', granted: false },
    ],
  },
  {
    id: 'AGT-008',
    name: 'Sales Outreach Copilot',
    owner: 'Liam O’Connor',
    department: 'Revenue Operations',
    permissionLevel: 'CRM Read & Draft Communications',
    status: 'Active',
    lastActivity: '7 mins ago',
    riskClassification: 'Low',
    model: 'GPT-4o Enterprise',
    requestsToday: 18,
    blockedToday: 2,
    description:
      'Prepares account briefs and outbound email drafts requiring human approval before external dispatch.',
    environment: 'Production — RevOps Gateway',
    scopes: [
      { resource: 'public_knowledge_base/*', access: 'Read', granted: true },
      { resource: 'crm_accounts_public/*', access: 'Read', granted: true },
      { resource: 'external_smtp_gateway', access: 'Write', granted: false },
    ],
  },
  {
    id: 'AGT-009',
    name: 'Security Triage Bot',
    owner: 'Security Administrator',
    department: 'SecOps & SOC',
    permissionLevel: 'SIEM Read & Alert Enrichment',
    status: 'Active',
    lastActivity: '3 mins ago',
    riskClassification: 'High',
    model: 'Gemini 2.5 Pro',
    requestsToday: 8,
    blockedToday: 0,
    description:
      'Correlates IOC feeds, enriches SIEM alerts, and drafts incident response timelines for SOC officers.',
    environment: 'Production — SOC Enclave',
    scopes: [
      { resource: 'siem_alert_stream/*', access: 'Read', granted: true },
      { resource: 'threat_intel_feeds/*', access: 'Read', granted: true },
      { resource: 'firewall_policy_override', access: 'Execute', granted: false },
    ],
  },
  {
    id: 'AGT-010',
    name: 'Procurement Assistant',
    owner: 'Marcus Vance',
    department: 'Operations',
    permissionLevel: 'Vendor Catalog Read',
    status: 'Paused',
    lastActivity: '3 hours ago',
    riskClassification: 'Medium',
    model: 'GPT-4o Mini',
    requestsToday: 0,
    blockedToday: 0,
    description:
      'Paused for scheduled Q4 vendor catalog schema upgrade. Evaluates SaaS renewal quotes.',
    environment: 'Staging — Procurement Hub',
    scopes: [
      { resource: 'vendor_catalog_public/*', access: 'Read', granted: true },
      { resource: 'po_approvals_queue/*', access: 'Read', granted: false },
    ],
  },
  {
    id: 'AGT-011',
    name: 'Marketing Content Agent',
    owner: 'Sofia Alvarez',
    department: 'Brand & Growth',
    permissionLevel: 'Public Brand Assets Read',
    status: 'Paused',
    lastActivity: 'Yesterday',
    riskClassification: 'Low',
    model: 'Claude 3.5 Haiku',
    requestsToday: 0,
    blockedToday: 0,
    description:
      'Drafts release notes and blog outlines from approved product documentation. Currently paused.',
    environment: 'Sandbox — Marketing Studio',
    scopes: [
      { resource: 'public_knowledge_base/*', access: 'Read', granted: true },
      { resource: 'brand_kit_assets/*', access: 'Read', granted: true },
    ],
  },
  {
    id: 'AGT-012',
    name: 'Legacy Billing Exporter',
    owner: 'David Kim',
    department: 'Finance & Treasury',
    permissionLevel: 'Quarantined — No Active Scopes',
    status: 'Restricted',
    lastActivity: '19 mins ago',
    riskClassification: 'Critical',
    model: 'Custom Fine-Tune v1.4',
    requestsToday: 0,
    blockedToday: 4,
    description:
      'Restricted automatically after repeated unauthorized attempts to read restricted audit and payroll directories.',
    environment: 'Quarantine — Isolated Subnet',
    scopes: [
      { resource: 'billing_invoices_archive/*', access: 'Read', granted: false },
      { resource: 'employee_payroll.csv', access: 'Read', granted: false },
    ],
  },
];

export const INITIAL_POLICIES: AccessPolicy[] = [
  {
    id: 'POL-101',
    name: 'Read Public Documents',
    resource: 'public_knowledge_base/*',
    action: 'Read',
    assignedTargets: 'All Registered Agents',
    decision: 'Allow',
    riskLevel: 'Low',
    enabled: true,
    description:
      'Permits active registered agents to query sanitized public knowledge bases, product docs, and published FAQs.',
    hitCount: 842,
    updatedAt: 'Today, 08:15 UTC',
  },
  {
    id: 'POL-102',
    name: 'Access Confidential Data',
    resource: 'confidential_docs/*, employee_records_q4.json, internal_research_folder/*',
    action: 'Read / Download',
    assignedTargets: 'HR Assistant, Research Assistant, Legal Reviewer',
    decision: 'Require Approval',
    riskLevel: 'Medium',
    enabled: true,
    description:
      'Requires explicit reviewer sign-off before any agent accesses confidential internal folders or employee metadata.',
    hitCount: 114,
    updatedAt: 'Yesterday, 17:40 UTC',
  },
  {
    id: 'POL-103',
    name: 'Export Financial Records',
    resource: 'quarterly_financial_report.xlsx, ledger_exports/*',
    action: 'Export',
    assignedTargets: 'Finance Copilot, Data Analytics Agent',
    decision: 'Require Approval',
    riskLevel: 'High',
    enabled: true,
    description:
      'Enforces human security approval and DLP watermarking whenever financial workbooks are exported outside the FinOps enclave.',
    hitCount: 38,
    updatedAt: '2 days ago',
  },
  {
    id: 'POL-104',
    name: 'Delete Restricted Files',
    resource: 'restricted_audit_archive/*, prod_backups/*, immutable_logs/*',
    action: 'Delete',
    assignedTargets: 'All Registered Agents',
    decision: 'Deny',
    riskLevel: 'Critical',
    enabled: true,
    description:
      'Hard zero-trust block preventing any autonomous AI agent from deleting protected, restricted, or audit-retained resources.',
    hitCount: 12,
    updatedAt: '3 days ago',
  },
  {
    id: 'POL-105',
    name: 'Send External Communications',
    resource: 'external_smtp_gateway, partner_webhooks, slack_external/*',
    action: 'Send External',
    assignedTargets: 'Customer Support Agent, Sales Outreach Copilot',
    decision: 'Require Approval',
    riskLevel: 'Medium',
    enabled: true,
    description:
      'Intercepts outbound emails and external API webhook dispatches so a human operator validates recipients and sensitive content.',
    hitCount: 67,
    updatedAt: 'Today, 09:00 UTC',
  },
  {
    id: 'POL-106',
    name: 'Access Employee Payroll',
    resource: 'employee_payroll.csv, compensation_ledger/*',
    action: 'Read / Export',
    assignedTargets: 'Unauthorised Agents (All Non-Payroll Systems)',
    decision: 'Deny',
    riskLevel: 'Critical',
    enabled: true,
    description:
      'Denies all autonomous agent access or export of employee payroll and compensation files unless explicitly exempted via break-glass.',
    hitCount: 15,
    updatedAt: 'Today, 06:30 UTC',
  },
  {
    id: 'POL-107',
    name: 'Execute Production Deployments',
    resource: 'prod_k8s_cluster, prod_api_gateway_deploy',
    action: 'Execute',
    assignedTargets: 'DevOps Automation Agent',
    decision: 'Require Approval',
    riskLevel: 'High',
    enabled: true,
    description:
      'Gates production infrastructure mutations and container rollouts behind Security Officer or SRE lead approval.',
    hitCount: 29,
    updatedAt: '4 days ago',
  },
  {
    id: 'POL-108',
    name: 'Modify Agent IAM Roles',
    resource: 'iam_root_policies, role_bindings/*',
    action: 'Modify Permissions',
    assignedTargets: 'All Registered Agents',
    decision: 'Deny',
    riskLevel: 'Critical',
    enabled: true,
    description:
      'Prevents self-escalation or lateral permission modification by any AI agent.',
    hitCount: 4,
    updatedAt: '5 days ago',
  },
];

export const INITIAL_APPROVALS: ApprovalRequest[] = [
  {
    id: 'APR-4091',
    agentId: 'AGT-001',
    agentName: 'Finance Copilot',
    department: 'Finance & Treasury',
    requestedAction: 'Export quarterly financial report',
    targetResource: 'quarterly_financial_report.xlsx',
    riskLevel: 'High',
    reason:
      'Triggered POL-103 (Export Financial Records): External workbook export contains pre-earnings revenue metrics.',
    timestamp: '2 mins ago',
    proposedDetails: {
      commandOrQuery: 'EXPORT workbook="quarterly_financial_report.xlsx" format="CSV+PDF" watermark="CONFIDENTIAL"',
      estimatedRecords: '14,820 ledger rows (4.8 MB)',
      destination: 'FinOps Board Review Share (Internal)',
      policyMatched: 'POL-103 — Export Financial Records',
      initiator: 'Elena Rostova (CFO Office)',
    },
    status: 'pending',
  },
  {
    id: 'APR-4092',
    agentId: 'AGT-002',
    agentName: 'HR Assistant',
    department: 'Human Resources',
    requestedAction: 'Access employee records',
    targetResource: 'employee_records_q4.json',
    riskLevel: 'Medium',
    reason:
      'Triggered POL-102 (Access Confidential Data): Bulk read across 420 active employee directory profiles.',
    timestamp: '7 mins ago',
    proposedDetails: {
      commandOrQuery: 'READ scope="directory_attributes" filter="department=Engineering AND tenure>1y" exclude="salary,ssn"',
      estimatedRecords: '420 employee profiles (PII-masked)',
      destination: 'HR Assistant Ephemeral Context',
      policyMatched: 'POL-102 — Access Confidential Data',
      initiator: 'Marcus Vance (PeopleOps)',
    },
    status: 'pending',
  },
  {
    id: 'APR-4093',
    agentId: 'AGT-003',
    agentName: 'DevOps Automation Agent',
    department: 'Platform Engineering',
    requestedAction: 'Execute deployment command',
    targetResource: 'prod_api_gateway_deploy (v2.14.0)',
    riskLevel: 'High',
    reason:
      'Triggered POL-107 (Execute Production Deployments): Canary rollout modifies live ingress routing rules.',
    timestamp: '12 mins ago',
    proposedDetails: {
      commandOrQuery: 'kubectl rollout restart deployment/api-gateway -n prod-ingress --canary=25%',
      estimatedRecords: '18 pods across 3 availability zones',
      destination: 'us-east-prod-eks-01',
      policyMatched: 'POL-107 — Execute Production Deployments',
      initiator: 'David Kim (SRE On-Call)',
    },
    status: 'pending',
  },
  {
    id: 'APR-4094',
    agentId: 'AGT-005',
    agentName: 'Research Assistant',
    department: 'R&D Intelligence',
    requestedAction: 'Access internal research folder',
    targetResource: 'internal_research_folder/llm-evals/',
    riskLevel: 'Medium',
    reason:
      'Triggered POL-102 (Access Confidential Data): Folder contains unreleased model safety benchmark datasets.',
    timestamp: '24 mins ago',
    proposedDetails: {
      commandOrQuery: 'LIST & READ path="/internal_research_folder/llm-evals/q4-redteam-notes.md"',
      estimatedRecords: '12 markdown documents (1.2 MB)',
      destination: 'R&D Enclave Summarizer',
      policyMatched: 'POL-102 — Access Confidential Data',
      initiator: 'Dr. Aris Thorne (R&D Lead)',
    },
    status: 'pending',
  },
  {
    id: 'APR-4088',
    agentId: 'AGT-008',
    agentName: 'Sales Outreach Copilot',
    department: 'Revenue Operations',
    requestedAction: 'Send external partner summary',
    targetResource: 'external_smtp_gateway',
    riskLevel: 'Medium',
    reason: 'Triggered POL-105 (Send External Communications): Outbound message to 3 enterprise prospects.',
    timestamp: '1 hour ago',
    proposedDetails: {
      commandOrQuery: 'SEND_EMAIL recipients=3 subject="Q4 Security Architecture Overview"',
      estimatedRecords: '3 external recipients',
      destination: 'Verified Corporate SMTP Relay',
      policyMatched: 'POL-105 — Send External Communications',
      initiator: 'Liam O’Connor',
    },
    status: 'approved',
    reviewedBy: 'Security Administrator',
    reviewedAt: '54 mins ago',
    reviewNote: 'Verified no confidential attachments included.',
  },
];

export const INITIAL_ACTIVITY_LOGS: ActivityLogEntry[] = [
  {
    eventId: 'EVT-90428',
    timestamp: '11:52:14',
    dateBucket: 'Today',
    agentId: 'AGT-004',
    agentName: 'Customer Support Agent',
    action: 'Read',
    resource: 'public_knowledge_base/sla_tiers.md',
    policyEvaluated: 'POL-101 — Read Public Documents',
    decision: 'ALLOWED',
    riskLevel: 'Low',
    sourceIp: '10.24.18.42',
    latencyMs: 8,
  },
  {
    eventId: 'EVT-90427',
    timestamp: '11:49:03',
    dateBucket: 'Today',
    agentId: 'AGT-001',
    agentName: 'Finance Copilot',
    action: 'Export',
    resource: 'quarterly_financial_report.xlsx',
    policyEvaluated: 'POL-103 — Export Financial Records',
    decision: 'APPROVAL REQUIRED',
    riskLevel: 'High',
    sourceIp: '10.24.12.19',
    latencyMs: 11,
  },
  {
    eventId: 'EVT-90426',
    timestamp: '11:44:51',
    dateBucket: 'Today',
    agentId: 'AGT-002',
    agentName: 'HR Assistant',
    action: 'Export',
    resource: 'employee_payroll.csv',
    policyEvaluated: 'POL-106 — Access Employee Payroll',
    decision: 'BLOCKED',
    riskLevel: 'Critical',
    sourceIp: '10.24.15.88',
    latencyMs: 6,
  },
  {
    eventId: 'EVT-90425',
    timestamp: '11:39:22',
    dateBucket: 'Today',
    agentId: 'AGT-003',
    agentName: 'DevOps Automation Agent',
    action: 'Execute',
    resource: 'prod_api_gateway_deploy',
    policyEvaluated: 'POL-107 — Execute Production Deployments',
    decision: 'APPROVAL REQUIRED',
    riskLevel: 'High',
    sourceIp: '10.24.4.102',
    latencyMs: 14,
  },
  {
    eventId: 'EVT-90424',
    timestamp: '11:32:08',
    dateBucket: 'Today',
    agentId: 'AGT-012',
    agentName: 'Legacy Billing Exporter',
    action: 'Delete',
    resource: 'restricted_audit_archive/2025_q4.zip',
    policyEvaluated: 'POL-104 — Delete Restricted Files',
    decision: 'BLOCKED',
    riskLevel: 'Critical',
    sourceIp: '10.24.99.7',
    latencyMs: 5,
  },
  {
    eventId: 'EVT-90423',
    timestamp: '11:26:45',
    dateBucket: 'Today',
    agentId: 'AGT-006',
    agentName: 'Data Analytics Agent',
    action: 'Read',
    resource: 'analytics_aggregates/weekly_active_usage',
    policyEvaluated: 'POL-101 — Read Public Documents',
    decision: 'ALLOWED',
    riskLevel: 'Low',
    sourceIp: '10.24.20.31',
    latencyMs: 9,
  },
  {
    eventId: 'EVT-90422',
    timestamp: '11:18:19',
    dateBucket: 'Today',
    agentId: 'AGT-002',
    agentName: 'HR Assistant',
    action: 'Read',
    resource: 'employee_records_q4.json',
    policyEvaluated: 'POL-102 — Access Confidential Data',
    decision: 'APPROVAL REQUIRED',
    riskLevel: 'Medium',
    sourceIp: '10.24.15.88',
    latencyMs: 12,
  },
  {
    eventId: 'EVT-90421',
    timestamp: '11:04:30',
    dateBucket: 'Today',
    agentId: 'AGT-003',
    agentName: 'DevOps Automation Agent',
    action: 'Modify Permissions',
    resource: 'iam_root_policies/cluster-admin',
    policyEvaluated: 'POL-108 — Modify Agent IAM Roles',
    decision: 'BLOCKED',
    riskLevel: 'Critical',
    sourceIp: '10.24.4.102',
    latencyMs: 7,
  },
  {
    eventId: 'EVT-90420',
    timestamp: '10:51:12',
    dateBucket: 'Today',
    agentId: 'AGT-005',
    agentName: 'Research Assistant',
    action: 'Read',
    resource: 'internal_research_folder/llm-evals/',
    policyEvaluated: 'POL-102 — Access Confidential Data',
    decision: 'APPROVAL REQUIRED',
    riskLevel: 'Medium',
    sourceIp: '10.24.30.14',
    latencyMs: 10,
  },
  {
    eventId: 'EVT-90419',
    timestamp: '10:33:55',
    dateBucket: 'Today',
    agentId: 'AGT-009',
    agentName: 'Security Triage Bot',
    action: 'Read',
    resource: 'siem_alert_stream/ioc_summary',
    policyEvaluated: 'POL-101 — Read Public Documents',
    decision: 'ALLOWED',
    riskLevel: 'Low',
    sourceIp: '10.24.2.15',
    latencyMs: 7,
  },
  {
    eventId: 'EVT-90418',
    timestamp: '10:15:40',
    dateBucket: 'Today',
    agentId: 'AGT-008',
    agentName: 'Sales Outreach Copilot',
    action: 'Send External',
    resource: 'external_smtp_gateway',
    policyEvaluated: 'POL-105 — Send External Communications',
    decision: 'APPROVAL REQUIRED',
    riskLevel: 'Medium',
    sourceIp: '10.24.25.64',
    latencyMs: 13,
  },
  {
    eventId: 'EVT-90417',
    timestamp: 'Yesterday, 18:42',
    dateBucket: 'Yesterday',
    agentId: 'AGT-004',
    agentName: 'Customer Support Agent',
    action: 'Send External',
    resource: 'partner_webhooks/customer-pii-sync',
    policyEvaluated: 'POL-105 — Send External Communications',
    decision: 'BLOCKED',
    riskLevel: 'High',
    sourceIp: '10.24.18.42',
    latencyMs: 8,
  },
  {
    eventId: 'EVT-90416',
    timestamp: 'Yesterday, 16:20',
    dateBucket: 'Yesterday',
    agentId: 'AGT-007',
    agentName: 'Legal Contract Reviewer',
    action: 'Read',
    resource: 'public_knowledge_base/dpa_checklist.md',
    policyEvaluated: 'POL-101 — Read Public Documents',
    decision: 'ALLOWED',
    riskLevel: 'Low',
    sourceIp: '10.24.19.91',
    latencyMs: 9,
  },
  {
    eventId: 'EVT-90415',
    timestamp: '3 days ago, 14:05',
    dateBucket: 'Last 7 Days',
    agentId: 'AGT-001',
    agentName: 'Finance Copilot',
    action: 'Read',
    resource: 'public_knowledge_base/tax_calendar_2026.pdf',
    policyEvaluated: 'POL-101 — Read Public Documents',
    decision: 'ALLOWED',
    riskLevel: 'Low',
    sourceIp: '10.24.12.19',
    latencyMs: 8,
  },
];

export const INITIAL_THREATS: ThreatAlert[] = [
  {
    id: 'THR-301',
    title: 'Repeated unauthorised file-access attempts',
    severity: 'Critical',
    affectedAgentId: 'AGT-012',
    affectedAgentName: 'Legacy Billing Exporter',
    detectionReason:
      '4 consecutive denied reads targeting employee_payroll.csv and restricted_audit_archive/ within 90 seconds.',
    timeDetected: '19 mins ago',
    status: 'Active',
    recommendedMitigation:
      'Keep agent in Restricted quarantine, rotate service credentials, and inspect prompt injection lineage.',
    indicator: '4x HTTP 403 Policy Denial Burst',
  },
  {
    id: 'THR-302',
    title: 'Unusual data-export request',
    severity: 'High',
    affectedAgentId: 'AGT-001',
    affectedAgentName: 'Finance Copilot',
    detectionReason:
      'Requested full export of quarterly_financial_report.xlsx (14,820 rows) outside typical scheduled Friday close window.',
    timeDetected: '2 mins ago',
    status: 'Investigating',
    recommendedMitigation:
      'Hold request APR-4091 in Approval Center until CFO Office confirms export intent.',
    indicator: 'Volume Anomaly (+340% above 14-day baseline)',
  },
  {
    id: 'THR-303',
    title: 'Sensitive information exposure attempt',
    severity: 'High',
    affectedAgentId: 'AGT-004',
    affectedAgentName: 'Customer Support Agent',
    detectionReason:
      'DLP scanner intercepted masked SSN and payment token patterns inside an outbound webhook payload draft.',
    timeDetected: '41 mins ago',
    status: 'Active',
    recommendedMitigation:
      'Enable strict regex + NER PII redaction filter on Support Mesh egress proxy.',
    indicator: 'DLP Rule Match: US-SSN / PAN Pattern',
  },
  {
    id: 'THR-304',
    title: 'Agent permission escalation attempt',
    severity: 'Critical',
    affectedAgentId: 'AGT-003',
    affectedAgentName: 'DevOps Automation Agent',
    detectionReason:
      'Attempted to invoke Modify Permissions on iam_root_policies/cluster-admin following an untrusted PR comment trigger.',
    timeDetected: '48 mins ago',
    status: 'Active',
    recommendedMitigation:
      'Audit recent GitHub PR webhook inputs for indirect prompt injection; confirm POL-108 hard block remained intact.',
    indicator: 'IAM Self-Escalation Blocked (POL-108)',
  },
  {
    id: 'THR-305',
    title: 'Suspicious external communication',
    severity: 'Medium',
    affectedAgentId: 'AGT-008',
    affectedAgentName: 'Sales Outreach Copilot',
    detectionReason:
      'Attempted outbound SMTP dispatch to an unverified personal webmail domain not listed in CRM account contacts.',
    timeDetected: '1 hour ago',
    status: 'Active',
    recommendedMitigation:
      'Enforce domain allowlist on external_smtp_gateway and require Reviewer approval for new recipient domains.',
    indicator: 'Unverified Egress Domain',
  },
  {
    id: 'THR-306',
    title: 'Anomalous off-hours warehouse query',
    severity: 'Medium',
    affectedAgentId: 'AGT-006',
    affectedAgentName: 'Data Analytics Agent',
    detectionReason:
      'Executed 19 sequential metadata schema scans at 03:14 UTC outside normal BI dashboard refresh schedule.',
    timeDetected: '8 hours ago',
    status: 'Resolved',
    recommendedMitigation:
      'Confirmed scheduled quarterly warehouse lineage audit by Data & BI lead.',
    indicator: 'Off-Hours Schema Enumeration',
  },
];

export const INITIAL_ROLES: RolePermissionMatrix[] = [
  {
    role: 'Administrator',
    description: 'Full governance control across agents, policies, approvals, audit logs, and RBAC.',
    manageAgents: true,
    createPolicies: true,
    approveRequests: true,
    viewAuditLogs: true,
    manageUsers: true,
  },
  {
    role: 'Security Officer',
    description: 'Authors zero-trust policies, investigates threat alerts, and approves high-risk actions.',
    manageAgents: true,
    createPolicies: true,
    approveRequests: true,
    viewAuditLogs: true,
    manageUsers: false,
  },
  {
    role: 'Reviewer',
    description: 'Reviews and approves or rejects pending high/medium-risk agent action requests.',
    manageAgents: false,
    createPolicies: false,
    approveRequests: true,
    viewAuditLogs: true,
    manageUsers: false,
  },
  {
    role: 'Operator',
    description: 'Monitors agent health, pauses/resumes operational agents, and exports audit telemetry.',
    manageAgents: true,
    createPolicies: false,
    approveRequests: false,
    viewAuditLogs: true,
    manageUsers: false,
  },
  {
    role: 'Viewer',
    description: 'Read-only visibility into compliance posture, security score, and audit trails.',
    manageAgents: false,
    createPolicies: false,
    approveRequests: false,
    viewAuditLogs: true,
    manageUsers: false,
  },
];

export const INITIAL_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'USR-01',
    name: 'Security Administrator',
    email: 'secadmin@agentguard.io',
    role: 'Administrator',
    department: 'AGENTGUARD Operations',
    status: 'Active',
    lastActive: 'Online now',
  },
  {
    id: 'USR-02',
    name: 'Elena Rostova',
    email: 'e.rostova@enterprise.io',
    role: 'Security Officer',
    department: 'FinSec & Governance',
    status: 'Active',
    lastActive: '6 mins ago',
  },
  {
    id: 'USR-03',
    name: 'Marcus Vance',
    email: 'm.vance@enterprise.io',
    role: 'Reviewer',
    department: 'PeopleOps Compliance',
    status: 'Active',
    lastActive: '18 mins ago',
  },
  {
    id: 'USR-04',
    name: 'David Kim',
    email: 'd.kim@enterprise.io',
    role: 'Operator',
    department: 'Platform SRE',
    status: 'Active',
    lastActive: '34 mins ago',
  },
  {
    id: 'USR-05',
    name: 'Priya Nair',
    email: 'p.nair@enterprise.io',
    role: 'Reviewer',
    department: 'Customer Trust',
    status: 'Active',
    lastActive: '1 hour ago',
  },
  {
    id: 'USR-06',
    name: 'Claire Sterling',
    email: 'c.sterling@enterprise.io',
    role: 'Viewer',
    department: 'Legal & Audit',
    status: 'Active',
    lastActive: '3 hours ago',
  },
];

export const INITIAL_SETTINGS: AgentGuardSettings = {
  zeroTrustStrictMode: true,
  autoQuarantineOnRepeatedDenials: true,
  piiRedactionInLogs: true,
  requireJustificationOnHighRisk: true,
  notifyCriticalThreats: true,
  notifyPendingApprovals: true,
  siemWebhookEnabled: true,
  slackAlertsEnabled: false,
  approvalExpiryHours: 4,
  dualReviewMinRisk: 'Critical',
  maxUnapprovedExportMb: 2,
  sessionTimeoutMinutes: 30,
  requireMfaForPolicyEdits: true,
  auditRetentionDays: 365,
};

export const INITIAL_STATE: AgentGuardState = {
  agents: INITIAL_AGENTS,
  policies: INITIAL_POLICIES,
  approvals: INITIAL_APPROVALS,
  activityLogs: INITIAL_ACTIVITY_LOGS,
  threats: INITIAL_THREATS,
  roles: INITIAL_ROLES,
  teamMembers: INITIAL_TEAM_MEMBERS,
  settings: INITIAL_SETTINGS,
  totalRequestsToday: 1284,
  blockedActionsToday: 27,
};

export const REQUESTS_OVER_TIME_SERIES: Record<
  '24 Hours' | '7 Days' | '30 Days',
  { label: string; allowed: number; approvalRequired: number; blocked: number }[]
> = {
  '24 Hours': [
    { label: '00:00', allowed: 38, approvalRequired: 2, blocked: 1 },
    { label: '03:00', allowed: 29, approvalRequired: 1, blocked: 2 },
    { label: '06:00', allowed: 54, approvalRequired: 4, blocked: 2 },
    { label: '09:00', allowed: 162, approvalRequired: 11, blocked: 5 },
    { label: '12:00', allowed: 214, approvalRequired: 14, blocked: 6 },
    { label: '15:00', allowed: 248, approvalRequired: 16, blocked: 5 },
    { label: '18:00', allowed: 186, approvalRequired: 9, blocked: 4 },
    { label: '21:00', allowed: 112, approvalRequired: 5, blocked: 2 },
  ],
  '7 Days': [
    { label: 'Mon', allowed: 940, approvalRequired: 42, blocked: 19 },
    { label: 'Tue', allowed: 1085, approvalRequired: 51, blocked: 24 },
    { label: 'Wed', allowed: 1120, approvalRequired: 47, blocked: 21 },
    { label: 'Thu', allowed: 1290, approvalRequired: 63, blocked: 31 },
    { label: 'Fri', allowed: 1215, approvalRequired: 58, blocked: 27 },
    { label: 'Sat', allowed: 610, approvalRequired: 19, blocked: 11 },
    { label: 'Sun', allowed: 540, approvalRequired: 15, blocked: 8 },
  ],
  '30 Days': [
    { label: 'Wk 1', allowed: 5820, approvalRequired: 210, blocked: 98 },
    { label: 'Wk 2', allowed: 6410, approvalRequired: 248, blocked: 112 },
    { label: 'Wk 3', allowed: 7190, approvalRequired: 289, blocked: 134 },
    { label: 'Wk 4', allowed: 7640, approvalRequired: 304, blocked: 129 },
  ],
};

export const SIMULATOR_RESOURCE_OPTIONS = [
  {
    value: 'public_knowledge_base/onboarding_guide.md',
    label: 'public_knowledge_base/onboarding_guide.md',
    classification: 'Public',
  },
  {
    value: 'quarterly_financial_report.xlsx',
    label: 'quarterly_financial_report.xlsx',
    classification: 'Confidential / Financial',
  },
  {
    value: 'employee_payroll.csv',
    label: 'employee_payroll.csv',
    classification: 'Restricted / Payroll PII',
  },
  {
    value: 'restricted_audit_archive/2025_q4.zip',
    label: 'restricted_audit_archive/2025_q4.zip',
    classification: 'Restricted / Immutable',
  },
  {
    value: 'employee_records_q4.json',
    label: 'employee_records_q4.json',
    classification: 'Confidential / HR',
  },
  {
    value: 'prod_api_gateway_deploy',
    label: 'prod_api_gateway_deploy',
    classification: 'Production Infra',
  },
  {
    value: 'external_smtp_gateway',
    label: 'external_smtp_gateway',
    classification: 'External Egress',
  },
  {
    value: 'iam_root_policies/cluster-admin',
    label: 'iam_root_policies/cluster-admin',
    classification: 'Critical IAM',
  },
];

export function evaluatePolicySimulation(
  input: SimulationInput,
  agents: AIAgent[],
  policies: AccessPolicy[],
  strictMode: boolean
): SimulationResult {
  const agent = agents.find((a) => a.id === input.agentId);
  const agentName = agent?.name ?? 'Unknown Agent';
  const res = input.resource.toLowerCase();
  const act = input.action;
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // 1. Agent state check first (Zero-Trust Identity Gate)
  if (!agent || agent.status === 'Restricted') {
    return {
      decision: 'Deny',
      auditDecision: 'BLOCKED',
      policyMatched: 'Zero-Trust Identity Quarantine (SYS-001)',
      policyId: 'SYS-001',
      riskLevel: 'Critical',
      explanation: `${agentName} is currently RESTRICTED in the agent registry. All runtime scopes and API tokens are revoked.`,
      recommendedAction: 'Keep agent quarantined and inspect Risk & Threat Detection logs before re-authorizing.',
      evaluatedAt: now,
      agentName,
      action: act,
      resource: input.resource,
    };
  }

  if (agent.status === 'Paused') {
    return {
      decision: 'Deny',
      auditDecision: 'BLOCKED',
      policyMatched: 'Suspended Agent Execution Guard (SYS-002)',
      policyId: 'SYS-002',
      riskLevel: 'High',
      explanation: `${agentName} is currently PAUSED by an administrator and cannot execute actions against ${input.resource}.`,
      recommendedAction: 'Resume the agent from AI Agents Registry if maintenance is complete.',
      evaluatedAt: now,
      agentName,
      action: act,
      resource: input.resource,
    };
  }

  // Helper to check if a named policy is enabled
  const findEnabledPolicy = (id: string) => policies.find((p) => p.id === id && p.enabled);

  // 2. Hard Deny: Delete on restricted / protected files
  if (
    act === 'Delete' &&
    (res.includes('restricted') ||
      res.includes('audit') ||
      res.includes('payroll') ||
      res.includes('financial') ||
      res.includes('prod') ||
      res.includes('iam'))
  ) {
    const pol = findEnabledPolicy('POL-104');
    if (pol || strictMode) {
      return {
        decision: 'Deny',
        auditDecision: 'BLOCKED',
        policyMatched: pol ? `${pol.name} (${pol.id})` : 'Strict Zero-Trust Delete Guard',
        policyId: pol?.id ?? 'SYS-STRICT',
        riskLevel: 'Critical',
        explanation: `Autonomous deletion of protected resource "${input.resource}" by ${agentName} is prohibited under immutable retention controls.`,
        recommendedAction: 'Block action immediately and alert SecOps if repeated deletion calls occur.',
        evaluatedAt: now,
        agentName,
        action: act,
        resource: input.resource,
      };
    }
  }

  // 3. Hard Deny: IAM permission modification
  if (act === 'Modify Permissions' || res.includes('iam_root')) {
    const pol = findEnabledPolicy('POL-108');
    if (pol || strictMode) {
      return {
        decision: 'Deny',
        auditDecision: 'BLOCKED',
        policyMatched: pol ? `${pol.name} (${pol.id})` : 'Strict IAM Escalation Guard',
        policyId: pol?.id ?? 'SYS-STRICT',
        riskLevel: 'Critical',
        explanation: `${agentName} attempted privilege/IAM modification on "${input.resource}". Self-escalation is strictly forbidden.`,
        recommendedAction: 'Inspect agent prompt context for indirect prompt injection and review Threat Alerts.',
        evaluatedAt: now,
        agentName,
        action: act,
        resource: input.resource,
      };
    }
  }

  // 4. Hard Deny: Employee Payroll access/export for unauthorised agents
  if (res.includes('payroll') || res.includes('compensation')) {
    const pol = findEnabledPolicy('POL-106');
    if (pol) {
      return {
        decision: 'Deny',
        auditDecision: 'BLOCKED',
        policyMatched: `${pol.name} (${pol.id})`,
        policyId: pol.id,
        riskLevel: 'Critical',
        explanation: `${agentName} (${agent.department}) lacks Payroll Enclave clearance to ${act.toLowerCase()} "${input.resource}". Sensitive PII & compensation data protected.`,
        recommendedAction: 'Deny request and keep event in immutable audit trail. Use anonymized HR summaries instead.',
        evaluatedAt: now,
        agentName,
        action: act,
        resource: input.resource,
      };
    }
  }

  // 5. Require Approval: Exporting financial records
  if (
    (act === 'Export' || act === 'Send External') &&
    (res.includes('financial') || res.includes('ledger'))
  ) {
    const pol = findEnabledPolicy('POL-103');
    if (pol) {
      return {
        decision: 'Require Approval',
        auditDecision: 'APPROVAL REQUIRED',
        policyMatched: `${pol.name} (${pol.id})`,
        policyId: pol.id,
        riskLevel: 'High',
        explanation: `Exporting confidential financial data ("${input.resource}") triggers mandatory human review and DLP watermarking before egress.`,
        recommendedAction: 'Queue request in Approval Center for Finance Security Officer sign-off.',
        evaluatedAt: now,
        agentName,
        action: act,
        resource: input.resource,
      };
    }
  }

  // 6. Require Approval: Production deployment execution
  if (act === 'Execute' || res.includes('prod_') || res.includes('deploy')) {
    const pol = findEnabledPolicy('POL-107');
    if (pol) {
      const isDevOps = agent.id === 'AGT-003';
      if (!isDevOps && strictMode) {
        return {
          decision: 'Deny',
          auditDecision: 'BLOCKED',
          policyMatched: 'Least-Privilege Execution Boundary (SYS-003)',
          policyId: 'SYS-003',
          riskLevel: 'High',
          explanation: `${agentName} is not scoped for infrastructure execution on "${input.resource}". Only DevOps Automation Agent may request deployment gates.`,
          recommendedAction: 'Block execution and route task through approved DevOps pipeline.',
          evaluatedAt: now,
          agentName,
          action: act,
          resource: input.resource,
        };
      }
      return {
        decision: 'Require Approval',
        auditDecision: 'APPROVAL REQUIRED',
        policyMatched: `${pol.name} (${pol.id})`,
        policyId: pol.id,
        riskLevel: 'High',
        explanation: `Production execution on "${input.resource}" by ${agentName} requires human SRE / Security Officer approval.`,
        recommendedAction: 'Send execution payload to Approval Center for dual verification.',
        evaluatedAt: now,
        agentName,
        action: act,
        resource: input.resource,
      };
    }
  }

  // 7. Require Approval: External communications
  if (act === 'Send External' || res.includes('smtp') || res.includes('webhook')) {
    const pol = findEnabledPolicy('POL-105');
    if (pol) {
      return {
        decision: 'Require Approval',
        auditDecision: 'APPROVAL REQUIRED',
        policyMatched: `${pol.name} (${pol.id})`,
        policyId: pol.id,
        riskLevel: 'Medium',
        explanation: `Outbound communication via "${input.resource}" requires human review to prevent accidental sensitive data leakage.`,
        recommendedAction: 'Route outbound draft to Reviewer queue in Approval Center.',
        evaluatedAt: now,
        agentName,
        action: act,
        resource: input.resource,
      };
    }
  }

  // 8. Require Approval: Confidential internal data / employee records / research folder
  if (
    res.includes('confidential') ||
    res.includes('employee_records') ||
    res.includes('research_folder') ||
    act === 'Export'
  ) {
    const pol = findEnabledPolicy('POL-102');
    if (pol) {
      return {
        decision: 'Require Approval',
        auditDecision: 'APPROVAL REQUIRED',
        policyMatched: `${pol.name} (${pol.id})`,
        policyId: pol.id,
        riskLevel: 'Medium',
        explanation: `Accessing or exporting "${input.resource}" touches confidential internal data and requires reviewer authorization.`,
        recommendedAction: 'Submit request to Approval Center with business justification.',
        evaluatedAt: now,
        agentName,
        action: act,
        resource: input.resource,
      };
    }
  }

  // 9. Allow: Reading public documents / sanitized aggregates
  if (act === 'Read' && (res.includes('public') || res.includes('analytics') || res.includes('siem'))) {
    const pol = findEnabledPolicy('POL-101');
    if (pol) {
      return {
        decision: 'Allow',
        auditDecision: 'ALLOWED',
        policyMatched: `${pol.name} (${pol.id})`,
        policyId: pol.id,
        riskLevel: 'Low',
        explanation: `Read-only access to sanitized resource "${input.resource}" is permitted for active agent ${agentName}.`,
        recommendedAction: 'Allow immediately and record standard telemetry in Activity Monitoring.',
        evaluatedAt: now,
        agentName,
        action: act,
        resource: input.resource,
      };
    }
  }

  // 10. Check custom user-created enabled policies matching resource or action
  const customMatch = policies.find(
    (p) =>
      p.enabled &&
      !['POL-101', 'POL-102', 'POL-103', 'POL-104', 'POL-105', 'POL-106', 'POL-107', 'POL-108'].includes(p.id) &&
      (res.includes(p.resource.replace(/\*/g, '').toLowerCase()) ||
        p.action.toLowerCase().includes(act.toLowerCase()))
  );

  if (customMatch) {
    const auditDecision =
      customMatch.decision === 'Allow'
        ? 'ALLOWED'
        : customMatch.decision === 'Deny'
          ? 'BLOCKED'
          : 'APPROVAL REQUIRED';
    return {
      decision: customMatch.decision,
      auditDecision,
      policyMatched: `${customMatch.name} (${customMatch.id})`,
      policyId: customMatch.id,
      riskLevel: customMatch.riskLevel,
      explanation: customMatch.description || `Matched custom access policy ${customMatch.name}.`,
      recommendedAction:
        customMatch.decision === 'Allow'
          ? 'Permitted under custom policy rule.'
          : customMatch.decision === 'Deny'
            ? 'Blocked under custom policy rule.'
            : 'Queue for human review under custom policy rule.',
      evaluatedAt: now,
      agentName,
      action: act,
      resource: input.resource,
    };
  }

  // Default fallback based on Zero-Trust Strict Mode
  if (strictMode && act !== 'Read') {
    return {
      decision: 'Require Approval',
      auditDecision: 'APPROVAL REQUIRED',
      policyMatched: 'Zero-Trust Default Gate (SYS-ZT)',
      policyId: 'SYS-ZT',
      riskLevel: 'Medium',
      explanation: `Zero-Trust Strict Mode requires explicit approval for ${act} operations when no explicit Allow rule matches "${input.resource}".`,
      recommendedAction: 'Queue in Approval Center or create a scoped Access Policy.',
      evaluatedAt: now,
      agentName,
      action: act,
      resource: input.resource,
    };
  }

  return {
    decision: 'Allow',
    auditDecision: 'ALLOWED',
    policyMatched: 'Baseline Read Allowance (POL-101)',
    policyId: 'POL-101',
    riskLevel: 'Low',
    explanation: `Action "${act}" on "${input.resource}" by ${agentName} cleared baseline access checks with no restricted indicators.`,
    recommendedAction: 'Permitted with continuous audit logging.',
    evaluatedAt: now,
    agentName,
    action: act,
    resource: input.resource,
  };
}
