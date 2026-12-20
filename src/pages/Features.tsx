import { toast } from "sonner";
import { hasModule } from "../api/platform";
import { MODULES } from "../api/sample";
import { Card, PageHead, ReadOnly } from "../components/ui";
import { usePlatform } from "../store";

export default function Features() {
  const { plans, companies, plan, savePlan, may } = usePlatform();
  return (
    <>
      <PageHead title="Features" about="Choose what each plan includes. To add or remove one for a single company, open that company." />
      <ReadOnly allowed={may("companies")} what="Only Owners change what a plan includes." />
      <Card flush className="overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead className="border-b border-gray-100 bg-gradient-to-b from-white to-slate-50"><tr><th className="th">Feature</th>{plans.map((p) => <th key={p.id} className="th text-center">{p.name}</th>)}<th className="th text-right">Companies using it</th></tr></thead>
          <tbody className="divide-y divide-gray-50">
            {MODULES.map((m) => (
              <tr key={m.key}>
                <td className="td"><span className="font-medium">{m.name}</span><span className="block text-xs text-gray-500">{m.about} {m.where}.</span></td>
                {plans.map((p) => (
                  <td key={p.id} className="td text-center">
                    <input type="checkbox" disabled={!may("companies")} className="h-4 w-4 accent-[#1658E5]" aria-label={`${m.name} in ${p.name}`} checked={p.modules.includes(m.key)} onChange={(e) => { savePlan({ ...p, modules: e.target.checked ? [...p.modules, m.key] : p.modules.filter((k) => k !== m.key) }); toast.success(`${p.name} updated.`); }} />
                  </td>
                ))}
                <td className="td text-right tabular-nums">{companies.filter((c) => hasModule(c, plan(c.planId), m.key)).length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
