import { AlertTriangle, Building2, Users, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { monthlyRevenue } from "../api/platform";
import { Avatar, Card, Empty, PageHead, StatCard, StatusPill, day, naira } from "../components/ui";
import { usePlatform } from "../store";

export default function Overview() {
  const { companies, plans, invoices, now } = usePlatform();
  const overdue = invoices.filter((i) => i.status === "due" && new Date(i.dueAt) < now);
  const attention = companies.filter((c) => c.status === "past_due" || (c.status === "trial" && c.trialEndsAt && new Date(c.trialEndsAt).getTime() - now.getTime() < 4 * 86400000));
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    return { label: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()], n: companies.filter((c) => new Date(c.joinedAt).getMonth() === d.getMonth() && new Date(c.joinedAt).getFullYear() === d.getFullYear()).length };
  });
  const top = Math.max(1, ...months.map((m) => m.n));
  const industries = Object.entries(companies.reduce<Record<string, number>>((a, c) => ({ ...a, [c.industry]: (a[c.industry] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);

  return (
    <>
      <PageHead title="Overview" about="How TraccBox is doing across every company." />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard hero icon={Wallet} tone="" label="Monthly revenue" value={naira(monthlyRevenue(companies, plans))} hint="From paying companies" />
        <StatCard icon={Building2} tone="from-violet-500 to-purple-600" label="Companies" value={String(companies.length)} hint={`${companies.filter((c) => c.status === "trial").length} on trial`} />
        <StatCard icon={Users} tone="from-emerald-500 to-teal-600" label="Staff on the platform" value={companies.reduce((s, c) => s + c.staff, 0).toLocaleString()} hint="Across all companies" />
        <StatCard icon={AlertTriangle} tone="from-amber-500 to-orange-600" label="Overdue" value={naira(overdue.reduce((s, i) => s + i.amount, 0))} hint={`${overdue.length} ${overdue.length === 1 ? "invoice" : "invoices"}`} />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title="New companies, last 12 months">
          <ul className="flex h-44 items-end gap-2">
            {months.map((m, i) => (
              <li key={i} title={`${m.label}: ${m.n}`} className="group flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-xs font-medium tabular-nums text-gray-600">{m.n || ""}</span>
                <span className="w-full max-w-7 rounded-t-lg bg-gradient-to-t from-brand to-sky-400 shadow-[0_6px_14px_-4px_rgba(22,88,229,.5)] transition-all group-hover:brightness-110" style={{ height: `${Math.max(m.n ? 6 : 2, (m.n / top) * 78)}%`, opacity: m.n ? 1 : 0.25 }} />
                <span className="text-[11px] text-gray-400">{m.label}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Companies by industry">
          <ul className="space-y-3">
            {industries.map(([name, count]) => (
              <li key={name} className="grid grid-cols-[minmax(0,11rem)_1fr_1.5rem] items-center gap-3 text-sm">
                <span className="truncate text-gray-600" title={name}>{name}</span>
                <span className="h-2.5 overflow-hidden rounded-full bg-gray-100"><span className="block h-full rounded-full bg-gradient-to-r from-brand to-sky-400" style={{ width: `${(count / industries[0][1]) * 100}%` }} /></span>
                <span className="text-right font-medium tabular-nums">{count}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card title="Needs attention" className="mt-5" flush>
        {attention.length === 0 ? <Empty>Nothing needs you right now.</Empty> : (
          <ul className="divide-y divide-gray-100">
            {attention.map((c) => (
              <li key={c.id}>
                <Link to={`/companies/${c.id}`} className="row flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
                  <span className="flex items-center gap-3"><Avatar name={c.name} square size={34} /><span className="text-sm font-medium">{c.name}<span className="block text-xs font-normal text-gray-500">{c.status === "trial" ? `Trial ends ${day(c.trialEndsAt!)}` : "Has an unpaid invoice"}</span></span></span>
                  <StatusPill status={c.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
