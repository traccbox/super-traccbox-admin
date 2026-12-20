import { useState } from "react";
import { toast } from "sonner";
import { announcementBlock, audienceCompanies, type Announcement, type Audience } from "../api/platform";
import { Card, Empty, PageHead, ReadOnly, when } from "../components/ui";
import { usePlatform } from "../store";

export default function Announcements() {
  const { announcements, announce, companies, plans, may } = usePlatform();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<Audience>("all");
  const [sure, setSure] = useState(false);
  const draft: Announcement = { id: `a${announcements.length + 1}`, title, body, audience, status: "draft" };
  const block = announcementBlock(draft);
  const reach = audienceCompanies(audience, companies).length;
  const ok = may("announce");

  return (
    <>
      <PageHead title="Announcements" about="Tell companies about downtime or new features. They appear in the web dashboard and the mobile app." />
      <ReadOnly allowed={ok} what="Only Owners send announcements." />
      <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
        <Card title="New announcement">
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (!sure) return setSure(true); announce(draft); setTitle(""); setBody(""); setSure(false); toast.success("Announcement sent."); }}>
            <div><label htmlFor="a-title" className="mb-1 block text-xs font-medium text-gray-600">Title</label><input id="a-title" className="input w-full" disabled={!ok} value={title} onChange={(e) => { setTitle(e.target.value); setSure(false); }} /></div>
            <div><label htmlFor="a-body" className="mb-1 block text-xs font-medium text-gray-600">Message</label><textarea id="a-body" rows={4} className="input h-auto w-full py-2" disabled={!ok} value={body} onChange={(e) => { setBody(e.target.value); setSure(false); }} /></div>
            <div><label htmlFor="a-aud" className="mb-1 block text-xs font-medium text-gray-600">Send to</label>
              <select id="a-aud" className="input w-full" disabled={!ok} value={audience} onChange={(e) => { setAudience(e.target.value as Audience); setSure(false); }}>
                <option value="all">Every company</option><option value="trial">Companies on a trial</option><option value="paid">Paying companies</option>
                {plans.map((p) => <option key={p.id} value={`plan:${p.id}`}>{p.name} plan</option>)}
              </select></div>
            <button type="submit" className={sure ? "btn-danger w-full" : "btn-primary w-full"} disabled={!ok || !!block || reach === 0}>{sure ? `Yes, send to ${reach} ${reach === 1 ? "company" : "companies"}` : "Review and send"}</button>
            <p className="text-xs text-gray-500">{reach === 0 ? "No company matches." : `Reaches ${reach} ${reach === 1 ? "company" : "companies"}, not counting suspended ones. It cannot be recalled once sent.`}</p>
          </form>
        </Card>
        <Card title="Sent" flush>
          {announcements.length === 0 ? <Empty>Nothing sent yet.</Empty> : (
            <ul className="divide-y divide-gray-100">
              {announcements.map((a) => (
                <li key={a.id} className="row px-5 py-4"><p className="text-sm font-semibold">{a.title}</p><p className="text-sm text-gray-700">{a.body}</p>
                  <p className="mt-1 text-xs text-gray-500">{a.reach} companies · {a.sentAt && when(a.sentAt)}</p></li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
