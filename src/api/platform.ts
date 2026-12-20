/** The platform rules, kept pure so they can be tested and matched by the backend. Money is whole naira. */

export type ModuleKey = "attendance" | "field_sales" | "work_areas" | "payout" | "commission" | "workforce" | "performance" | "travel" | "communication";
export type CompanyStatus = "trial" | "active" | "past_due" | "suspended";

export interface Plan {
  id: string;
  name: string;
  /** Per month. 0 for a plan priced per company. */
  price: number;
  /** 0 means unlimited. */
  staffLimit: number;
  modules: ModuleKey[];
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  owner: string;
  email: string;
  phone: string;
  planId: string;
  /** Monthly price agreed with this company, when the plan has none. */
  customPrice?: number;
  status: CompanyStatus;
  statusBeforeSuspension?: CompanyStatus;
  suspendedReason?: string;
  staff: number;
  joinedAt: string;
  lastActiveAt: string;
  trialEndsAt?: string;
  /** Features switched on or off for this company only. */
  overrides: Partial<Record<ModuleKey, boolean>>;
  /** Internal notes for the support team. Never shown to the company. */
  notes?: Array<{ at: string; by: string; text: string }>;
}

export interface Invoice {
  id: string;
  companyId: string;
  amount: number;
  issuedAt: string;
  dueAt: string;
  status: "due" | "paid";
  paidAt?: string;
  reference?: string;
}

export interface TrialSettings {
  enabled: boolean;
  days: number;
  maxStaff: number;
  maxBranches: number;
  reminderDaysBefore: number;
  disableWhenExpired: boolean;
}

export const hasModule = (c: Company, plan: Plan, key: ModuleKey) => c.overrides[key] ?? plan.modules.includes(key);

/** Returns the company with one feature set. An override that matches the plan is dropped, so plan changes still apply. */
export function setModule(c: Company, plan: Plan, key: ModuleKey, on: boolean): Company {
  const overrides = { ...c.overrides };
  if (plan.modules.includes(key) === on) delete overrides[key];
  else overrides[key] = on;
  return { ...c, overrides };
}

export function suspend(c: Company, reason: string): Company {
  if (c.status === "suspended" || !reason.trim()) return c;
  return { ...c, status: "suspended", statusBeforeSuspension: c.status, suspendedReason: reason.trim() };
}

export function reactivate(c: Company): Company {
  if (c.status !== "suspended") return c;
  return { ...c, status: c.statusBeforeSuspension ?? "active", statusBeforeSuspension: undefined, suspendedReason: undefined };
}

/** Why a company cannot move to this plan, or null if it can. */
export function planChangeBlock(c: Company, plan: Plan): string | null {
  if (c.planId === plan.id) return "The company is already on this plan.";
  if (plan.staffLimit && c.staff > plan.staffLimit) return `${plan.name} allows ${plan.staffLimit} staff; this company has ${c.staff}.`;
  return null;
}

export function extendTrial(c: Company, days: number, now: Date): Company {
  if (c.status !== "trial" || !Number.isInteger(days) || days < 1 || days > 60) return c;
  const from = Math.max(now.getTime(), c.trialEndsAt ? new Date(c.trialEndsAt).getTime() : 0);
  return { ...c, trialEndsAt: new Date(from + days * 86400000).toISOString() };
}

export const monthlyPrice = (c: Company, plans: Plan[]) => c.customPrice ?? plans.find((p) => p.id === c.planId)?.price ?? 0;

/** Monthly income expected from companies that are paying. Trials and suspended companies count nothing. */
export const monthlyRevenue = (companies: Company[], plans: Plan[]) =>
  companies.filter((c) => c.status === "active" || c.status === "past_due").reduce((s, c) => s + monthlyPrice(c, plans), 0);

/** Why a payment cannot be recorded, or null. One transfer reference pays one invoice. */
export function paymentBlock(invoices: Invoice[], id: string, reference: string): string | null {
  const inv = invoices.find((i) => i.id === id);
  if (!inv) return "That invoice no longer exists.";
  if (inv.status === "paid") return "This invoice is already paid.";
  const ref = reference.trim().toLowerCase();
  if (!ref) return "Enter the payment reference.";
  if (invoices.some((i) => i.reference?.toLowerCase() === ref)) return "That reference was already used on another invoice.";
  return null;
}

