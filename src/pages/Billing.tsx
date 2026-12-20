import { useState } from "react";
import { toast } from "sonner";
import type { Plan, TrialSettings } from "../api/platform";
import { Card, PageHead, ReadOnly, Switch, naira } from "../components/ui";
import { usePlatform } from "../store";
import InvoiceTable from "./InvoiceTable";

const digits = (v: string) => Number(v.replace(/\D/g, ""));

const Num = ({ id, label, value, onChange }: { id: string; label: string; value: number; onChange: (n: number) => void }) => (
  <div>
    <label htmlFor={id} className="mb-1 block text-xs font-medium text-gray-600">{label}</label>
    <input id={id} inputMode="numeric" className="input w-full tabular-nums" value={value} onChange={(e) => onChange(digits(e.target.value))} />
  </div>
);

function PlanCard({ plan }: { plan: Plan }) {
  const { savePlan, companies, may } = usePlatform();
  const [draft, setDraft] = useState(plan);
  const used = companies.filter((c) => c.planId === plan.id);
  const custom = plan.id === "enterprise";
  const dirty = draft.price !== plan.price || draft.staffLimit !== plan.staffLimit;
  const tooSmall = draft.staffLimit > 0 && used.some((c) => c.staff > draft.staffLimit);

  return (
    <form className="card card-lift space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); savePlan(draft); toast.success(`${plan.name} saved.`); }}>
      <div>
        <h3 className="text-lg font-semibold">{plan.name}</h3>
        <p className="text-xs text-gray-500">{used.length} {used.length === 1 ? "company" : "companies"} · {plan.modules.length} features</p>
      </div>
      {custom ? <p className="text-sm text-gray-600">Price and staff are agreed with each company.</p> : (
        <>
          <Num id={`${plan.id}-price`} label="Price a month (₦)" value={draft.price} onChange={(price) => setDraft({ ...draft, price })} />
          <Num id={`${plan.id}-staff`} label="Staff allowed" value={draft.staffLimit} onChange={(staffLimit) => setDraft({ ...draft, staffLimit })} />
          {tooSmall && <p className="text-xs text-red-700">A company on this plan has more staff than that.</p>}
          <button type="submit" className="btn-primary w-full" disabled={!may("companies") || !dirty || !draft.price || !draft.staffLimit || tooSmall}>Save plan</button>
        </>
      )}
    </form>
  );
}

function Trials() {
  const { trial, saveTrial, may } = usePlatform();
  const [d, setD] = useState<TrialSettings>(trial);
  const set = (p: Partial<TrialSettings>) => setD({ ...d, ...p });
  return (
    <Card title="Free trial for new companies" className="max-w-2xl">
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); saveTrial(d); toast.success("Trial settings saved."); }}>
        <div className="flex items-center justify-between"><span className="text-sm font-medium">Offer a free trial</span><Switch on={d.enabled} label="Offer a free trial" onChange={(enabled) => set({ enabled })} /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Num id="t-days" label="Length in days" value={d.days} onChange={(days) => set({ days })} />
          <Num id="t-staff" label="Staff allowed" value={d.maxStaff} onChange={(maxStaff) => set({ maxStaff })} />
          <Num id="t-branch" label="Branches allowed" value={d.maxBranches} onChange={(maxBranches) => set({ maxBranches })} />
          <Num id="t-remind" label="Remind this many days before the end" value={d.reminderDaysBefore} onChange={(reminderDaysBefore) => set({ reminderDaysBefore })} />
        </div>
        <div className="flex items-center justify-between"><span className="text-sm font-medium">Lock the company when the trial ends</span><Switch on={d.disableWhenExpired} label="Lock the company when the trial ends" onChange={(disableWhenExpired) => set({ disableWhenExpired })} /></div>
        <button type="submit" className="btn-primary" disabled={!may("billing") || JSON.stringify(d) === JSON.stringify(trial) || (d.enabled && (!d.days || !d.maxStaff || !d.maxBranches))}>Save trial settings</button>
      </form>
    </Card>
  );
}

const TABS = ["Payments", "Plans", "Free trial"] as const;

export default function Billing() {
  const { plans, invoices, now, may } = usePlatform();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Payments");
  const [all, setAll] = useState(false);
  const due = invoices.filter((i) => i.status === "due");
  return (
    <>
      <PageHead title="Plans & billing" about={`${naira(due.reduce((s, i) => s + i.amount, 0))} waiting to be paid. Payments are recorded by hand.`} />
      <ReadOnly allowed={may("billing")} what="Finance and Owner roles record payments and change trials; only Owners change plans." />
      <div className="mb-4 flex gap-1.5" role="tablist">
        {TABS.map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${tab === t ? "bg-gradient-to-br from-[#12307a] to-night text-white shadow-lg" : "bg-white text-gray-600 shadow-card hover:-translate-y-0.5 hover:shadow-pop"}`}>{t}</button>)}
      </div>
      {tab === "Payments" && (
        <Card flush>
          <label className="flex items-center gap-2 border-b border-gray-100 px-4 py-3 text-sm"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} />Show paid invoices too</label>
          <InvoiceTable invoices={all ? invoices : invoices.filter((i) => i.status === "due" || (i.paidAt && new Date(i.paidAt) >= now))} showCompany />
        </Card>
      )}
      {tab === "Plans" && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{plans.map((p) => <PlanCard key={p.id} plan={p} />)}</div>}
      {tab === "Free trial" && <Trials />}
    </>
  );
}
