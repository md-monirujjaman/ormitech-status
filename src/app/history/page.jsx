import Link from "next/link";
import { AlertTriangle, ArrowLeft, ChevronLeft, ChevronRight, CircleCheck, Wrench, XCircle } from "lucide-react";
import { INCIDENT_KINDS, STATES, formatDay, formatIncidentTime, formatUptime, getStatus, monthLabel } from "@/lib/status";
import { interTight } from "@/styles/fonts";

export const revalidate = 15;
export const metadata = { title: "Incident and uptime history" };

const KIND_ICONS = { outage: XCircle, degraded: AlertTriangle, maintenance: Wrench };
const MONTHS_PER_PAGE = 3;

function Tabs({ tab }) {
  const base = "rounded-t-md border border-b-0 px-5 py-2.5 text-[14px] font-medium transition-colors";
  return (
    <div role="tablist" aria-label="History" className="flex gap-1 border-b border-slate-200">
      <Link role="tab" aria-selected={tab === "incidents"} href="/history" className={`${base} ${tab === "incidents" ? "-mb-px border-slate-200 bg-white text-slate-900" : "border-transparent text-slate-500 hover:text-slate-800"}`}>
        Incidents
      </Link>
      <Link role="tab" aria-selected={tab === "uptime"} href="/history?tab=uptime" className={`${base} ${tab === "uptime" ? "-mb-px border-slate-200 bg-white text-slate-900" : "border-transparent text-slate-500 hover:text-slate-800"}`}>
        Uptime
      </Link>
    </div>
  );
}

