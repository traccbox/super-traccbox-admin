import { NavLink, Outlet } from "react-router-dom";
import { Building2, CreditCard, Gauge, Inbox, LayoutDashboard, LogOut, Megaphone, ScrollText, ShieldCheck, Smartphone, ToggleRight, Users } from "lucide-react";
import type { TeamRole } from "../api/platform";
import { ROLE_LABEL, usePlatform } from "../store";
import { Avatar } from "./ui";

const GROUPS = [
  ["Platform", [["/", "Overview", LayoutDashboard], ["/companies", "Companies", Building2], ["/users", "People", Users], ["/usage", "Usage and cost", Gauge]]],
  ["Money", [["/billing", "Plans & billing", CreditCard], ["/features", "Features", ToggleRight]]],
  ["Reach", [["/leads", "Leads", Inbox], ["/announcements", "Announcements", Megaphone]]],
  ["System", [["/app", "Mobile app", Smartphone], ["/team", "Team", ShieldCheck], ["/activity", "Activity log", ScrollText]]],
] as const;

export default function Layout({ signOut }: { signOut: () => void }) {
  const { role, setRole, leads } = usePlatform();
  const fresh = leads.filter((l) => l.status === "new").length;
  return (
    <div className="min-h-screen md:flex">
      <aside className="relative bg-gradient-to-b from-[#0B1736] via-[#0c1d49] to-[#0a1a40] text-white shadow-[8px_0_30px_-12px_rgba(11,23,54,.6)] md:sticky md:top-0 md:flex md:h-screen md:w-64 md:flex-col">
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden h-40 bg-gradient-to-b from-brand/25 to-transparent md:block" />
        <div className="relative flex items-center gap-3 px-5 pb-4 pt-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-lg shadow-black/30"><img src="/icon.png" alt="" className="h-6 w-6" /></span>
          <div>
            <p className="font-display text-lg font-bold leading-tight">TraccBox</p>
            <p className="text-[11px] font-medium text-blue-300">Super Admin</p>
          </div>
        </div>
        <nav aria-label="Main" className="relative flex gap-4 overflow-x-auto px-3 pb-3 md:block md:flex-1 md:space-y-5 md:overflow-y-auto md:pt-1">
          {GROUPS.map(([group, items]) => (
            <div key={group} className="flex gap-1 md:block md:space-y-1">
              <p className="hidden px-3 pb-1 text-[11px] font-semibold tracking-wide text-blue-300/60 md:block">{group}</p>
              {items.map(([to, label, Icon]) => (
                <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `group flex items-center gap-3 whitespace-nowrap rounded-xl px-2.5 py-2 text-sm font-medium transition-all ${isActive ? "bg-gradient-to-r from-[#2a6cf0] to-brand text-white shadow-glow shadow-inset" : "text-blue-100/80 hover:bg-white/[0.07] hover:text-white"}`}>
                  {({ isActive }) => (
                    <>
                      <span className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${isActive ? "bg-white/20" : "bg-white/[0.06] group-hover:bg-white/10"}`}><Icon className="h-4 w-4" /></span>
                      {label}
                      {to === "/leads" && fresh > 0 && <span className="ml-auto rounded-full bg-amber-400 px-1.5 text-[10px] font-bold leading-4 text-gray-900 shadow">{fresh}</span>}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="relative m-3 hidden rounded-2xl bg-white/[0.06] p-3 ring-1 ring-white/10 md:block">
          <div className="flex items-center gap-2.5">
            <Avatar name="Sample admin" size={34} />
            <div className="min-w-0"><p className="truncate text-sm font-medium">Sample {ROLE_LABEL[role].toLowerCase()}</p><button type="button" onClick={signOut} className="inline-flex items-center gap-1 text-xs text-blue-200 hover:text-white"><LogOut className="h-3 w-3" />Sign out</button></div>
          </div>
          <label htmlFor="as" className="mt-3 block text-[11px] text-blue-300">Preview as (sample only)</label>
          <select id="as" value={role} onChange={(e) => setRole(e.target.value as TeamRole)} className="mt-1 w-full rounded-lg border border-white/15 bg-white/10 px-2 py-1.5 text-sm text-white">
            {(Object.keys(ROLE_LABEL) as TeamRole[]).map((r) => <option key={r} value={r} className="text-gray-900">{ROLE_LABEL[r]}</option>)}
          </select>
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/60 bg-white/70 px-4 py-2.5 shadow-sm backdrop-blur md:px-8">
          <span role="note" className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900 ring-1 ring-amber-200"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />Sample data, not connected to a server</span>
          <span className="hidden text-xs text-gray-500 sm:block">Changes last until you reload</span>
        </div>
        <div className="p-4 md:p-8"><Outlet /></div>
      </main>
    </div>
  );
}
