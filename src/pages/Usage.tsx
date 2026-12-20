import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { costlyCompanies, usageCost, type Rates } from "../api/platform";
import { Avatar, Card, PageHead, Pill, ReadOnly, StatCard, naira } from "../components/ui";
import { Gauge, PiggyBank, Wallet } from "lucide-react";
import { usePlatform } from "../store";

const K = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));
const RATE_FIELDS: Array<[keyof Rates, string]> = [["sms", "One SMS (₦)"], ["email", "One email (₦)"], ["mapPer1000", "1,000 map loads (₦)"], ["gpsPer1000", "1,000 GPS points (₦)"]];

export default function Usage() {
  const { usage, rates, saveRates, companies, company, plan, may } = usePlatform();
  const [draft, setDraft] = useState(rates);
  const costly = costlyCompanies(usage, companies, rates);
  const rows = usage.map((u) => ({ u, c: company(u.companyId)!, cost: usageCost(u, rates) })).sort((a, b) => b.cost - a.cost);
  const total = rows.reduce((s, r) => s + r.cost, 0);
  const revenue = rows.reduce((s, r) => s + (r.c.status === "active" || r.c.status === "past_due" ? (r.c.customPrice ?? plan(r.c.planId).price) : 0), 0);

  return (
    <>
      <PageHead title="Usage and cost" about="What each company used this month, and roughly what it costs TraccBox to serve them." />
      <ReadOnly allowed={may("billing")} what="Finance and Owner roles set the cost rates." />
      <div className="mb-5 grid gap-5 sm:grid-cols-3">
        <StatCard icon={Gauge} tone="from-amber-500 to-orange-600" label="Estimated cost this month" value={naira(total)} hint="Maps, GPS, SMS and email" />
        <StatCard icon={Wallet} tone="from-emerald-500 to-teal-600" label="Billed to paying companies" value={naira(revenue)} hint="Monthly plans" />
        <StatCard hero icon={PiggyBank} tone="" label="Left after these costs" value={naira(revenue - total)} hint="Before servers and staff" />
      </div>
      <Card flush className="overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead className="border-b border-gray-100 bg-gradient-to-b from-white to-slate-50"><tr><th className="th">Company</th><th className="th text-right">Check-ins</th><th className="th text-right">Tasks</th><th className="th text-right">GPS points</th><th className="th text-right">SMS</th><th className="th text-right">Emails</th><th className="th text-right">Map loads</th><th className="th text-right">Cost</th></tr></thead>
          <tbody className="divide-y divide-gray-50">
            {rows.map(({ u, c, cost }) => (
              <tr key={c.id} className="row">
                <td className="td"><span className="flex items-center gap-3"><Avatar name={c.name} square size={34} /><span><Link className="font-medium hover:underline" to={`/companies/${c.id}`}>{c.name}</Link>{costly.includes(c.id) && <span className="ml-2"><Pill tone="bg-amber-50 text-amber-800">High cost per person</Pill></span>}<span className="block text-xs text-gray-500">{c.staff} staff · {plan(c.planId).name}</span></span></span></td>
                <td className="td text-right tabular-nums">{K(u.checkIns)}</td><td className="td text-right tabular-nums">{K(u.tasks)}</td><td className="td text-right tabular-nums">{K(u.gpsPoints)}</td>
                <td className="td text-right tabular-nums">{K(u.sms)}</td><td className="td text-right tabular-nums">{K(u.emails)}</td><td className="td text-right tabular-nums">{K(u.mapLoads)}</td>
                <td className="td text-right"><span className="font-medium tabular-nums">{naira(cost)}</span><span className="ml-auto mt-1 block h-1.5 w-24 overflow-hidden rounded-full bg-gray-100"><span className="block h-full rounded-full bg-gradient-to-r from-brand to-sky-400" style={{ width: `${total ? (cost / rows[0].cost) * 100 : 0}%` }} /></span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Card title="What each unit costs you" className="mt-4 max-w-3xl">
        <form className="grid gap-3 sm:grid-cols-4" onSubmit={(e) => { e.preventDefault(); saveRates(draft); toast.success("Rates saved."); }}>
          {RATE_FIELDS.map(([k, label]) => (
            <div key={k}><label htmlFor={`r-${k}`} className="mb-1 block text-xs font-medium text-gray-600">{label}</label>
              <input id={`r-${k}`} inputMode="decimal" className="input w-full tabular-nums" disabled={!may("billing")} value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: Number(e.target.value.replace(/[^\d.]/g, "")) || 0 })} /></div>
          ))}
          <button type="submit" className="btn-primary sm:col-span-4 sm:w-fit" disabled={!may("billing") || JSON.stringify(draft) === JSON.stringify(rates)}>Save rates</button>
        </form>
        <p className="mt-2 text-xs text-gray-500">Take the rates from your Google Maps and SMS bills. Servers and storage are not counted.</p>
      </Card>
    </>
  );
}
