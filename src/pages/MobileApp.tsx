import { useState } from "react";
import { toast } from "sonner";
import { configBlock, forcedUpdates } from "../api/platform";
import { FLAGS, INSTALLS } from "../api/sample";
import { Card, PageHead, ReadOnly, Switch } from "../components/ui";
import { usePlatform } from "../store";

export default function MobileApp() {
  const { app, saveApp, may } = usePlatform();
  const [d, setD] = useState(app);
  const ok = may("app");
  const block = configBlock(d);
  const total = INSTALLS.reduce((s, i) => s + i.devices, 0);
  const forced = forcedUpdates(INSTALLS, d.min);
  const dirty = JSON.stringify(d) !== JSON.stringify(app);

  return (
    <>
      <PageHead title="Mobile app" about="Control which versions of the staff app can be used, and which features are on." />
      <ReadOnly allowed={ok} what="Only Owners change the mobile app." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Versions">
          <div className="grid grid-cols-2 gap-3">
            <div><label htmlFor="latest" className="mb-1 block text-xs font-medium text-gray-600">Latest version</label><input id="latest" className="input w-full" disabled={!ok} value={d.latest} onChange={(e) => setD({ ...d, latest: e.target.value })} /></div>
            <div><label htmlFor="min" className="mb-1 block text-xs font-medium text-gray-600">Lowest version allowed</label><input id="min" className="input w-full" disabled={!ok} value={d.min} onChange={(e) => setD({ ...d, min: e.target.value })} /></div>
          </div>
          <p className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">{forced === 0 ? "Everyone is on an allowed version." : `${forced} of ${total} phones are below this and will be asked to update before they can carry on.`}</p>
          <table className="mt-3 w-full text-sm"><tbody className="divide-y divide-gray-50">
            {INSTALLS.map((i) => (
              <tr key={i.version}><td className="py-1.5 tabular-nums">{i.version}</td>
                <td className="w-full px-3"><span className="block h-2 rounded-r bg-brand" style={{ width: `${(i.devices / INSTALLS[0].devices) * 100}%`, opacity: i.version < d.min ? 0.35 : 1 }} /></td>
                <td className="py-1.5 text-right tabular-nums">{i.devices}</td></tr>
            ))}
          </tbody></table>
        </Card>
        <div className="space-y-4">
          <Card title="Maintenance">
            <div className="flex items-center justify-between"><span className="text-sm font-medium">Show a maintenance message and pause the app</span><Switch on={d.maintenance.on} label="Maintenance mode" disabled={!ok} onChange={(on) => setD({ ...d, maintenance: { ...d.maintenance, on } })} /></div>
            <label htmlFor="msg" className="mb-1 mt-3 block text-xs font-medium text-gray-600">Message people see</label>
            <textarea id="msg" rows={2} className="input h-auto w-full py-2" disabled={!ok} value={d.maintenance.message} onChange={(e) => setD({ ...d, maintenance: { ...d.maintenance, message: e.target.value } })} />
          </Card>
          <Card title="Features" >
            <ul className="divide-y divide-gray-100">
              {FLAGS.map((f) => (
                <li key={f.key} className="flex items-center justify-between gap-3 py-2.5">
                  <div><p className="text-sm font-medium">{f.name}</p><p className="text-xs text-gray-500">{f.about}</p></div>
                  <Switch on={!!d.flags[f.key]} label={f.name} disabled={!ok} onChange={(on) => setD({ ...d, flags: { ...d.flags, [f.key]: on } })} />
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button type="button" className="btn-primary" disabled={!ok || !dirty || !!block} onClick={() => { saveApp(d); toast.success("Mobile app settings saved."); }}>Save changes</button>
        {block && <span className="text-sm text-red-700">{block}</span>}
        {d.maintenance.on && !block && <span className="text-sm text-amber-800">Saving will pause the app for everyone.</span>}
      </div>
    </>
  );
}
