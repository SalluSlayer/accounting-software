export const businessRoles = ["OWNER_ADMIN", "ACCOUNTANT", "OPERATOR"] as const;
export type BusinessRole = (typeof businessRoles)[number];

export const accountingModules = [
  "foundation",
  "accounting-engine",
  "sales-ar",
  "purchases-ap",
  "banking",
  "inventory",
  "gst",
  "reporting",
] as const;
export type AccountingModule = (typeof accountingModules)[number];

export const itemTypes = ["stock", "service"] as const;
export type ItemType = (typeof itemTypes)[number];

export const ledgerAccountTypes = ["asset", "liability", "equity", "income", "expense"] as const;
export type LedgerAccountType = (typeof ledgerAccountTypes)[number];

export interface FiscalYearWindow {
  label: string;
  startsOn: string;
  endsOn: string;
  locked: boolean;
}

export interface CompanyProfile {
  legalName: string;
  tradeName: string;
  countryCode: "IN";
  currencyCode: "INR";
  gstin?: string;
  timezone: string;
  fiscalYears: FiscalYearWindow[];
  businessType: "goods" | "services" | "mixed";
  baseStateCode: string;
}

export interface ChartOfAccountSeed {
  code: string;
  name: string;
  type: LedgerAccountType;
  parentCode?: string;
  gstRelevant?: boolean;
}

export interface WorkspaceMember {
  id: string;
  fullName: string;
  email: string;
  role: BusinessRole;
  status: "active" | "invited";
}

export interface AccountSummary extends ChartOfAccountSeed {
  id: string;
  system: boolean;
  active: boolean;
}

export interface AuditEvent {
  id: string;
  occurredAt: string;
  actorName: string;
  action: string;
  entityType: "company" | "member" | "fiscal-year" | "account";
  entityId: string;
  summary: string;
}

export interface FoundationWorkspaceSnapshot {
  company: CompanyProfile;
  members: WorkspaceMember[];
  chartOfAccounts: AccountSummary[];
  auditTrail: AuditEvent[];
}

export interface DeliveryPhase {
  id: "A" | "B" | "C" | "D" | "E";
  title: string;
  focus: string;
}

export const v1DeliveryPhases: DeliveryPhase[] = [
  {
    id: "A",
    title: "Foundation",
    focus: "Auth, RBAC, company setup, fiscal year, chart of accounts, audit trail, design system, CI/CD",
  },
  {
    id: "B",
    title: "Accounting Engine",
    focus: "Journals, opening balances, posting rules, ledger, Balance Sheet, P&L, Trial Balance",
  },
  {
    id: "C",
    title: "Sales and Purchases",
    focus: "Customers, invoices, receipts, vendors, bills, vendor payments, AR/AP reporting",
  },
  {
    id: "D",
    title: "Banking and Inventory",
    focus: "Bank accounts, statement import, reconciliation, items, stock transactions, valuation, inventory reports",
  },
  {
    id: "E",
    title: "GST and Launch",
    focus: "GST setup, tax rules, invoice formatting, GST summaries, onboarding, security hardening, beta rollout",
  },
];

export const defaultCompanyProfile: CompanyProfile = {
  legalName: "Auric Trading Private Limited",
  tradeName: "Auric Books",
  countryCode: "IN",
  currencyCode: "INR",
  timezone: "Asia/Kolkata",
  gstin: "27ABCDE1234F1Z5",
  businessType: "mixed",
  baseStateCode: "27",
  fiscalYears: [
    {
      label: "FY 2026-27",
      startsOn: "2026-04-01",
      endsOn: "2027-03-31",
      locked: false,
    },
  ],
};

