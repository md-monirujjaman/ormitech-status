import { apiUrl } from "@/lib/site";

// What the page shows for each state: label, bar and badge colour, and the sentence under a component name.
export const STATES = {
  operational: { label: "Operational", note: "Normal", bar: "#3fb868", text: "text-[#1f8a4c]", dot: "bg-[#3fb868]" },
  degraded: { label: "Degraded", note: "Degraded performance", bar: "#f0b429", text: "text-[#a8730b]", dot: "bg-[#f0b429]" },
  outage: { label: "Outage", note: "Outage", bar: "#e5484d", text: "text-[#c62a2f]", dot: "bg-[#e5484d]" },
  maintenance: { label: "Scheduled maintenance", note: "Scheduled maintenance", bar: "#3b82f6", text: "text-[#1d5fd1]", dot: "bg-[#3b82f6]" },
  no_data: { label: "No data", note: "No data", bar: "#d5d9e0", text: "text-slate-500", dot: "bg-slate-300" }
};

export const BANNERS = {
  operational: { title: "All Systems Operational", className: "bg-[#2f9e5b]" },
  degraded: { title: "Some Systems Degraded", className: "bg-[#d99a0b]" },
  outage: { title: "Service Outage", className: "bg-[#d63b40]" },
  maintenance: { title: "Scheduled Maintenance", className: "bg-[#2f6fdb]" },
  no_data: { title: "No Status Data Yet", className: "bg-slate-500" }
};

// The status comes from the OrmiTech API and nowhere else. If it cannot be read, the page says so; it never shows a made-up state.
export async function getStatus() {
  try {
    const response = await fetch(`${apiUrl}/api/v1/status`, { next: { revalidate: 30 }, signal: AbortSignal.timeout(8000) });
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
