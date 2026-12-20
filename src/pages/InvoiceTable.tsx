import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { paymentBlock, type Invoice } from "../api/platform";
import { Empty, Pill, day, naira } from "../components/ui";
import { usePlatform } from "../store";

/** Payment is by hand for now: record the transfer reference against the invoice. */
export default function InvoiceTable({ invoices, showCompany = false }: { invoices: Invoice[]; showCompany?: boolean }) {
  const { company, invoices: all, pay, now, may } = usePlatform();
  const [open, setOpen] = useState("");
  const [ref, setRef] = useState("");
  if (!invoices.length) return <Empty>No invoices.</Empty>;
  const block = open ? paymentBlock(all, open, ref) : null;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px]">
        <thead className="border-b border-gray-100 bg-gradient-to-b from-white to-slate-50"><tr>{showCompany && <th className="th">Company</th>}<th className="th">Issued</th><th className="th">Due</th><th className="th text-right">Amount</th><th className="th">Payment</th></tr></thead>
        <tbody className="divide-y divide-gray-50">
          {[...invoices].sort((a, b) => b.issuedAt.localeCompare(a.issuedAt)).map((i) => (
            <tr key={i.id}>
              {showCompany && <td className="td"><Link to={`/companies/${i.companyId}`} className="font-medium hover:underline">{company(i.companyId)?.name}</Link></td>}
              <td className="td whitespace-nowrap">{day(i.issuedAt)}</td>
              <td className="td whitespace-nowrap">{day(i.dueAt)}</td>
              <td className="td text-right tabular-nums">{naira(i.amount)}</td>
              <td className="td">
                {i.status === "paid" ? <><Pill tone="bg-emerald-50 text-emerald-700">Paid</Pill><span className="ml-2 text-xs text-gray-500">{i.reference}</span></>
                  : open === i.id ? (
                    <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); if (block) return; pay(i.id, ref); setOpen(""); setRef(""); toast.success("Payment recorded."); }}>
                      <input autoFocus className="input h-9 w-44" placeholder="Transfer reference" aria-label="Transfer reference" value={ref} onChange={(e) => setRef(e.target.value)} />
                      <button type="submit" className="btn-primary" disabled={!!block}>Record</button>
                      <button type="button" className="btn-ghost" onClick={() => setOpen("")}>Cancel</button>
                      {ref && block && <span className="w-full text-xs text-red-700">{block}</span>}
                    </form>
                  ) : (
                    <span className="inline-flex items-center gap-2">
                      <Pill tone={new Date(i.dueAt) < now ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"}>{new Date(i.dueAt) < now ? "Overdue" : "Due"}</Pill>
                      <button type="button" className="text-sm font-medium text-brand hover:underline disabled:text-gray-400 disabled:no-underline" disabled={!may("billing")} title={may("billing") ? undefined : "Finance and Owner roles record payments."} onClick={() => { setOpen(i.id); setRef(""); }}>Record payment</button>
                    </span>
                  )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