export const defaultWorkspaceMembers: WorkspaceMember[] = [
  {
    id: "member_owner",
    fullName: "Saurav Agrawal",
    email: "saurav@auricbooks.in",
    role: "OWNER_ADMIN",
    status: "active",
  },
  {
    id: "member_accountant",
    fullName: "Neha Sharma",
    email: "neha@auricbooks.in",
    role: "ACCOUNTANT",
    status: "active",
  },
  {
    id: "member_operator",
    fullName: "Rohan Patel",
    email: "rohan@auricbooks.in",
    role: "OPERATOR",
    status: "invited",
  },
];

export const defaultChartOfAccounts: AccountSummary[] = [
  { id: "acct_1000", code: "1000", name: "Cash in Hand", type: "asset", system: true, active: true },
  { id: "acct_1010", code: "1010", name: "Current Account", type: "asset", system: true, active: true },
  {
    id: "acct_1100",
    code: "1100",
    name: "Accounts Receivable",
    type: "asset",
    gstRelevant: true,
    system: true,
    active: true,
  },
  { id: "acct_1200", code: "1200", name: "Inventory", type: "asset", system: true, active: true },
  {
    id: "acct_2000",
    code: "2000",
    name: "Accounts Payable",
    type: "liability",
    gstRelevant: true,
    system: true,
    active: true,
  },
  {
    id: "acct_2100",
    code: "2100",
    name: "GST Output CGST",
    type: "liability",
    gstRelevant: true,
    system: true,
    active: true,
  },
  {
    id: "acct_2110",
    code: "2110",
    name: "GST Output SGST",
    type: "liability",
    gstRelevant: true,
    system: true,
    active: true,
  },
  {
    id: "acct_2120",
    code: "2120",
    name: "GST Output IGST",
    type: "liability",
    gstRelevant: true,
    system: true,
    active: true,
  },
  {
    id: "acct_2200",
    code: "2200",
    name: "GST Input CGST",
    type: "asset",
    gstRelevant: true,
    system: true,
    active: true,
  },
  {
    id: "acct_2210",
    code: "2210",
    name: "GST Input SGST",
    type: "asset",
    gstRelevant: true,
    system: true,
    active: true,
  },
  {
    id: "acct_2220",
    code: "2220",
    name: "GST Input IGST",
    type: "asset",
    gstRelevant: true,
    system: true,
    active: true,
  },
  { id: "acct_3000", code: "3000", name: "Owner's Equity", type: "equity", system: true, active: true },
  {
    id: "acct_4000",
    code: "4000",
    name: "Sales",
    type: "income",
    gstRelevant: true,
    system: true,
    active: true,
  },
  {
    id: "acct_4100",
    code: "4100",
    name: "Sales Returns",
    type: "income",
    gstRelevant: true,
    system: true,
    active: true,
  },
  { id: "acct_5000", code: "5000", name: "Cost of Goods Sold", type: "expense", system: true, active: true },
  {
    id: "acct_5100",
    code: "5100",
    name: "Purchases",
    type: "expense",
    gstRelevant: true,
    system: true,
    active: true,
  },
  { id: "acct_5200", code: "5200", name: "Bank Charges", type: "expense", system: true, active: true },
];

export const defaultAuditTrail: AuditEvent[] = [
  {
    id: "audit_1",
    occurredAt: "2026-04-01T09:00:00.000Z",
    actorName: "System",
    action: "company.seeded",
    entityType: "company",
    entityId: "company_auric",
    summary: "Created the initial India-first workspace profile and default fiscal year.",
  },
  {
    id: "audit_2",
    occurredAt: "2026-04-01T09:05:00.000Z",
    actorName: "System",
    action: "chart.seeded",
    entityType: "account",
    entityId: "chart_default",
    summary: "Seeded the default chart of accounts for GST-ready bookkeeping.",
  },
];

export const defaultFoundationWorkspaceSnapshot: FoundationWorkspaceSnapshot = {
  company: defaultCompanyProfile,
  members: defaultWorkspaceMembers,
  chartOfAccounts: defaultChartOfAccounts,
  auditTrail: defaultAuditTrail,
};