function Incidents({ status }) {
  const hasData = status.components.some(component => component.days.some(day => day.state !== "no_data"));
  const months = [];
  for (const incident of status.incidents ?? []) {
    const label = monthLabel(incident.startedAt.slice(0, 10));
    const last = months[months.length - 1];
    if (last?.label === label) last.items.push(incident);
    else months.push({ label, items: [incident] });
  }

  if (months.length === 0) {
    return (
      <div className="flex items-center gap-3 py-10 text-[14.5px] text-slate-600">
        <CircleCheck aria-hidden className="h-5 w-5 text-emerald-500" />
        {hasData ? "No incidents in the last 90 days." : "Nothing has been recorded yet. Incidents appear here as soon as one is detected."}
      </div>
    );
  }

  return (
    <div className="space-y-10 py-2">
      {months.map(month => (
        <section key={month.label} aria-label={month.label}>
          <h2 className="border-b border-slate-200 pb-2 text-[26px] font-semibold tracking-tight text-slate-900">{month.label}</h2>
          <ol className="relative mt-4 border-l-2 border-slate-200 pl-6">
            {month.items.map(incident => {
              const kind = INCIDENT_KINDS[incident.kind];
              const Icon = KIND_ICONS[incident.kind];
              return (
                <li key={incident.id} className="relative pb-7 last:pb-1">
                  <span aria-hidden className={`absolute -left-[41px] top-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-white ring-2 ${kind.ring}`}>
                    <Icon className={`h-4 w-4 ${kind.text}`} />
                  </span>
                  <h3 className={`text-[18px] font-semibold ${kind.text}`}>{incident.title}</h3>
                  <p className="mt-1 max-w-3xl text-[14px] leading-relaxed text-slate-700">{incident.summary}</p>
                  <p className="mt-1 text-[12.5px] text-slate-500">
                    {formatIncidentTime(incident.startedAt, incident.resolvedAt)}
                    {!incident.resolvedAt && <span className="ml-2 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-[#c70a3a]">Ongoing</span>}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}

// The months the 90-day window touches, newest first, each with its days laid out on a Monday-first week grid.
function buildMonths(days) {
  const byMonth = new Map();
  for (const day of days) {
    const key = day.date.slice(0, 7);
    if (!byMonth.has(key)) byMonth.set(key, []);
    byMonth.get(key).push(day);
  }
  return [...byMonth.entries()].reverse().map(([key, items]) => {
    const first = new Date(`${key}-01T00:00:00Z`);
    const total = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
    const offset = (first.getUTCDay() + 6) % 7;
    const known = items.filter(day => day.uptime !== null);
    const average = known.length ? known.reduce((sum, day) => sum + day.uptime, 0) / known.length : null;
    const byDate = new Map(items.map(day => [day.date, day]));
    const cells = [...Array(offset).fill(null)];
    for (let n = 1; n <= total; n += 1) cells.push(byDate.get(`${key}-${String(n).padStart(2, "0")}`) ?? { date: `${key}-${String(n).padStart(2, "0")}`, state: "no_data", uptime: null, outside: true });
    return { key, label: monthLabel(`${key}-01`), uptime: average === null ? null : Math.round(average * 100) / 100, cells };
  });
}

function Uptime({ status, selected, page }) {
  const component = status.components.find(item => item.id === selected) ?? status.components[0];
  const months = buildMonths(component.days);
  const pages = Math.max(1, Math.ceil(months.length / MONTHS_PER_PAGE));
  const current = Math.min(Math.max(page, 0), pages - 1);
  const shown = months.slice(current * MONTHS_PER_PAGE, (current + 1) * MONTHS_PER_PAGE);
  const range = shown.length ? `${shown[shown.length - 1].label.replace(/ \d+$/, "")} ${shown[shown.length - 1].label.slice(-4)} to ${shown[0].label}` : "";
  const link = (p, id = component.id) => `/history?tab=uptime&c=${id}${p ? `&p=${p}` : ""}`;
  const arrow = "flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 transition-colors";

  return (
    <div className="py-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Component" className="flex flex-wrap gap-2">
          {status.components.map(item => (
            <Link key={item.id} href={link(0, item.id)} aria-current={item.id === component.id ? "page" : undefined} className={`rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${item.id === component.id ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"}`}>
              {item.name}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3 text-[13.5px] text-slate-700">
          {current < pages - 1 ? (
            <Link href={link(current + 1)} aria-label="Earlier months" className={`${arrow} hover:bg-slate-50`}>
              <ChevronLeft aria-hidden className="h-4 w-4" />
            </Link>
          ) : (
            <span aria-hidden className={`${arrow} opacity-40`}>
              <ChevronLeft className="h-4 w-4" />
            </span>
          )}
          <span>{range}</span>
          {current > 0 ? (
            <Link href={link(current - 1)} aria-label="Later months" className={`${arrow} hover:bg-slate-50`}>
              <ChevronRight aria-hidden className="h-4 w-4" />
            </Link>
          ) : (
            <span aria-hidden className={`${arrow} opacity-40`}>
              <ChevronRight className="h-4 w-4" />
            </span>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-3">
        {[...shown].reverse().map(month => (
          <section key={month.key} aria-label={month.label}>
            <div className="flex items-baseline justify-between">
              <h2 className="text-[17px] font-semibold text-slate-900">{month.label}</h2>
              <p className="text-[13px] text-slate-500">{month.uptime === null ? "No data" : `${formatUptime(month.uptime)}%`}</p>
            </div>
            <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[10px] font-medium uppercase tracking-wide text-slate-400" aria-hidden>
              {["M", "T", "W", "T", "F", "S", "S"].map((letter, index) => (
                <span key={index}>{letter}</span>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1">
              {month.cells.map((cell, index) =>
                cell === null ? (
                  <span key={`blank-${index}`} aria-hidden />
                ) : (
                  <span key={cell.date} title={`${formatDay(cell.date)}: ${STATES[cell.state].label}${cell.uptime !== null ? ` · ${formatUptime(cell.uptime)}% uptime` : ""}`} className="aspect-square rounded-[5px]" style={{ backgroundColor: STATES[cell.state].bar, opacity: cell.outside ? 0.55 : 1 }} />
                )
              )}
            </div>
          </section>
        ))}
      </div>

      <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-slate-200 pt-4 text-[12.5px] text-slate-500" aria-label="Legend">
        {Object.entries(STATES).map(([key, state]) => (
          <li key={key} className="flex items-center gap-1.5">
            <span aria-hidden className={`h-2.5 w-2.5 rounded-[3px] ${state.dot}`} />
            {state.label}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[12.5px] text-slate-500">
        A day is marked when at least 3 minutes of it were affected. Uptime counts the minutes that were not an outage; scheduled maintenance is left out. Times are UTC. History is kept for 90 days.
      </p>
    </div>
  );
}

export default async function HistoryPage({ searchParams }) {
  const params = await searchParams;
  const tab = params?.tab === "uptime" ? "uptime" : "incidents";
  const page = Number.parseInt(params?.p ?? "0", 10) || 0;
  const { status, error } = await getStatus();

  return (
    <div className={`${interTight.className} container-x py-8`}>
      <Link href="/" className="inline-flex items-center gap-1.5 text-[13px] text-[#0969da] hover:underline">
        <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
        Current status
      </Link>
      <h1 className="mb-5 mt-3 text-[26px] font-semibold tracking-tight text-slate-900">History</h1>
      <Tabs tab={tab} />
      <div className="rounded-b-md border border-t-0 border-slate-200 bg-white px-5 pb-6 pt-2 sm:px-8">
        {error || !status ? (
          <p className="py-8 text-[14px] text-slate-600">We could not load the history right now. Try again in a minute.</p>
        ) : tab === "uptime" ? (
          <Uptime status={status} selected={params?.c} page={page} />
        ) : (
          <Incidents status={status} />
        )}
      </div>
      <p className="mt-4 text-[13px]">
        <Link href="/" className="font-medium text-[#0969da] hover:underline">
          Current Status &rsaquo;
        </Link>
      </p>
    </div>
  );
}
