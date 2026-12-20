import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { inviteBlock, type UserStatus } from "../api/platform";
import { Avatar, Empty, PageHead, Pill, ReadOnly, day } from "../components/ui";
import { usePlatform } from "../store";

const STATUS: Record<UserStatus, [string, string]> = {
  active: ["Active", "bg-emerald-50 text-emerald-700"],
  invited: ["Invited", "bg-blue-50 text-blue-700"],
  deactivated: ["Deactivated", "bg-gray-100 text-gray-600"],
};

export default function Users() {
  const api = usePlatform();
  const [params, setParams] = useSearchParams();
  const company = params.get("company") ?? "";
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<UserStatus | "">("");
  const [confirm, setConfirm] = useState("");
  const rows = api.users.filter((u) => (!company || u.companyId === company) && (!status || u.status === status) && `${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(q.trim().toLowerCase()));
  const ok = api.may("users");

  return (
    <>
      <PageHead title="People" about="Everyone with a TraccBox login, across all companies. Find someone to help them get in." />
      <ReadOnly allowed={ok} what="Support and Owner roles manage people." />
      <div className="mb-3 flex flex-wrap gap-2">
        <input className="input min-w-64 flex-1 shadow-card" placeholder="Search by name, email or phone" aria-label="Search people" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" aria-label="Company" value={company} onChange={(e) => setParams(e.target.value ? { company: e.target.value } : {})}>
          <option value="">Every company</option>
          {api.companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as UserStatus | "")}>
          <option value="">Every status</option>
          {(Object.keys(STATUS) as UserStatus[]).map((s) => <option key={s} value={s}>{STATUS[s][0]}</option>)}
        </select>
      </div>
      <div className="card overflow-x-auto">
        {rows.length === 0 ? <Empty>No one matches. Clear the search or pick another company.</Empty> : (
          <table className="w-full min-w-[860px]">
            <thead className="border-b border-gray-100 bg-gradient-to-b from-white to-slate-50"><tr><th className="th">Person</th><th className="th">Company</th><th className="th">Role</th><th className="th">Status</th><th className="th">Last sign-in</th><th className="th">Help</th></tr></thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map((u) => {
                const block = u.status !== "deactivated" ? api.userBlock(u.id) : null;
                const invite = inviteBlock(u, api.now);
                return (
                  <tr key={u.id} className="row">
                    <td className="td"><span className="flex items-center gap-3"><Avatar name={u.name} size={36} /><span><span className="font-medium">{u.name}</span><span className="block text-xs text-gray-500">{u.email}</span></span></span></td>
                    <td className="td"><Link className="hover:underline" to={`/companies/${u.companyId}`}>{api.company(u.companyId)?.name}</Link></td>
                    <td className="td">{u.role}</td>
                    <td className="td whitespace-nowrap"><Pill tone={STATUS[u.status][1]}>{STATUS[u.status][0]}</Pill>{!u.emailVerified && <span className="ml-1.5 text-xs text-amber-800">Email not verified</span>}</td>
                    <td className="td whitespace-nowrap text-gray-600">{u.lastLoginAt ? day(u.lastLoginAt) : "Never"}</td>
                    <td className="td">
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-brand">
                        {u.status === "invited" && <button type="button" disabled={!ok || !!invite} title={invite ?? undefined} className="hover:underline disabled:text-gray-400 disabled:no-underline" onClick={() => { api.resendInvite(u.id); toast.success("Invitation sent again."); }}>Resend invitation</button>}
                        {!u.emailVerified && <button type="button" disabled={!ok} className="hover:underline disabled:text-gray-400 disabled:no-underline" onClick={() => { api.verifyUser(u.id); toast.success("Email marked as verified."); }}>Mark email verified</button>}
                        {u.status === "deactivated" ? (
                          <button type="button" disabled={!ok} className="hover:underline disabled:text-gray-400 disabled:no-underline" onClick={() => { api.reactivateUser(u.id); toast.success("Reactivated."); }}>Reactivate</button>
                        ) : confirm === u.id ? (
                          <span className="inline-flex items-center gap-2 text-red-700">Lock them out?
                            <button type="button" className="underline" onClick={() => { api.deactivateUser(u.id); setConfirm(""); toast.success("Deactivated."); }}>Yes, deactivate</button>
                            <button type="button" className="text-gray-600 underline" onClick={() => setConfirm("")}>No</button>
                          </span>
                        ) : (
                          <button type="button" disabled={!ok || !!block} title={block ?? undefined} className="text-red-700 hover:underline disabled:text-gray-400 disabled:no-underline" onClick={() => setConfirm(u.id)}>Deactivate</button>
                        )}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      <p className="mt-2 text-xs text-gray-500">Sample data shows only a few people per company.</p>
    </>
  );
}
