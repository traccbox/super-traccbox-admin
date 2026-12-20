import assert from "node:assert/strict";
import { test } from "node:test";
import {
  announcementBlock, audienceCompanies, can, compareVersions, configBlock, costlyCompanies, deactivateBlock, extendTrial, forcedUpdates, hasModule, inviteBlock, moveLead, monthlyRevenue, paymentBlock,
  planChangeBlock, reactivate, recordPayment, sendAnnouncement, setModule, suspend, teamBlock, usageCost,
  type Announcement, type Company, type Invoice, type Lead, type Plan, type PlatformUser, type TeamMember, type Usage,
} from "./platform";

const plans: Plan[] = [
  { id: "s", name: "Starter", price: 35000, staffLimit: 10, modules: ["attendance"] },
  { id: "g", name: "Growth", price: 120000, staffLimit: 50, modules: ["attendance", "performance"] },
];
const co: Company = { id: "c", name: "Acme", industry: "Retail", owner: "O", email: "o@example.com", phone: "1", planId: "g", status: "past_due", staff: 24, joinedAt: "2026-01-01", lastActiveAt: "2026-12-01", overrides: {} };
const now = new Date("2026-12-20T12:00:00Z");

test("suspending needs a reason and reactivating restores the earlier status", () => {
  assert.equal(suspend(co, "  ").status, "past_due");
  const s = suspend(co, "Unpaid");
  assert.equal(s.status, "suspended");
  assert.equal(reactivate(s).status, "past_due");
});

test("a company cannot move to a plan too small for its staff", () => {
  assert.match(planChangeBlock(co, plans[0])!, /allows 10/);
  assert.equal(planChangeBlock({ ...co, staff: 9 }, plans[0]), null);
});

test("a feature override applies to one company and disappears when it matches the plan", () => {
  const on = setModule(co, plans[1], "commission", true);
  assert.equal(hasModule(on, plans[1], "commission"), true);
  assert.deepEqual(setModule(on, plans[1], "commission", false).overrides, {});
});

test("only trials can be extended, from today if already ended", () => {
  assert.equal(extendTrial(co, 7, now), co);
  const t = extendTrial({ ...co, status: "trial", trialEndsAt: "2026-12-10T00:00:00Z" }, 7, now);
  assert.equal(t.trialEndsAt, "2026-12-27T12:00:00.000Z");
});

test("revenue counts paying companies only", () => {
  assert.equal(monthlyRevenue([co, { ...co, status: "trial" }, { ...co, status: "suspended" }, { ...co, status: "active", customPrice: 500000 }], plans), 620000);
});

test("a payment is recorded once, a reference is used once, and clearing the debt makes the company active", () => {
  const invoices: Invoice[] = [1, 2].map((n) => ({ id: `i${n}`, companyId: "c", amount: 120000, issuedAt: "2026-11-01", dueAt: "2026-11-15", status: "due" }));
  const one = recordPayment(invoices, [co], "i1", "TRF1", now);
  assert.equal(one.companies[0].status, "past_due"); // still owes the second
  assert.ok(paymentBlock(one.invoices, "i1", "TRF9"));
  assert.ok(paymentBlock(one.invoices, "i2", "trf1"));
  assert.equal(recordPayment(one.invoices, one.companies, "i2", "TRF2", now).companies[0].status, "active");
});

const user = (id: string, role: string, status: PlatformUser["status"] = "active"): PlatformUser => ({ id, companyId: "c", name: id, email: `${id}@example.com`, phone: "1", role, status, emailVerified: true });

test("a company always keeps one active admin", () => {
  const users = [user("a", "Admin"), user("b", "Sales Rep")];
  assert.match(deactivateBlock(users, "a")!, /only active admin/);
  assert.equal(deactivateBlock([...users, user("c", "admin")], "a"), null);
  assert.equal(deactivateBlock(users, "b"), null);
});

