"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, Minus, Wrench, XCircle } from "lucide-react";
import ComponentCard from "@/components/ComponentCard";
import { BANNERS } from "@/lib/status";

const ICONS = { operational: Check, degraded: AlertTriangle, outage: XCircle, maintenance: Wrench, no_data: Minus };
const POLL_MS = 15000;
// After this long without a good answer the page stops claiming to be current.
const STALE_MS = 60000;

function expectedBack(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : `${date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" })} (Dhaka time)`;
}

// The live part of the page: it takes the server-rendered status as its start, then asks again every 15 seconds while the tab is visible,
// and straight away when the tab comes back. Hidden tabs do not poll, so an abandoned tab costs nothing.
export default function LiveStatus({ initial, hero }) {
  const [status, setStatus] = useState(initial);
  const [failedSince, setFailedSince] = useState(initial ? null : Date.now());
  // Null until the page is in the browser: the server and the first client render must print the same text.
  const [now, setNow] = useState(null);
  const busy = useRef(false);

  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const response = await fetch("/api/status", { cache: "no-store" });
      if (!response.ok) throw new Error("status unavailable");
      setStatus(await response.json());
      setFailedSince(null);
    } catch {
      setFailedSince(value => value ?? Date.now());
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    const poll = () => {
      if (document.visibilityState === "visible") refresh();
    };
    const timer = setInterval(poll, POLL_MS);
    setNow(Date.now());
    const tick = setInterval(() => setNow(Date.now()), 1000);
    document.addEventListener("visibilitychange", poll);
    return () => {
      clearInterval(timer);
      clearInterval(tick);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [refresh]);

  const stale = failedSince !== null && now !== null && now - failedSince > STALE_MS;
  const unavailable = !status;
  const banner = unavailable ? { title: "Status is temporarily unavailable", className: "bg-slate-600" } : stale ? { title: "Reconnecting… the information below may be out of date", className: "bg-slate-600" } : BANNERS[status.overall];
  const Icon = unavailable || stale ? AlertTriangle : ICONS[status.overall];
  const seconds = status && now !== null ? Math.max(0, Math.round((now - new Date(status.generatedAt).getTime()) / 1000)) : 0;
  const back = expectedBack(status?.maintenance?.expectedBackAt);

  return (
    <>
      <section aria-label="Overall status" className="bg-white">
        {hero}
        <div className="container-x relative -mb-7 -mt-4 sm:-mt-6">
          <p role="status" className={`flex items-center gap-3 rounded-md px-5 py-4 text-[17px] font-semibold text-white shadow-[0_14px_30px_-16px_rgba(13,27,61,.5)] transition-colors duration-500 ${banner.className}`}>
            <Icon aria-hidden className="h-5 w-5 shrink-0" strokeWidth={2.75} />
            {banner.title}
          </p>
        </div>
      </section>

      <div className="container-x pt-16">
        {status?.maintenance && (
          <div className="mb-8 flex items-start gap-3 rounded-md border border-indigo-200 bg-indigo-50 px-4 py-3 text-[14px] text-indigo-900">
            <Wrench aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">Scheduled maintenance</p>
              <p className="mt-0.5">{status.maintenance.message}</p>
              {back && <p className="mt-0.5 text-indigo-800">Expected back: {back}</p>}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <h1 className="text-[26px] font-semibold tracking-tight text-slate-900">Current Status: OrmiTech</h1>
          <p className="text-[12.5px] text-slate-500">
            Uptime over the past {status?.historyDays ?? 90} days.{" "}
            <Link href="/history?tab=uptime" className="text-[#0969da] hover:underline">
              View historical uptime.
            </Link>{" "}
            <Link href="/history" className="text-[#0969da] hover:underline">
              Incident history.
            </Link>
          </p>
        </div>

        {unavailable ? (
          <div className="mt-6 rounded-md border border-slate-200 bg-white p-6 text-[14px] text-slate-600">
            We could not load the status right now. This page never guesses: it will try again by itself, or write to support if you are blocked.
          </div>
        ) : (
          <>
            <ul className="mt-6 grid overflow-hidden rounded-md border border-slate-200 bg-white shadow-[0_1px_2px_rgba(13,27,61,.04)] md:grid-cols-2">
              {status.components.map(component => (
                <ComponentCard key={component.id} component={component} />
              ))}
            </ul>
            <p className="mt-2 flex items-center gap-1.5 text-[12px] text-slate-400" aria-live="off">
              <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${stale ? "bg-slate-300" : "bg-emerald-500 motion-safe:animate-pulse"}`} />
              {stale ? "Not updating right now" : `Live · updated ${seconds < 5 ? "just now" : `${seconds}s ago`}`}
            </p>
          </>
        )}

        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[12.5px] text-slate-500" aria-label="Legend">
          {[
            ["Operational", "bg-emerald-500"],
            ["Degraded", "bg-amber-500"],
            ["Outage", "bg-[#f20d45]"],
            ["Scheduled maintenance", "bg-indigo-500"],
            ["No data", "bg-slate-300"]
          ].map(([label, dot]) => (
            <li key={label} className="flex items-center gap-1.5">
              <span aria-hidden className={`h-2.5 w-2.5 rounded-[3px] ${dot}`} />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
