/**
 * Role-Based Access Control (RBAC) Module for FinSight AI
 * Enterprise Financial Decision Intelligence
 */

export type AppRole = 'cfo' | 'analyst' | 'observer' | 'admin';

export type PermissionKey =
  | 'approve_actions'
  | 'reject_actions'
  | 'execute_invoice_actions'
  | 'stage_actions'
  | 'run_simulations'
  | 'query_ai_cfo'
  | 'export_reports'
  | 'edit_summary_params'
  | 'manage_roles';

export interface RoleConfig {
  id: AppRole;
  name: string;
  shortTitle: string;
  badgeLabel: string;
  description: string;
  iconName: string;
  tier: 'Tier 1 - Executive' | 'Tier 2 - Analytical' | 'Tier 3 - Governance' | 'Tier 0 - Administration';
  color: {
    bg: string;
    text: string;
    border: string;
    pillBg: string;
    ring: string;
  };
  permissions: Record<PermissionKey, boolean>;
}

export const ROLES: Record<AppRole, RoleConfig> = {
  cfo: {
    id: 'cfo',
    name: 'Chief Financial Officer',
    shortTitle: 'CFO',
    badgeLabel: 'CFO • Full Authority',
    description: 'Executive decision maker with full authority to approve high-impact treasury actions, execute counterparty notices, and authorize ledger adjustments.',
    iconName: 'Crown',
    tier: 'Tier 1 - Executive',
    color: {
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      border: 'border-blue-200',
      pillBg: 'bg-blue-600',
      ring: 'ring-blue-500/20'
    },
    permissions: {
      approve_actions: true,
      reject_actions: true,
      execute_invoice_actions: true,
      stage_actions: true,
      run_simulations: true,
      query_ai_cfo: true,
      export_reports: true,
      edit_summary_params: true,
      manage_roles: true
    }
  },
  analyst: {
    id: 'analyst',
    name: 'Financial Analyst',
    shortTitle: 'Analyst',
    badgeLabel: 'Analyst • Modeling & Simulation',
    description: 'Analytical access for financial modeling, stress testing, and cash flow simulations. Can propose and stage actions for CFO review, but cannot execute financial disbursements.',
    iconName: 'BarChart3',
    tier: 'Tier 2 - Analytical',
    color: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200',
      pillBg: 'bg-emerald-600',
      ring: 'ring-emerald-500/20'
    },
    permissions: {
      approve_actions: false, // CFO authorization required
      reject_actions: false,
      execute_invoice_actions: false, // Propose-only
      stage_actions: true,
      run_simulations: true,
      query_ai_cfo: true,
      export_reports: true,
      edit_summary_params: false,
      manage_roles: false
    }
  },
  observer: {
    id: 'observer',
    name: 'Board Member / Auditor',
    shortTitle: 'Observer',
    badgeLabel: 'Observer • Read-Only Audit',
    description: 'Read-only governance access for board members and statutory auditors to inspect health scores, audit trails, and export offline summaries without modifying financial state.',
    iconName: 'Eye',
    tier: 'Tier 3 - Governance',
    color: {
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-200',
      pillBg: 'bg-amber-600',
      ring: 'ring-amber-500/20'
    },
    permissions: {
      approve_actions: false,
      reject_actions: false,
      execute_invoice_actions: false,
      stage_actions: false,
      run_simulations: false,
      query_ai_cfo: true, // Read-only inquiry
      export_reports: true,
      edit_summary_params: false,
      manage_roles: false
    }
  },
  admin: {
    id: 'admin',
    name: 'System Administrator',
    shortTitle: 'Admin',
    badgeLabel: 'Admin • Security & Config',
    description: 'Full governance administrator capable of role provisioning, user access control audits, system ledger parameter adjustments, and full disaster override.',
    iconName: 'ShieldAlert',
    tier: 'Tier 0 - Administration',
    color: {
      bg: 'bg-purple-50',
      text: 'text-purple-700',
      border: 'border-purple-200',
      pillBg: 'bg-purple-600',
      ring: 'ring-purple-500/20'
    },
    permissions: {
      approve_actions: true,
      reject_actions: true,
      execute_invoice_actions: true,
      stage_actions: true,
      run_simulations: true,
      query_ai_cfo: true,
      export_reports: true,
      edit_summary_params: true,
      manage_roles: true
    }
  }
};

export function hasPermission(role: AppRole | undefined | null, permission: PermissionKey): boolean {
  const currentRole = role || 'cfo';
  const roleConfig = ROLES[currentRole];
  if (!roleConfig) return false;
  return roleConfig.permissions[permission] ?? false;
}

export function getRoleConfig(role: AppRole | undefined | null): RoleConfig {
  const currentRole = role || 'cfo';
  return ROLES[currentRole] || ROLES.cfo;
}

export const PERMISSION_DESCRIPTIONS: Record<PermissionKey, { title: string; category: string }> = {
  approve_actions: { title: 'Authorize & Execute Treasury Actions', category: 'Executive Authority' },
  reject_actions: { title: 'Decline / Reject Governed Actions', category: 'Executive Authority' },
  execute_invoice_actions: { title: 'Execute TReDS Discounting & Legal Notices', category: 'Treasury & Receivables' },
  stage_actions: { title: 'Stage New AI Prescriptions for Review', category: 'Modeling & Prescriptions' },
  run_simulations: { title: 'Modify What-If Scenario Stress Parameters', category: 'Simulation & Forecasting' },
  query_ai_cfo: { title: 'Interact with AI CFO Agent Studio', category: 'Decision Intelligence' },
  export_reports: { title: 'Download Executive Summaries (CSV)', category: 'Reporting & Compliance' },
  edit_summary_params: { title: 'Directly Update Ledger Balances & Runway', category: 'Ledger Management' },
  manage_roles: { title: 'Assign & Switch User Roles (RBAC Management)', category: 'Security & Governance' }
};
