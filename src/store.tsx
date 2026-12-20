import { createContext, useContext, useMemo, useReducer, useState, type ReactNode } from "react";
import {
  can, configBlock, deactivateBlock, deactivateUser, extendTrial, inviteBlock, moveLead, planChangeBlock, reactivate, reactivateUser, recordPayment, resendInvite, sendAnnouncement, setModule, suspend,
  teamBlock, verifyEmail, type Ability, type Announcement, type AppConfig, type Company, type Invoice, type Lead, type LeadStatus, type ModuleKey, type Plan, type PlatformUser, type Rates,
  type TeamMember, type TeamRole, type TrialSettings,
} from "./api/platform";
import { ANNOUNCEMENTS, APP_CONFIG, COMPANIES, INVOICES, LEADS, PLANS, RATES, SAMPLE_NOW, TEAM, TRIAL, USAGE, USERS } from "./api/sample";

export interface Entry { id: string; at: string; by: string; action: string; target: string; detail?: string }

interface State {
  companies: Company[]; plans: Plan[]; invoices: Invoice[]; trial: TrialSettings; users: PlatformUser[]; leads: Lead[];
  rates: Rates; app: AppConfig; announcements: Announcement[]; team: TeamMember[]; log: Entry[]; role: TeamRole;
}
type Change = Partial<Omit<State, "log">> & { entry?: Omit<Entry, "id" | "at" | "by"> };

const ROLE_NAME: Record<TeamRole, string> = { owner: "Owner", support: "Support", finance: "Finance", viewer: "Viewer" };
let n = 0;

/** Every change is logged in the same step, so nothing can change without a record. */
const reducer = (s: State, { entry, ...change }: Change): State => ({
  ...s, ...change,
  log: entry ? [{ ...entry, id: `log-${(n += 1)}`, at: new Date().toISOString(), by: `Sample ${ROLE_NAME[change.role ?? s.role].toLowerCase()}` }, ...s.log] : s.log,
});

