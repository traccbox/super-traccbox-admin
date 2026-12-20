/** SAMPLE DATA. Invented companies, nothing from a server. Plan names and prices match the customer dashboard. */
import type { Announcement, AppConfig, Company, CompanyStatus, Invoice, Lead, ModuleKey, Plan, PlatformUser, Rates, TeamMember, TrialSettings, Usage } from "./platform";

export const SAMPLE_NOW = new Date("2026-12-20T10:00:00Z");

export const MODULES: Array<{ key: ModuleKey; name: string; about: string; where: string }> = [
  { key: "attendance", name: "Attendance & clock-in", about: "GPS check-in and check-out for staff.", where: "Web and mobile" },
  { key: "field_sales", name: "Field sales & tasks", about: "Assigning tasks and following them on the map.", where: "Web and mobile" },
  { key: "work_areas", name: "Work areas", about: "Geofenced sites staff can clock in from.", where: "Web and mobile" },
  { key: "performance", name: "Performance reports", about: "Daily logs, weekly and monthly reports.", where: "Web" },
  { key: "travel", name: "Travel monitoring", about: "Distance travelled and live location.", where: "Web and mobile" },
  { key: "payout", name: "Daily attendance & payout", about: "Daily workers, pay slips and disbursal.", where: "Web" },
  { key: "commission", name: "Riders & commission", about: "Pay plans, own tasks, pickup and delivery, route issues.", where: "Web and mobile" },
  { key: "workforce", name: "Workforce & supervisor", about: "Supervisors, teams, daily reports and scorecards.", where: "Web and mobile" },
  { key: "communication", name: "Call history", about: "Call logs between staff and customers.", where: "Web" },
];

const starter: ModuleKey[] = ["attendance", "field_sales"];
const growth: ModuleKey[] = [...starter, "work_areas", "performance", "travel"];
const business: ModuleKey[] = [...growth, "payout", "commission", "workforce", "communication"];

export const PLANS: Plan[] = [
  { id: "starter", name: "Starter", price: 35000, staffLimit: 10, modules: starter },
  { id: "growth", name: "Growth", price: 120000, staffLimit: 50, modules: growth },
  { id: "business", name: "Business", price: 280000, staffLimit: 200, modules: business },
  { id: "enterprise", name: "Enterprise", price: 0, staffLimit: 0, modules: business },
];

export const TRIAL: TrialSettings = { enabled: true, days: 14, maxStaff: 10, maxBranches: 2, reminderDaysBefore: 3, disableWhenExpired: true };

const iso = (daysFromNow: number) => new Date(SAMPLE_NOW.getTime() + daysFromNow * 86400000).toISOString();

type Row = [name: string, industry: string, owner: string, plan: string, status: CompanyStatus, staff: number, joinedDaysAgo: number, seenDaysAgo: number];
const ROWS: Row[] = [
  ["Sahel Building Supplies", "Construction & Real Estate", "Aisha Bello", "business", "active", 132, 340, 0],
  ["QuickParcel Express", "Logistics & Warehousing", "Tunde Ojo", "business", "active", 86, 298, 0],
  ["Lagos Fresh Foods", "Retail & Hospitality", "Ngozi Eze", "growth", "active", 41, 260, 1],
  ["MedLink Pharma", "Healthcare", "Dr. Femi Ade", "growth", "past_due", 33, 214, 2],
  ["Apex Manufacturing", "Manufacturing", "Chuka Obi", "enterprise", "active", 410, 190, 0],
  ["CleanSpace Facilities", "Facilities Management", "Grace Udo", "growth", "active", 27, 150, 3],
  ["Northgate Homes", "Construction & Real Estate", "Musa Garba", "starter", "active", 8, 120, 6],
  ["Harbour Freight Co", "Logistics & Warehousing", "Kelechi Nwosu", "growth", "suspended", 19, 118, 40],
  ["Green Farm Cooperative", "Something else", "Hauwa Sani", "starter", "active", 10, 77, 1],
  ["Metro Mart", "Retail & Hospitality", "Segun Alabi", "starter", "trial", 6, 11, 0],
  ["Precision Fittings", "Manufacturing", "Ifeoma Chukwu", "starter", "trial", 9, 9, 1],
  ["CarePoint Clinics", "Healthcare", "Blessing Okon", "starter", "trial", 4, 3, 0],
];

