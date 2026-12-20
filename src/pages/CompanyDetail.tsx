import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { hasModule, monthlyPrice, planChangeBlock, usageCost } from "../api/platform";
import { MODULES } from "../api/sample";
import { Avatar, Card, Empty, PlanPill, Pill, ReadOnly, StatusPill, Switch, day, naira, when } from "../components/ui";
import { usePlatform } from "../store";
import InvoiceTable from "./InvoiceTable";

export default function CompanyDetail() {
  const { id = "" } = useParams();
  const api = usePlatform();
  const [reason, setReason] = useState("");
  const [suspending, setSuspending] = useState(false);
  const [days, setDays] = useState("7");
  const [note, setNote] = useState("");
  const [planId, setPlanId] = useState("");
  const c = api.company(id);
  if (!c) return <Empty>This company was not found. <Link className="text-brand underline" to="/companies">Back to companies</Link></Empty>;

  const plan = api.plan(c.planId);
  const target = planId ? api.plan(planId) : null;
  const block = target ? planChangeBlock(c, target) : null;
  const invoices = api.invoices.filter((i) => i.companyId === c.id);
  const people = api.users.filter((u) => u.companyId === c.id);
  const unverified = people.filter((u) => !u.emailVerified).length;
  const used = api.usage.find((u) => u.companyId === c.id);
  const ok = api.may("companies");
  const facts = [
    ["Owner", c.owner], ["Email", c.email], ["Phone", c.phone], ["Industry", c.industry],
    ["Staff", plan.staffLimit ? `${c.staff} of ${plan.staffLimit}` : String(c.staff)],
    ["Pays", c.status === "trial" ? `Free until ${day(c.trialEndsAt!)}` : `${naira(monthlyPrice(c, api.plans))} a month`],
    ["Joined", day(c.joinedAt)], ["Last active", day(c.lastActiveAt)],
  ];

  return (
    <>
      <Link to="/companies" className="mb-3 inline-block text-sm font-medium text-brand hover:underline">← All companies</Link>
      <section className="card relative mb-5 overflow-hidden">
        <span aria-hidden className="block h-20 bg-gradient-to-r from-[#0B1736] via-[#12307a] to-[#1658E5]" />
        <div className="flex flex-wrap items-start justify-between gap-4 px-6 pb-5">
          <div className="flex items-start gap-4">
            <span className="-mt-9 rounded-2xl bg-white p-1 shadow-lg"><Avatar name={c.name} square size={64} /></span>
            <div className="pt-3">
              <h1 className="text-2xl font-semibold leading-tight">{c.name}</h1>
              <p className="text-sm text-gray-500">{c.industry} · joined {day(c.joinedAt)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-3"><PlanPill name={plan.name} /><StatusPill status={c.status} /></div>
        </div>
      </section>
      <ReadOnly allowed={ok} what="Only Owners change companies; Finance records payments." />
      {c.status === "suspended" && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">Suspended. Its staff cannot use TraccBox. Reason: {c.suspendedReason}</p>}
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Card title="Details">
            <dl className="grid gap-3 sm:grid-cols-2">
              {facts.map(([k, v]) => <div key={k}><dt className="text-xs text-gray-500">{k}</dt><dd className="break-words text-sm font-medium">{v}</dd></div>)}
            </dl>
          </Card>
          <Card title="People and usage">
            <dl className="grid gap-3 sm:grid-cols-3">
              <div><dt className="text-xs text-gray-500">Logins</dt><dd className="text-sm font-medium">{people.length} shown · <Link className="text-brand hover:underline" to={`/users?company=${c.id}`}>see them</Link></dd></div>
              <div><dt className="text-xs text-gray-500">Email not verified</dt><dd className="text-sm font-medium">{unverified}</dd></div>
              <div><dt className="text-xs text-gray-500">Cost to serve this month</dt><dd className="text-sm font-medium">{used ? `${naira(usageCost(used, api.rates))} · ${used.checkIns.toLocaleString()} check-ins` : "None"}</dd></div>
            </dl>
          </Card>
          <Card title="Features" flush>
            <ul className="divide-y divide-gray-100">
              {MODULES.map((m) => {
                const on = hasModule(c, plan, m.key);
                return (
                  <li key={m.key} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div>
                      <p className="text-sm font-medium">{m.name} {c.overrides[m.key] !== undefined && <Pill tone="bg-violet-50 text-violet-700">{on ? "Added for this company" : "Removed for this company"}</Pill>}</p>
                      <p className="text-xs text-gray-500">{m.about}</p>
                    </div>
                    <Switch on={on} label={m.name} disabled={!ok} onChange={(v) => api.setModule(c.id, m.key, v)} />
                  </li>
                );
              })}
            </ul>
          </Card>
          <Card title="Invoices" flush><InvoiceTable invoices={invoices} /></Card>
          <Card title="Notes for the team">
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); api.addNote(c.id, note); setNote(""); }}>
              <input className="input flex-1" aria-label="Add a note" placeholder="For example: asked to pay by transfer on Friday" disabled={!ok} value={note} onChange={(e) => setNote(e.target.value)} />
              <button type="submit" className="btn-ghost" disabled={!ok || !note.trim()}>Add note</button>
            </form>
            <p className="mt-1 text-xs text-gray-500">Only TraccBox staff see notes.</p>
            <ul className="mt-2 divide-y divide-gray-100">
              {(c.notes ?? []).map((n) => <li key={n.at} className="py-2 text-sm">{n.text}<span className="block text-xs text-gray-500">{n.by} · {when(n.at)}</span></li>)}
            </ul>
          </Card>
        </div>
        <div className="space-y-4">
          <Card title="Plan">
            <select className="input w-full" disabled={!ok} aria-label="New plan" value={planId} onChange={(e) => setPlanId(e.target.value)}>
              <option value="">Keep {plan.name}</option>
              {api.plans.filter((p) => p.id !== c.planId).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            {block && <p className="mt-2 text-xs text-amber-800">{block}</p>}
            {target && !block && <p className="mt-2 text-xs text-gray-500">Features follow the new plan. Ones you added or removed for this company are reset.</p>}
            <button type="button" className="btn-primary mt-3 w-full" disabled={!ok || !target || !!block} onClick={() => { api.changePlan(c.id, planId); setPlanId(""); toast.success("Plan changed."); }}>Change plan</button>
          </Card>
          {c.status === "trial" && (
            <Card title="Trial">
              <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); api.extendTrial(c.id, Number(days)); toast.success("Trial extended."); }}>
                <input className="input w-20" inputMode="numeric" aria-label="Days to add, up to 60" value={days} onChange={(e) => setDays(e.target.value.replace(/\D/g, ""))} />
                <button type="submit" className="btn-ghost flex-1" disabled={!ok || !(Number(days) >= 1 && Number(days) <= 60)}>Add days to trial</button>
              </form>
            </Card>
          )}
          <Card title="Access">
            {c.status === "suspended" ? (
              <button type="button" className="btn-primary w-full" disabled={!ok} onClick={() => { api.reactivate(c.id); toast.success("Company reactivated."); }}>Reactivate company</button>
            ) : !suspending ? (
              <>
                <p className="mb-3 text-xs text-gray-500">Suspending stops everyone at this company from using the web and mobile apps. Their data is kept.</p>
                <button type="button" className="btn-ghost w-full text-red-700" disabled={!ok} onClick={() => setSuspending(true)}>Suspend company</button>
              </>
            ) : (
              <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); if (!reason.trim()) return; api.suspend(c.id, reason); setSuspending(false); setReason(""); toast.success("Company suspended."); }}>
                <label className="block text-xs font-medium" htmlFor="why">Why is {c.name} being suspended?</label>
                <textarea id="why" autoFocus rows={3} className="input h-auto w-full py-2" value={reason} onChange={(e) => setReason(e.target.value)} />
                <div className="flex gap-2">
                  <button type="submit" className="btn-danger flex-1" disabled={!reason.trim()}>Suspend company</button>
                  <button type="button" className="btn-ghost" onClick={() => setSuspending(false)}>Cancel</button>
                </div>
              </form>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