function useApi() {
  const [s, dispatch] = useReducer(reducer, {
    companies: COMPANIES, plans: PLANS, invoices: INVOICES, trial: TRIAL, users: USERS, leads: LEADS, rates: RATES, app: APP_CONFIG,
    announcements: ANNOUNCEMENTS, team: TEAM, log: [], role: "owner",
  });
  return useMemo(() => {
    const may = (a: Ability) => can(s.role, a);
    const company = (id: string) => s.companies.find((c) => c.id === id);
    const plan = (id: string) => s.plans.find((p) => p.id === id)!;
    const userName = (u: PlatformUser) => `${u.name} (${company(u.companyId)?.name})`;
    const change = (next: Company, action: string, detail?: string) => {
      if (!may("companies") || next === company(next.id)) return;
      dispatch({ companies: s.companies.map((c) => (c.id === next.id ? next : c)), entry: { action, target: next.name, detail } });
    };
    const person = (id: string, ok: boolean, users: PlatformUser[], action: string) => {
      const u = s.users.find((x) => x.id === id);
      if (!ok || !u || users === s.users) return;
      dispatch({ users, entry: { action, target: userName(u) } });
    };
    return {
      ...s, now: SAMPLE_NOW, may, company, plan, setRole: (role: TeamRole) => dispatch({ role }),
      suspend: (id: string, reason: string) => change(suspend(company(id)!, reason), "Company suspended", reason),
      reactivate: (id: string) => change(reactivate(company(id)!), "Company reactivated"),
      extendTrial: (id: string, days: number) => change(extendTrial(company(id)!, days, SAMPLE_NOW), "Trial extended", `${days} days`),
      changePlan: (id: string, planId: string) => {
        const c = company(id)!;
        if (planChangeBlock(c, plan(planId))) return;
        change({ ...c, planId, customPrice: undefined, overrides: {} }, "Plan changed", `${plan(c.planId).name} to ${plan(planId).name}`);
      },
      setModule: (id: string, key: ModuleKey, on: boolean) => {
        const c = company(id)!;
        change(setModule(c, plan(c.planId), key, on), on ? "Feature switched on" : "Feature switched off", key.replace("_", " "));
      },
      addNote: (id: string, text: string) => {
        const c = company(id)!;
        if (!text.trim() || !s.role) return;
        change({ ...c, notes: [{ at: new Date().toISOString(), by: `Sample ${ROLE_NAME[s.role].toLowerCase()}`, text: text.trim() }, ...(c.notes ?? [])] }, "Note added", text.trim().slice(0, 80));
      },
      pay: (invoiceId: string, reference: string) => {
        if (!may("billing")) return;
        const next = recordPayment(s.invoices, s.companies, invoiceId, reference, SAMPLE_NOW);
        if (next.invoices === s.invoices) return;
        const inv = s.invoices.find((i) => i.id === invoiceId)!;
        dispatch({ ...next, entry: { action: "Payment recorded", target: company(inv.companyId)!.name, detail: `₦${inv.amount.toLocaleString("en-NG")}, ${reference.trim()}` } });
      },
      savePlan: (p: Plan) => may("companies") && dispatch({ plans: s.plans.map((x) => (x.id === p.id ? p : x)), entry: { action: "Plan changed", target: p.name, detail: `₦${p.price.toLocaleString("en-NG")} a month, ${p.staffLimit || "unlimited"} staff, ${p.modules.length} features` } }),
      saveTrial: (trial: TrialSettings) => may("billing") && dispatch({ trial, entry: { action: "Trial settings saved", target: "All new companies", detail: trial.enabled ? `${trial.days} days, ${trial.maxStaff} staff` : "Trials switched off" } }),
      saveRates: (rates: Rates) => may("billing") && dispatch({ rates, entry: { action: "Cost rates changed", target: "Usage estimates" } }),
      deactivateUser: (id: string) => person(id, may("users"), deactivateUser(s.users, id), "Person deactivated"),
      reactivateUser: (id: string) => person(id, may("users"), reactivateUser(s.users, id), "Person reactivated"),
      verifyUser: (id: string) => person(id, may("users"), verifyEmail(s.users, id), "Email marked verified"),
      resendInvite: (id: string) => person(id, may("users") && !inviteBlock(s.users.find((u) => u.id === id)!, SAMPLE_NOW), resendInvite(s.users, id, SAMPLE_NOW), "Invitation sent again"),
      userBlock: (id: string) => deactivateBlock(s.users, id),
      moveLead: (id: string, to: LeadStatus, note?: string) => {
        const l = s.leads.find((x) => x.id === id)!;
        const next = moveLead(l, to, note);
        if (!may("leads") || next === l) return;
        dispatch({ leads: s.leads.map((x) => (x.id === id ? next : x)), entry: { action: `Lead marked ${to}`, target: l.name, detail: note?.trim() || undefined } });
      },
      saveApp: (app: AppConfig) => {
        if (!may("app") || configBlock(app)) return;
        dispatch({ app, entry: { action: "Mobile app settings saved", target: "Mobile app", detail: `latest ${app.latest}, lowest ${app.min}${app.maintenance.on ? ", maintenance on" : ""}` } });
      },
      announce: (a: Announcement) => {
        if (!may("announce")) return;
        const sent = sendAnnouncement(a, s.companies, SAMPLE_NOW);
        if (sent === a) return;
        dispatch({ announcements: [sent, ...s.announcements], entry: { action: "Announcement sent", target: a.title, detail: `${sent.reach} companies` } });
      },
      addMember: (m: Omit<TeamMember, "id" | "active" | "twoStep">) => {
        if (!may("team") || s.team.some((x) => x.active && x.email.toLowerCase() === m.email.trim().toLowerCase())) return;
        dispatch({ team: [...s.team, { ...m, email: m.email.trim(), id: `t${s.team.length + 1}`, active: true, twoStep: false }], entry: { action: "Team member added", target: m.name, detail: ROLE_NAME[m.role] } });
      },
      setMemberRole: (id: string, role: TeamRole) => {
        const m = s.team.find((x) => x.id === id)!;
        if (!may("team") || teamBlock(s.team, id, { role }) || m.role === role) return;
        dispatch({ team: s.team.map((x) => (x.id === id ? { ...x, role } : x)), entry: { action: "Team role changed", target: m.name, detail: `${ROLE_NAME[m.role]} to ${ROLE_NAME[role]}` } });
      },
      removeMember: (id: string) => {
        const m = s.team.find((x) => x.id === id)!;
        if (!may("team") || teamBlock(s.team, id, { remove: true })) return;
        dispatch({ team: s.team.map((x) => (x.id === id ? { ...x, active: false } : x)), entry: { action: "Team member removed", target: m.name } });
      },
      usage: USAGE,
    };
  }, [s]);
}

const Ctx = createContext<ReturnType<typeof useApi> | null>(null);

export function PlatformProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useApi()}>{children}</Ctx.Provider>;
}

export const usePlatform = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePlatform must be used inside PlatformProvider");
  return v;
};

export const ROLE_LABEL = ROLE_NAME;

/** Stand-in sign-in. Replace with real authentication and a second step before this is published. */
export function useSession() {
  const [signedIn, setSignedIn] = useState(() => sessionStorage.getItem("sa_sample") === "1");
  return {
    signedIn,
    signIn: () => { sessionStorage.setItem("sa_sample", "1"); setSignedIn(true); },
    signOut: () => { sessionStorage.removeItem("sa_sample"); setSignedIn(false); },
  };
}