export const COMPANIES: Company[] = ROWS.map(([name, industry, owner, planId, status, staff, joined, seen], i) => ({
  id: `co-${i + 1}`, name, industry, owner,
  email: `${owner.toLowerCase().replace(/^dr\. /, "").replace(/[^a-z]+/g, ".")}@example.com`,
  phone: `+234 80${i % 9} ${200 + i * 13} ${4100 + i * 71}`,
  planId, status, staff, joinedAt: iso(-joined), lastActiveAt: iso(-seen), overrides: {},
  ...(planId === "enterprise" ? { customPrice: 650000 } : {}),
  ...(status === "trial" ? { trialEndsAt: iso(14 - joined) } : {}),
  ...(status === "suspended" ? { statusBeforeSuspension: "past_due" as CompanyStatus, suspendedReason: "Two invoices unpaid after reminders." } : {}),
}));

const price = (c: Company) => c.customPrice ?? PLANS.find((p) => p.id === c.planId)!.price;

export const INVOICES: Invoice[] = COMPANIES.filter((c) => c.status !== "trial").flatMap((c, i) => {
  const owes = c.status === "past_due" || c.status === "suspended";
  const bill = (n: number, issued: number, paid: boolean): Invoice => ({
    id: `inv-${c.id}-${n}`, companyId: c.id, amount: price(c), issuedAt: iso(issued), dueAt: iso(issued + 7),
    status: paid ? "paid" : "due", ...(paid ? { paidAt: iso(issued + 3), reference: `TRF-${4100 + i * 10 + n}` } : {}),
  });
  return [bill(1, -49, c.status !== "suspended"), bill(2, -19, !owes)];
});

// ─── People ─────────────────────────────────────────────────────────────────

const FIRST = ["Ada", "Bayo", "Chika", "Dayo", "Emeka", "Funmi", "Gbenga", "Halima", "Ifeanyi", "Jide", "Kemi", "Lola", "Musa", "Nkem", "Ope"];
const LAST = ["Okafor", "Bello", "Adeyemi", "Eze", "Ibrahim", "Nwosu", "Ogunleye", "Sani", "Obi", "Lawal"];
const ROLES = ["Admin", "Manager", "Sales Rep", "Sales Rep", "Supervisor", "Finance", "HR"];

/** A handful of people per company. The real list has everyone; this is only enough to try the screens. */
export const USERS: PlatformUser[] = COMPANIES.flatMap((c, ci) =>
  Array.from({ length: Math.min(6, Math.max(3, Math.round(c.staff / 12))) }, (_, i) => {
    const name = `${FIRST[(ci * 3 + i) % FIRST.length]} ${LAST[(ci + i * 2) % LAST.length]}`;
    const role = i === 0 ? "Admin" : ROLES[(ci + i) % ROLES.length];
    const status = c.status === "trial" && i > 1 ? "invited" : ci === 3 && i === 2 ? "deactivated" : ci === 6 && i === 1 ? "invited" : "active";
    return {
      id: `u-${ci + 1}-${i + 1}`, companyId: c.id, name: i === 0 ? c.owner : name, role, status,
      email: `${(i === 0 ? c.owner : name).toLowerCase().replace(/^dr\. /, "").replace(/[^a-z]+/g, ".")}@${c.name.toLowerCase().replace(/[^a-z]+/g, "")}.example.com`,
      phone: `+234 70${(ci + i) % 9} ${300 + ci * 17 + i} ${5000 + ci * 91 + i * 7}`,
      emailVerified: !(ci === 9 && i === 1) && status !== "invited",
      ...(status === "active" || status === "deactivated" ? { lastLoginAt: iso(-((ci * 2 + i * 3) % 20)) } : { invitedAt: iso(-3) }),
    } as PlatformUser;
  }),
);

// ─── Leads from the website ─────────────────────────────────────────────────

