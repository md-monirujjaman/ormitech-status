import { apiUrl } from "@/lib/site";

// Colours are this page's own: one clear hue per state, and the brand red for an outage.
export const STATES = {
  operational: { label: "Operational", note: "Operational", bar: "#10b981", text: "text-emerald-700", dot: "bg-emerald-500", soft: "bg-emerald-50" },
  degraded: { label: "Degraded", note: "Degraded performance", bar: "#f59e0b", text: "text-amber-700", dot: "bg-amber-500", soft: "bg-amber-50" },
  outage: { label: "Outage", note: "Outage", bar: "#f20d45", text: "text-[#c70a3a]", dot: "bg-[#f20d45]", soft: "bg-rose-50" },
  maintenance: { label: "Scheduled maintenance", note: "Scheduled maintenance", bar: "#6366f1", text: "text-indigo-700", dot: "bg-indigo-500", soft: "bg-indigo-50" },
  no_data: { label: "No data", note: "No data yet", bar: "#e2e8f0", text: "text-slate-500", dot: "bg-slate-300", soft: "bg-slate-50" }
};

export const BANNERS = {
  operational: { title: "All Systems Operational", className: "bg-emerald-600" },
  degraded: { title: "Some Systems Degraded", className: "bg-amber-600" },
  outage: { title: "Service Outage", className: "bg-[#e00b40]" },
  maintenance: { title: "Scheduled Maintenance", className: "bg-indigo-600" },
  no_data: { title: "No Status Data Yet", className: "bg-slate-500" }
};

// What an incident looks like in the list: the title colour follows its kind.
export const INCIDENT_KINDS = {
  outage: { text: "text-[#c70a3a]", ring: "ring-rose-200", dot: "bg-[#f20d45]" },
  degraded: { text: "text-amber-700", ring: "ring-amber-200", dot: "bg-amber-500" },
  maintenance: { text: "text-indigo-700", ring: "ring-indigo-200", dot: "bg-indigo-500" }
};

// The status comes from the OrmiTech API and nowhere else. If it cannot be read, the page says so; it never shows a made-up state.
// Cached for 15 seconds on this server, so any number of visitors costs the API one request per 15 seconds.
export async function getStatus() {
  try {
    const response = await fetch(`${apiUrl}/api/v1/status`, { next: { revalidate: 10 }, signal: AbortSignal.timeout(8000) });
    if (!response.ok) return { error: true };
    const body = await response.json();
    return body?.data?.components ? { status: body.data } : { error: true };
  } catch {
    return { error: true };
  }
}

export function formatDay(date) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function formatUptime(value) {
  if (value === null || value === undefined) return null;
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

const time = { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" };

// "Dec 4, 01:00 - 02:30 UTC", "Dec 4, 22:00 - Dec 5, 01:10 UTC", or "Dec 7, 09:40 UTC - ongoing".
export function formatIncidentTime(startedAt, resolvedAt) {
  const start = new Date(startedAt);
  const day = value => value.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const clock = value => value.toLocaleTimeString("en-GB", time);
  if (!resolvedAt) return `${day(start)}, ${clock(start)} UTC - ongoing`;
  const end = new Date(resolvedAt);
  return day(start) === day(end) ? `${day(start)}, ${clock(start)} - ${clock(end)} UTC` : `${day(start)}, ${clock(start)} - ${day(end)}, ${clock(end)} UTC`;
}

export function monthLabel(isoDate) {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}
