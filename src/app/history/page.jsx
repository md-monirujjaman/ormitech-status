import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { STATES, formatDay, formatUptime, getStatus } from "@/lib/status";
import { interTight } from "@/styles/fonts";

export const revalidate = 60;
export const metadata = { title: "Historical uptime" };

export default async function HistoryPage() {
  const { status, error } = await getStatus();

  return (
    <div className={`${interTight.className} container-x py-10`}>
      <Link href="/" className="inline-flex items-center gap-1.5 text-[13px] text-[#0969da] hover:underline">
        <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
        Current status
      </Link>
      <h1 className="mt-3 text-[26px] font-semibold tracking-tight text-slate-900">Historical uptime</h1>
      <p className="mt-1 max-w-2xl text-[13.5px] text-slate-500">
        Every day in the last 90 days that was not fully operational, for each part of OrmiTech. A day is marked when at least 3 minutes of it were affected. Uptime counts the minutes that were not an outage; scheduled maintenance is left out. Times are UTC.
      </p>

      {error || !status ? (
        <p className="mt-6 rounded-md border border-slate-200 bg-white p-6 text-[14px] text-slate-600">We could not load the history right now. Try again in a minute.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {status.components.map(component => {
            const known = component.days.filter(day => day.state !== "no_data");
            const marked = component.days.filter(day => day.state !== "operational" && day.state !== "no_data").reverse();
            const uptime = formatUptime(component.uptime);
            return (
              <section key={component.id} className="rounded-md border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-[16px] font-semibold text-slate-900">{component.name}</h2>
                  <p className="text-[13px] text-slate-500">{uptime ? `${uptime} % uptime over ${known.length} days with data` : "No data yet"}</p>
                </div>
                {known.length === 0 ? null : marked.length === 0 ? (
                  <p className="mt-3 text-[13.5px] text-slate-600">No affected days in the {known.length} days with data.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-slate-100 text-[13.5px]">
                    {marked.map(day => {
                      const state = STATES[day.state];
                      return (
                        <li key={day.date} className="flex items-center justify-between gap-3 py-2">
                          <span className="text-slate-700">{formatDay(day.date)}</span>
                          <span className="flex items-center gap-4">
                            <span className="text-slate-500">{formatUptime(day.uptime)}% uptime</span>
                            <span className={`flex items-center gap-1.5 font-medium ${state.text}`}>
                              <span aria-hidden className={`h-2 w-2 rounded-full ${state.dot}`} />
                              {state.label}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
