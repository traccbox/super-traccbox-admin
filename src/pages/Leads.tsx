import { useState } from "react";
import { toast } from "sonner";
import { LEAD_NEXT, type Lead, type LeadStatus } from "../api/platform";
import { Avatar, Empty, PageHead, Pill, ReadOnly, day } from "../components/ui";
import { usePlatform } from "../store";

const KIND = { waitlist: "Waitlist", contact: "Contact form", demo: "Demo request" } as const;
const KIND_TONE = { waitlist: "bg-violet-50 text-violet-700", contact: "bg-sky-50 text-sky-700", demo: "bg-rose-50 text-rose-700" } as const;
const VERB: Record<LeadStatus, string> = { new: "Reopen", contacted: "Mark contacted", converted: "Mark converted", dismissed: "Dismiss" };
const TABS: Array<[LeadStatus | "", string]> = [["new", "New"], ["contacted", "Contacted"], ["converted", "Converted"], ["dismissed", "Dismissed"], ["", "All"]];

function LeadCard({ l }: { l: Lead }) {
  const api = usePlatform();
  const [note, setNote] = useState("");
  const ok = api.may("leads");
  return (
    <li className="row px-5 py-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-3">
          <Avatar name={l.name} size={38} />
          <div>
          <p className="text-sm font-semibold">{l.name}{l.company && <span className="font-normal text-gray-500"> · {l.company}</span>}</p>
          <p className="text-xs text-gray-500"><a className="text-brand hover:underline" href={`mailto:${l.email}`}>{l.email}</a> · {day(l.receivedAt)}</p>
          </div>
        </div>
        <Pill tone={KIND_TONE[l.kind]}>{KIND[l.kind]}</Pill>
      </div>
      {l.message && <p className="mt-1.5 text-sm text-gray-700">{l.message}</p>}
      {l.note && <p className="mt-1 text-xs text-gray-500">Note: {l.note}</p>}
      {LEAD_NEXT[l.status].length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input className="input h-9 min-w-52 flex-1" placeholder="Note (optional)" aria-label={`Note for ${l.name}`} value={note} onChange={(e) => setNote(e.target.value)} disabled={!ok} />
          {LEAD_NEXT[l.status].map((to) => (
            <button key={to} type="button" disabled={!ok} className={to === "dismissed" ? "btn-ghost text-red-700" : "btn-primary"} onClick={() => { api.moveLead(l.id, to, note); setNote(""); }}>{VERB[to]}</button>
          ))}
        </div>
      )}
    </li>
  );
}

export default function Leads() {
  const { leads, may } = usePlatform();
  const [tab, setTab] = useState<LeadStatus | "">("new");
  const rows = leads.filter((l) => !tab || l.status === tab);
  return (
    <>
      <PageHead title="Leads" about="People who joined the waitlist, wrote to you or asked for a demo on the website." />
      <ReadOnly allowed={may("leads")} what="Support and Owner roles follow up leads." />
      <div className="mb-3 flex flex-wrap gap-1.5" role="tablist">
        {TABS.map(([v, label]) => (
          <button key={label} type="button" role="tab" aria-selected={tab === v} onClick={() => setTab(v)} className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${tab === v ? "bg-gradient-to-br from-[#12307a] to-night text-white shadow-lg" : "bg-white text-gray-600 shadow-card hover:-translate-y-0.5 hover:shadow-pop"}`}>
            {label} {v ? leads.filter((l) => l.status === v).length : leads.length}
          </button>
        ))}
      </div>
      <div className="card">{rows.length === 0 ? <Empty>No leads here.</Empty> : <ul className="divide-y divide-gray-100">{rows.map((l) => <LeadCard key={l.id} l={l} />)}</ul>}</div>
    </>
  );
}