export function recordPayment(invoices: Invoice[], companies: Company[], id: string, reference: string, now: Date) {
  if (paymentBlock(invoices, id, reference)) return { invoices, companies };
  const next = invoices.map((i) => (i.id === id ? { ...i, status: "paid" as const, reference: reference.trim(), paidAt: now.toISOString() } : i));
  const companyId = invoices.find((i) => i.id === id)!.companyId;
  const stillOverdue = next.some((i) => i.companyId === companyId && i.status === "due" && new Date(i.dueAt) < now);
  return {
    invoices: next,
    companies: companies.map((c) => {
      if (c.id !== companyId || stillOverdue) return c;
      if (c.status === "past_due") return { ...c, status: "active" as const };
      if (c.statusBeforeSuspension === "past_due") return { ...c, statusBeforeSuspension: "active" as const };
      return c;
    }),
  };
}

// ─── People ─────────────────────────────────────────────────────────────────

export type UserStatus = "invited" | "active" | "deactivated";

export interface PlatformUser {
  id: string;
  companyId: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: UserStatus;
  emailVerified: boolean;
  lastLoginAt?: string;
  invitedAt?: string;
}

const isAdminRole = (r: string) => r.trim().toLowerCase() === "admin";

/** Why this person cannot be deactivated, or null. A company must always keep one active admin. */
export function deactivateBlock(users: PlatformUser[], id: string): string | null {
  const u = users.find((x) => x.id === id);
  if (!u) return "That person no longer exists.";
  if (u.status === "deactivated") return "Already deactivated.";
  if (isAdminRole(u.role) && u.status === "active" && !users.some((x) => x.id !== id && x.companyId === u.companyId && isAdminRole(x.role) && x.status === "active"))
    return "This is the only active admin at their company. Make someone else an admin first.";
  return null;
}

export const deactivateUser = (users: PlatformUser[], id: string) => (deactivateBlock(users, id) ? users : users.map((u) => (u.id === id ? { ...u, status: "deactivated" as const } : u)));
export const reactivateUser = (users: PlatformUser[], id: string) => users.map((u) => (u.id === id && u.status === "deactivated" ? { ...u, status: u.lastLoginAt ? ("active" as const) : ("invited" as const) } : u));
export const verifyEmail = (users: PlatformUser[], id: string) => users.map((u) => (u.id === id && !u.emailVerified ? { ...u, emailVerified: true } : u));

/** An invitation can be sent again once every 10 minutes, and only while the person has not joined. */
export function inviteBlock(u: PlatformUser, now: Date): string | null {
  if (u.status !== "invited") return "They have already joined.";
  if (u.invitedAt && now.getTime() - new Date(u.invitedAt).getTime() < 10 * 60000) return "An invitation was sent a moment ago. Try again in a few minutes.";
  return null;
}
export const resendInvite = (users: PlatformUser[], id: string, now: Date) => users.map((u) => (u.id === id && !inviteBlock(u, now) ? { ...u, invitedAt: now.toISOString() } : u));

// ─── Leads ──────────────────────────────────────────────────────────────────

export type LeadStatus = "new" | "contacted" | "converted" | "dismissed";
export interface Lead {
  id: string;
  kind: "waitlist" | "contact" | "demo";
  name: string;
  email: string;
  company?: string;
  message?: string;
  receivedAt: string;
  status: LeadStatus;
  note?: string;
}
export const LEAD_NEXT: Record<LeadStatus, LeadStatus[]> = { new: ["contacted", "dismissed"], contacted: ["converted", "dismissed"], converted: [], dismissed: ["new"] };
export const moveLead = (l: Lead, to: LeadStatus, note?: string): Lead => (LEAD_NEXT[l.status].includes(to) ? { ...l, status: to, note: note?.trim() || l.note } : l);

// ─── Usage ──────────────────────────────────────────────────────────────────

export interface Usage {
  companyId: string;
  checkIns: number;
  tasks: number;
  gpsPoints: number;
  sms: number;
  emails: number;
  mapLoads: number;
  storageGb: number;
}
/** What each unit costs TraccBox, in naira. Maps and GPS are per 1,000. */
export interface Rates { sms: number; email: number; mapPer1000: number; gpsPer1000: number }

