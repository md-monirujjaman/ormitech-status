import Link from "next/link";
import { Wrench } from "lucide-react";
import ComponentCard from "@/components/ComponentCard";
import StatusHero from "@/components/StatusHero";
import { getStatus } from "@/lib/status";
import { interTight } from "@/styles/fonts";

export const revalidate = 30;

function expectedBack(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" }) + " (Dhaka time)";
}

export default async function StatusPage() {
  const { status, error } = await getStatus();
  const back = expectedBack(status?.maintenance?.expectedBackAt);

  return (
    <div className={interTight.className}>
      <StatusHero overall={status?.overall} error={error} />

      <div className="container-x pt-16">
        {status?.maintenance && (
          <div className="mb-8 flex items-start gap-3 rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-[14px] text-blue-900">
            <Wrench aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">Scheduled maintenance</p>
              <p className="mt-0.5">{status.maintenance.message}</p>
              {back && <p className="mt-0.5 text-blue-800">Expected back: {back}</p>}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <h1 className="text-[26px] font-semibold tracking-tight text-slate-900">Current Status: OrmiTech</h1>
          {status && (
            <p className="text-[12.5px] text-slate-500">
              Uptime over the past {status.historyDays} days.{" "}
              <Link href="/history" className="text-[#0969da] hover:underline">
                View historical uptime.
              </Link>
            </p>
          )}
        </div>

        {error ? (
          <div className="mt-6 rounded-md border border-slate-200 bg-white p-6 text-[14px] text-slate-600">
            We could not load the status right now. This page never guesses: try again in a minute, or write to support if you are blocked.
          </div>
        ) : (
          <ul className="mt-6 grid overflow-hidden rounded-md border border-slate-200 bg-white shadow-[0_1px_2px_rgba(13,27,61,.04)] md:grid-cols-2">
            {status.components.map(component => (
              <ComponentCard key={component.id} component={component} />
            ))}
          </ul>
        )}

        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[12.5px] text-slate-500" aria-label="Legend">
          {[
            ["Operational", "bg-[#3fb868]"],
            ["Degraded", "bg-[#f0b429]"],
            ["Outage", "bg-[#e5484d]"],
            ["Scheduled maintenance", "bg-[#3b82f6]"],
            ["No data", "bg-slate-300"]
          ].map(([label, dot]) => (
            <li key={label} className="flex items-center gap-1.5">
              <span aria-hidden className={`h-2.5 w-2.5 rounded-[3px] ${dot}`} />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
