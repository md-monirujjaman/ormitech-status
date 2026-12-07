import { Check, AlertTriangle, XCircle, Wrench, Minus } from "lucide-react";
import UptimeBar from "@/components/UptimeBar";
import { STATES, formatUptime } from "@/lib/status";

const ICONS = { operational: Check, degraded: AlertTriangle, outage: XCircle, maintenance: Wrench, no_data: Minus };
const BADGES = { operational: "bg-emerald-500", degraded: "bg-amber-500", outage: "bg-[#f20d45]", maintenance: "bg-indigo-500", no_data: "bg-slate-300" };

export default function ComponentCard({ component }) {
  const state = STATES[component.state];
  const Icon = ICONS[component.state];
  const uptime = formatUptime(component.uptime);
  const live = component.latencyMs !== null && component.latencyMs !== undefined;

  return (
    <li className="border-slate-200 p-5 sm:p-6 [&:not(:last-child)]:border-b md:[&:nth-child(odd)]:border-r md:[&:nth-last-child(-n+2):nth-child(odd)]:border-b-0 md:[&:nth-last-child(-n+1)]:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-slate-900">{component.name}</h3>
          <p className="mt-0.5 text-[12.5px] leading-snug text-slate-500">{component.description}</p>
        </div>
        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white ${BADGES[component.state]}`} title={state.label}>
          <Icon aria-hidden className="h-3.5 w-3.5" strokeWidth={3} />
          <span className="sr-only">{state.label}</span>
        </span>
      </div>

      <div className="mt-4">
        <UptimeBar days={component.days} name={component.name} />
      </div>

      <div className="mt-2 flex items-center gap-3 text-[12px] text-slate-500">
        <span className="shrink-0">90 days ago</span>
        <span aria-hidden className="h-px flex-1 bg-slate-200" />
        <span className="shrink-0 font-medium">{uptime ? `${uptime} % uptime` : "No data yet"}</span>
        <span aria-hidden className="h-px flex-1 bg-slate-200" />
        <span className="shrink-0">Today</span>
      </div>

      <div className="mt-2 flex items-center justify-between gap-3 text-[12.5px]">
        <p className={`font-medium ${state.text}`}>{state.note}</p>
        <p className="flex items-center gap-1.5 tabular-nums text-slate-500" title="How long the latest check took">
          {live && <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${state.dot} motion-safe:animate-pulse`} />}
          {live ? `${component.latencyMs} ms` : "– ms"}
        </p>
      </div>
    </li>
  );
}