test("an invitation is not resent within ten minutes, or to someone who has joined", () => {
  const invited = { ...user("i", "Sales Rep", "invited"), invitedAt: "2026-12-20T11:55:00Z" };
  assert.ok(inviteBlock(invited, now));
  assert.equal(inviteBlock({ ...invited, invitedAt: "2026-12-20T11:00:00Z" }, now), null);
  assert.ok(inviteBlock(user("j", "Admin"), now));
});

test("leads move forward one step at a time", () => {
  const lead: Lead = { id: "1", kind: "waitlist", name: "A", email: "a@example.com", receivedAt: "x", status: "new" };
  assert.equal(moveLead(lead, "converted").status, "new");
  assert.equal(moveLead(moveLead(lead, "contacted"), "converted").status, "converted");
  assert.equal(moveLead(moveLead(moveLead(lead, "contacted"), "converted"), "dismissed").status, "converted");
});

test("usage cost, and companies costing far more per person than usual", () => {
  const rates = { sms: 5, email: 1, mapPer1000: 2000, gpsPer1000: 100 };
  const u = (companyId: string, sms: number): Usage => ({ companyId, checkIns: 0, tasks: 0, gpsPoints: 0, sms, emails: 0, mapLoads: 0, storageGb: 0 });
  assert.equal(usageCost({ ...u("c", 10), mapLoads: 500, gpsPoints: 2000 }, rates), 50 + 1000 + 200);
  const cos = ["a", "b", "c", "d"].map((id) => ({ ...co, id, staff: 10 }));
  assert.deepEqual(costlyCompanies([u("a", 100), u("b", 110), u("c", 120), u("d", 900)], cos, rates), ["d"]);
  assert.deepEqual(costlyCompanies([u("a", 100)], cos, rates), []);
});

test("version rules", () => {
  assert.equal(compareVersions("1.10.0", "1.9.0"), 1);
  const cfg = { latest: "1.9.0", min: "1.5.0", maintenance: { on: false, message: "" }, flags: {} };
  assert.equal(configBlock(cfg), null);
  assert.ok(configBlock({ ...cfg, min: "2.0.0" }));
  assert.ok(configBlock({ ...cfg, latest: "1.9" }));
  assert.ok(configBlock({ ...cfg, maintenance: { on: true, message: " " } }));
  assert.equal(forcedUpdates([{ version: "1.4.9", devices: 30 }, { version: "1.5.0", devices: 70 }, { version: "1.2.0", devices: 5 }], "1.5.0"), 35);
});

test("an announcement is sent once, to the right companies, never to suspended ones", () => {
  const cos: Company[] = [co, { ...co, id: "t", status: "trial" }, { ...co, id: "s", status: "suspended" }, { ...co, id: "x", planId: "s", status: "active" }];
  assert.equal(audienceCompanies("all", cos).length, 3);
  assert.equal(audienceCompanies("trial", cos).length, 1);
  assert.equal(audienceCompanies("plan:s", cos).length, 1);
  const a: Announcement = { id: "1", title: "Maintenance", body: "Sunday 2am", audience: "paid", status: "draft" };
  const sent = sendAnnouncement(a, cos, now);
  assert.equal(sent.reach, 2);
  assert.equal(sendAnnouncement(sent, cos.slice(0, 1), now).reach, 2);
  assert.ok(announcementBlock({ title: "", body: "x" }));
});

test("team roles limit what people can do, and the last owner stays", () => {
  assert.equal(can("support", "billing"), false);
  assert.equal(can("finance", "billing"), true);
  assert.equal(can("viewer", "companies"), false);
  const team: TeamMember[] = [
    { id: "o", name: "O", email: "o@example.com", role: "owner", twoStep: true, active: true },
    { id: "s", name: "S", email: "s@example.com", role: "support", twoStep: true, active: true },
  ];
  assert.ok(teamBlock(team, "o", { remove: true }));
  assert.ok(teamBlock(team, "o", { role: "viewer" }));
  assert.equal(teamBlock(team, "s", { remove: true }), null);
  assert.equal(teamBlock([...team, { ...team[0], id: "o2" }], "o", { remove: true }), null);
});
