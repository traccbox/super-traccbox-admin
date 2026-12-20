import { useState } from "react";
import { toast } from "sonner";
import { can, teamBlock, type Ability, type TeamRole } from "../api/platform";
import { Avatar, Card, PageHead, Pill, ReadOnly, when } from "../components/ui";
import { ROLE_LABEL, usePlatform } from "../store";

const ROLES = Object.keys(ROLE_LABEL) as TeamRole[];
const ABOUT: Record<TeamRole, string> = {
  owner: "Everything, including the team.",
  support: "Helps people sign in and follows up leads.",
  finance: "Records payments and sets cost rates.",
  viewer: "Can look, cannot change.",
};
const WHAT: Array<[Ability, string]> = [["companies", "Suspend, plans, features"], ["billing", "Payments, trials, rates"], ["users", "People"], ["leads", "Leads"], ["announce", "Announcements"], ["app", "Mobile app"], ["team", "Team"]];

export default function Team() {
  const { team, addMember, setMemberRole, removeMember, may } = usePlatform();
  const [f, setF] = useState({ name: "", email: "", role: "support" as TeamRole });
  const ok = may("team");
  const valid = f.name.trim() && /^\S+@\S+\.\S+$/.test(f.email.trim());
  const members = team.filter((m) => m.active);

  return (
    <>
      <PageHead title="Team" about="The TraccBox staff who can sign in here, and what each may do." />
      <ReadOnly allowed={ok} what="Only Owners manage the team." />
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Card flush>
            <ul className="divide-y divide-gray-100">
              {members.map((m) => (
                <li key={m.id} className="row flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div className="flex items-center gap-3"><Avatar name={m.name} size={40} /><div><p className="text-sm font-medium">{m.name}</p><p className="text-xs text-gray-500">{m.email}{m.lastSignInAt ? ` · last signed in ${when(m.lastSignInAt)}` : ""}</p></div></div>
                  <div className="flex items-center gap-2">
                    {m.twoStep ? <Pill tone="bg-emerald-50 text-emerald-700">Two-step on</Pill> : <Pill tone="bg-amber-50 text-amber-800">Two-step not set up</Pill>}
                    <select className="input h-9" aria-label={`Role for ${m.name}`} disabled={!ok} value={m.role} onChange={(e) => { setMemberRole(m.id, e.target.value as TeamRole); toast.success("Role changed."); }}>
                      {ROLES.map((r) => <option key={r} value={r} disabled={!!teamBlock(team, m.id, { role: r }) && r !== m.role}>{ROLE_LABEL[r]}</option>)}
                    </select>
                    <button type="button" className="btn-ghost h-9 text-red-700" disabled={!ok || !!teamBlock(team, m.id, { remove: true })} title={teamBlock(team, m.id, { remove: true }) ?? undefined} onClick={() => { removeMember(m.id); toast.success("Removed."); }}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="What each role can do" flush className="overflow-x-auto">
            <table className="w-full min-w-[560px]">
              <thead className="border-b border-gray-100 bg-gradient-to-b from-white to-slate-50"><tr><th className="th">Role</th>{WHAT.map(([, l]) => <th key={l} className="th text-center">{l}</th>)}</tr></thead>
              <tbody className="divide-y divide-gray-50">
                {ROLES.map((r) => (
                  <tr key={r}><td className="td"><span className="font-medium">{ROLE_LABEL[r]}</span><span className="block text-xs text-gray-500">{ABOUT[r]}</span></td>
                    {WHAT.map(([a, l]) => <td key={l} className="td text-center" aria-label={`${ROLE_LABEL[r]} ${can(r, a) ? "can" : "cannot"}: ${l}`}>{can(r, a) ? "✓" : "–"}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
        <Card title="Add someone">
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (!valid) return; addMember({ ...f, name: f.name.trim() }); setF({ name: "", email: "", role: "support" }); toast.success("Added. They set up two-step on first sign-in."); }}>
            <div><label htmlFor="m-name" className="mb-1 block text-xs font-medium text-gray-600">Name</label><input id="m-name" className="input w-full" disabled={!ok} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div><label htmlFor="m-email" className="mb-1 block text-xs font-medium text-gray-600">Work email</label><input id="m-email" type="email" className="input w-full" disabled={!ok} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
            <div><label htmlFor="m-role" className="mb-1 block text-xs font-medium text-gray-600">Role</label><select id="m-role" className="input w-full" disabled={!ok} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as TeamRole })}>{ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></div>
            <button type="submit" className="btn-primary w-full" disabled={!ok || !valid}>Add to the team</button>
          </form>
        </Card>
      </div>
    </>
  );
}