export const usageCost = (u: Usage, r: Rates) => Math.round(u.sms * r.sms + u.emails * r.email + (u.mapLoads / 1000) * r.mapPer1000 + (u.gpsPoints / 1000) * r.gpsPer1000);

/** Companies costing more than twice the typical cost per staff member. Needs at least three to compare. */
export function costlyCompanies(usages: Usage[], companies: Company[], rates: Rates): string[] {
  const rows = usages.map((u) => ({ id: u.companyId, per: usageCost(u, rates) / Math.max(1, companies.find((c) => c.id === u.companyId)?.staff ?? 1) }));
  if (rows.length < 3) return [];
  const sorted = rows.map((r) => r.per).sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  return median > 0 ? rows.filter((r) => r.per > median * 2).map((r) => r.id) : [];
}

// ─── Mobile app ─────────────────────────────────────────────────────────────

const parts = (v: string) => v.split(".").map(Number);
export const validVersion = (v: string) => /^\d+\.\d+\.\d+$/.test(v.trim());
export function compareVersions(a: string, b: string) {
  const x = parts(a), y = parts(b);
  for (let i = 0; i < 3; i += 1) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
  return 0;
}

export interface AppConfig {
  latest: string;
  min: string;
  maintenance: { on: boolean; message: string };
  flags: Record<string, boolean>;
}

export function configBlock(c: AppConfig): string | null {
  if (!validVersion(c.latest) || !validVersion(c.min)) return "Versions look like 1.9.0.";
  if (compareVersions(c.min, c.latest) > 0) return "The lowest allowed version cannot be newer than the latest one.";
  if (c.maintenance.on && !c.maintenance.message.trim()) return "Write the message people will see during maintenance.";
  return null;
}
/** How many phones would be told to update before they can carry on. */
export const forcedUpdates = (installs: Array<{ version: string; devices: number }>, min: string) =>
  installs.filter((i) => compareVersions(i.version, min) < 0).reduce((s, i) => s + i.devices, 0);

// ─── Announcements ──────────────────────────────────────────────────────────

export type Audience = "all" | "trial" | "paid" | `plan:${string}`;
export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: Audience;
  status: "draft" | "sent";
  sentAt?: string;
  reach?: number;
}
export const audienceCompanies = (a: Audience, companies: Company[]) =>
  companies.filter((c) => c.status !== "suspended" && (a === "all" || (a === "trial" ? c.status === "trial" : a === "paid" ? c.status !== "trial" : c.planId === a.slice(5))));

export const announcementBlock = (a: Pick<Announcement, "title" | "body">) => (!a.title.trim() ? "Add a title." : !a.body.trim() ? "Write the message." : null);
/** A sent announcement is final, and sending twice does nothing. */
export const sendAnnouncement = (a: Announcement, companies: Company[], now: Date): Announcement =>
  a.status === "sent" || announcementBlock(a) ? a : { ...a, status: "sent", sentAt: now.toISOString(), reach: audienceCompanies(a.audience, companies).length };

// ─── The super admin team ───────────────────────────────────────────────────

export type TeamRole = "owner" | "support" | "finance" | "viewer";
export type Ability = "companies" | "billing" | "users" | "leads" | "announce" | "app" | "team";
const ABILITIES: Record<TeamRole, Ability[]> = {
  owner: ["companies", "billing", "users", "leads", "announce", "app", "team"],
  support: ["users", "leads"],
  finance: ["billing"],
  viewer: [],
};
export const can = (role: TeamRole, a: Ability) => ABILITIES[role].includes(a);

export interface TeamMember { id: string; name: string; email: string; role: TeamRole; twoStep: boolean; active: boolean; lastSignInAt?: string }

export function teamBlock(team: TeamMember[], id: string, change: { remove: true } | { role: TeamRole }): string | null {
  const m = team.find((x) => x.id === id);
  if (!m || !m.active) return "That person is not on the team.";
  const owners = team.filter((x) => x.active && x.role === "owner");
  const losesOwner = m.role === "owner" && ("remove" in change || change.role !== "owner");
  if (losesOwner && owners.length < 2) return "TraccBox must keep at least one owner.";
  return null;
}
