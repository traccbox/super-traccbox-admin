import { Card, Empty, PageHead, when } from "../components/ui";
import { usePlatform } from "../store";

export default function Activity() {
  const { log } = usePlatform();
  return (
    <>
      <PageHead title="Activity log" about="Every change made here, newest first. It cannot be edited." />
      <Card flush>
        {log.length === 0 ? <Empty>Nothing has been changed yet. Suspend a company or record a payment and it will appear here.</Empty> : (
          <ol className="relative px-5 py-4">
            <span aria-hidden className="absolute bottom-6 left-[29px] top-6 w-px bg-gradient-to-b from-brand/40 to-gray-200" />
            {log.map((e) => (
              <li key={e.id} className="relative flex gap-4 py-2.5">
                <span aria-hidden className="relative z-10 mt-1.5 h-3 w-3 shrink-0 rounded-full border-2 border-white bg-brand shadow-[0_0_0_3px_rgba(22,88,229,.18)]" />
                <div className="card-lift -mt-1 flex-1 rounded-xl border border-gray-100 bg-white px-4 py-2.5 shadow-sm">
                  <p className="text-sm"><b className="font-semibold">{e.action}</b> · {e.target}</p>
                  <p className="text-xs text-gray-500">{e.detail ? `${e.detail} · ` : ""}{e.by}, {when(e.at)}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </>
  );
}
