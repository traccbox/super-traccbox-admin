import { ChevronRight, Search } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { monthlyPrice, type CompanyStatus } from "../api/platform";
import { Avatar, Empty, PageHead, PlanPill, StatusPill, day, naira } from "../components/ui";
import { usePlatform } from "../store";

const CHIPS: Array<[CompanyStatus | "", string, string]> = [
  ["", "All", "from-slate-700 to-slate-900"], ["active", "Active", "from-emerald-500 to-teal-600"], ["trial", "Trial", "from-blue-500 to-indigo-600"],
  ["past_due", "Payment overdue", "from-amber-500 to-orange-600"], ["suspended", "Suspended", "from-red-500 to-rose-600"],
];

export default function Companies() {
  const { companies, plans, plan } = usePlatform();
  const go = useNavigate();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<CompanyStatus | "">("");
  const rows = companies.filter((c) => (!status || c.status === status) && `${c.name} ${c.owner} ${c.industry}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <>
      <PageHead title="Companies" about={`${companies.length} companies registered on TraccBox.`} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-64 flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input className="input w-full pl-10 shadow-card" placeholder="Search by company, owner or industry" aria-label="Search companies" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Status">
          {CHIPS.map(([v, label, tone]) => {
            const n = v ? companies.filter((c) => c.status === v).length : companies.length;
            const on = status === v;
            return (
              <button key={label} type="button" aria-pressed={on} onClick={() => setStatus(v)} className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${on ? `bg-gradient-to-br text-white shadow-lg ${tone}` : "bg-white text-gray-700 shadow-card hover:-translate-y-0.5 hover:shadow-pop"}`}>
                {label}<span className={`rounded-md px-1.5 text-xs tabular-nums ${on ? "bg-white/25" : "bg-gray-100 text-gray-600"}`}>{n}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="card overflow-x-auto">
        {rows.length === 0 ? <Empty>No company matches. Clear the search or pick another status.</Empty> : (
          <table className="w-full min-w-[860px]">
            <thead className="border-b border-gray-100 bg-gradient-to-b from-white to-slate-50"><tr><th className="th">Company</th><th className="th">Plan</th><th className="th">Staff</th><th className="th text-right">A month</th><th className="th">Joined</th><th className="th">Status</th><th className="th w-8" /></tr></thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((c) => {
                const limit = plan(c.planId).staffLimit;
                const share = limit ? Math.min(1, c.staff / limit) : 0;
                return (
                  <tr key={c.id} className="row group cursor-pointer" onClick={() => go(`/companies/${c.id}`)}>
                    <td className="td"><span className="flex items-center gap-3"><Avatar name={c.name} square size={40} /><span><Link to={`/companies/${c.id}`} className="font-semibold hover:text-brand" onClick={(e) => e.stopPropagation()}>{c.name}</Link><span className="block text-xs text-gray-500">{c.industry} · {c.owner}</span></span></span></td>
                    <td className="td"><PlanPill name={plan(c.planId).name} /></td>
                    <td className="td w-40">
                      <span className="text-sm font-medium tabular-nums">{c.staff}{limit ? <span className="font-normal text-gray-400"> / {limit}</span> : <span className="font-normal text-gray-400"> · no limit</span>}</span>
                      {limit > 0 && <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-gray-100"><span className={`block h-full rounded-full ${share > 0.9 ? "bg-gradient-to-r from-amber-400 to-red-500" : "bg-gradient-to-r from-brand to-sky-400"}`} style={{ width: `${share * 100}%` }} /></span>}
                    </td>
                    <td className="td text-right font-medium tabular-nums">{c.status === "trial" ? <span className="text-gray-400">Free</span> : naira(monthlyPrice(c, plans))}</td>
                    <td className="td whitespace-nowrap text-gray-600">{day(c.joinedAt)}</td>
                    <td className="td"><StatusPill status={c.status} /></td>
                    <td className="td"><ChevronRight className="h-4 w-4 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