export const LEADS: Lead[] = [
  { id: "l1", kind: "demo", name: "Adaobi Nnamdi", email: "adaobi@brightlogistics.example.com", company: "Bright Logistics", message: "We run 60 riders in Abuja and want to see the commission module.", receivedAt: iso(-1), status: "new" },
  { id: "l2", kind: "contact", name: "Samuel Peters", email: "samuel@peterspharma.example.com", company: "Peters Pharma", message: "Do you support supervisors on night shifts?", receivedAt: iso(-1), status: "new" },
  { id: "l3", kind: "waitlist", name: "Zainab Yusuf", email: "zainab.y@example.com", receivedAt: iso(-2), status: "new" },
  { id: "l4", kind: "waitlist", name: "Gbenga Alabi", email: "gbenga.a@example.com", company: "Alabi & Sons Building", receivedAt: iso(-4), status: "contacted", note: "Called. Wants a trial next week." },
  { id: "l5", kind: "demo", name: "Ruth Ibekwe", email: "ruth@quickmart.example.com", company: "QuickMart", receivedAt: iso(-6), status: "contacted" },
  { id: "l6", kind: "contact", name: "Peter Okon", email: "peter.o@example.com", message: "Pricing for 300 staff?", receivedAt: iso(-9), status: "converted", note: "Moved to Enterprise talks." },
  { id: "l7", kind: "waitlist", name: "Test Test", email: "test@test.example.com", receivedAt: iso(-12), status: "dismissed", note: "Spam." },
];

// ─── Usage this month ───────────────────────────────────────────────────────

export const RATES: Rates = { sms: 6, email: 0.4, mapPer1000: 2800, gpsPer1000: 60 };

export const USAGE: Usage[] = COMPANIES.filter((c) => c.status !== "trial" || c.staff > 5).map((c, i) => {
  const staff = c.status === "suspended" ? 0 : c.staff;
  const heavy = c.name === "QuickParcel Express" ? 4 : 1; // live tracking on many riders
  return {
    companyId: c.id, checkIns: staff * 21, tasks: staff * (14 + (i % 5)), gpsPoints: staff * 900 * heavy, sms: staff * (3 + (i % 4)),
    emails: staff * 6, mapLoads: staff * (60 + i * 5) * heavy, storageGb: Math.round(staff * 0.09 * 10) / 10,
  };
});

// ─── Mobile app ─────────────────────────────────────────────────────────────

export const APP_CONFIG: AppConfig = {
  latest: "1.9.0",
  min: "1.5.0",
  maintenance: { on: false, message: "TraccBox is being updated. Please try again in a few minutes." },
  flags: { ownTasks: false, pickupDelivery: false, earningsTab: true, supervisorArea: true, myKpi: true },
};
export const FLAGS: Array<{ key: string; name: string; about: string }> = [
  { key: "supervisorArea", name: "Supervisor screens", about: "Today, Team, Work and Reports for users with the Supervisor role." },
  { key: "earningsTab", name: "Earnings and Payslips", about: "The extra tabs for sales reps enrolled in commission." },
  { key: "myKpi", name: "My KPI", about: "Each person's own score from their own tasks." },
  { key: "ownTasks", name: "Staff add their own tasks", about: "The Add Task button. Keep off until the server stores these tasks." },
  { key: "pickupDelivery", name: "Pickup and delivery", about: "Two-stop jobs with a same-day reward. Keep off until the server supports it." },
];
export const INSTALLS = [
  { version: "1.9.0", devices: 612 }, { version: "1.8.2", devices: 301 }, { version: "1.7.0", devices: 118 },
  { version: "1.5.0", devices: 64 }, { version: "1.4.1", devices: 37 }, { version: "1.2.0", devices: 9 },
];

// ─── Announcements and team ─────────────────────────────────────────────────

export const ANNOUNCEMENTS: Announcement[] = [
  { id: "a1", title: "New: riders and commission", body: "Sales reps can now earn commission, with weekly payslips. Ask your TraccBox contact to switch it on.", audience: "paid", status: "sent", sentAt: iso(-12), reach: 8 },
];

export const TEAM: TeamMember[] = [
  { id: "t1", name: "Victor Moses", email: "victor@traccbox.example.com", role: "owner", twoStep: true, active: true, lastSignInAt: iso(0) },
  { id: "t2", name: "Amaka Obi", email: "amaka@traccbox.example.com", role: "support", twoStep: true, active: true, lastSignInAt: iso(-1) },
  { id: "t3", name: "Tolu Fashola", email: "tolu@traccbox.example.com", role: "finance", twoStep: false, active: true, lastSignInAt: iso(-3) },
];
