import { Building2, CreditCard, Gauge, Inbox, LayoutDashboard, Megaphone, ScrollText, ShieldCheck, Smartphone, ToggleRight, Users } from "lucide-react";
import type { ReactNode } from "react";
import type { CompanyStatus } from "../api/platform";

export const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;
export const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
export const when = (iso: string) => `${day(iso)} ${new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;

const STATUS: Record<CompanyStatus, [string, string, string]> = {
  trial: ["Trial", "bg-blue-50 text-blue-700 ring-blue-200", "bg-blue-500"],
  active: ["Active", "bg-emerald-50 text-emerald-700 ring-emerald-200", "bg-emerald-500"],
  past_due: ["Payment overdue", "bg-amber-50 text-amber-800 ring-amber-200", "bg-amber-500"],
  suspended: ["Suspended", "bg-red-50 text-red-700 ring-red-200", "bg-red-500"],
};
export const STATUS_LABEL = (s: CompanyStatus) => STATUS[s][0];

export const Pill = ({ tone, children }: { tone: string; children: ReactNode }) => (
  <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ring-black/5 ${tone}`}>{children}</span>
);
export const StatusPill = ({ status }: { status: CompanyStatus }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS[status][1]}`}>
    <span className={`h-1.5 w-1.5 rounded-full ${STATUS[status][2]}`} />{STATUS[status][0]}
  </span>
);

const PLAN_TONE: Record<string, string> = {
  Starter: "bg-slate-100 text-slate-700", Growth: "bg-violet-50 text-violet-700", Business: "bg-sky-50 text-sky-700", Enterprise: "bg-amber-50 text-amber-800",
};
export const PlanPill = ({ name }: { name: string }) => <Pill tone={PLAN_TONE[name] ?? "bg-gray-100 text-gray-700"}>{name}</Pill>;

const GRADIENTS = [
  "from-blue-500 to-indigo-600", "from-emerald-500 to-teal-600", "from-violet-500 to-purple-600",
  "from-amber-500 to-orange-600", "from-rose-500 to-pink-600", "from-sky-500 to-cyan-600",
];
/** The same name always gets the same colour. */
export const Avatar = ({ name, size = 36, square = false }: { name: string; size?: number; square?: boolean }) => {
  const hash = [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const initials = name.replace(/^dr\.? /i, "").split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br font-display font-semibold text-white shadow-md ${GRADIENTS[hash % GRADIENTS.length]} ${square ? "rounded-xl" : "rounded-full"}`} style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {initials}
    </span>
  );
};

const PAGE_ICON: Record<string, [typeof Users, string]> = {
  Overview: [LayoutDashboard, "from-blue-500 to-indigo-600"], Companies: [Building2, "from-violet-500 to-purple-600"], People: [Users, "from-sky-500 to-cyan-600"],
  "Usage and cost": [Gauge, "from-amber-500 to-orange-600"], "Plans & billing": [CreditCard, "from-emerald-500 to-teal-600"], Features: [ToggleRight, "from-indigo-500 to-blue-600"],
  Leads: [Inbox, "from-rose-500 to-pink-600"], Announcements: [Megaphone, "from-orange-500 to-red-500"], "Mobile app": [Smartphone, "from-teal-500 to-emerald-600"],
  Team: [ShieldCheck, "from-slate-600 to-slate-800"], "Activity log": [ScrollText, "from-gray-500 to-gray-700"],
};

export const PageHead = ({ title, about, action }: { title: string; about: string; action?: ReactNode }) => {
  const [Icon, tone] = PAGE_ICON[title] ?? [Building2, "from-blue-500 to-indigo-600"];
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3.5">
        <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${tone}`}><Icon className="h-5 w-5" /></span>
        <div>
          <h1 className="text-2xl font-semibold leading-tight">{title}</h1>
          <p className="text-sm text-gray-500">{about}</p>
        </div>
      </div>
      {action}
    </header>
  );
};

export const Card = ({ title, children, className = "", flush = false }: { title?: string; children: ReactNode; className?: string; flush?: boolean }) => (
  <section className={`card overflow-hidden ${className}`}>
    {title && <h2 className="border-b border-gray-100 bg-gradient-to-b from-white to-slate-50/70 px-5 py-3.5 text-base font-semibold">{title}</h2>}
    <div className={flush ? "" : "p-5"}>{children}</div>
  </section>
);

/** A headline number. `hero` makes it the dark one that draws the eye. */
export const StatCard = ({ label, value, hint, icon: Icon, tone, hero = false }: { label: string; value: string; hint: string; icon: typeof Users; tone: string; hero?: boolean }) => (
  <div className={`card card-lift relative overflow-hidden p-5 ${hero ? "border-transparent bg-gradient-to-br from-[#12307a] via-[#1658E5] to-[#3b82f6] text-white shadow-glow" : ""}`}>
    {hero && <span aria-hidden className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />}
    <div className="flex items-start justify-between">
      <p className={`text-sm font-medium ${hero ? "text-blue-100" : "text-gray-500"}`}>{label}</p>
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl shadow-md ${hero ? "bg-white/20 text-white" : `bg-gradient-to-br text-white ${tone}`}`}><Icon className="h-[18px] w-[18px]" /></span>
    </div>
    <p className="mt-2 font-display text-[28px] font-semibold leading-none tabular-nums">{value}</p>
    <p className={`mt-1.5 text-xs ${hero ? "text-blue-100" : "text-gray-500"}`}>{hint}</p>
  </div>
);

export const Switch = ({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} className={`relative h-6 w-11 shrink-0 rounded-full shadow-inner transition-colors disabled:opacity-50 ${on ? "bg-gradient-to-r from-[#2a6cf0] to-brand" : "bg-gray-300"}`}>
    <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform ${on ? "translate-x-5" : ""}`} />
  </button>
);

export const Empty = ({ children }: { children: ReactNode }) => <p className="px-4 py-10 text-center text-sm text-gray-500">{children}</p>;

/** Shown at the top of a screen when the signed-in role can look but not change. */
export const ReadOnly = ({ allowed, what }: { allowed: boolean; what: string }) =>
  allowed ? null : <p role="note" className="mb-4 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600 shadow-sm">You can look but not change anything here. {what}</p>;
