import Image from "next/image";
import { Check, AlertTriangle, XCircle, Wrench, Minus } from "lucide-react";
import { BANNERS } from "@/lib/status";

const ICONS = { operational: Check, degraded: AlertTriangle, outage: XCircle, maintenance: Wrench, no_data: Minus };

// The artwork on white, then the overall state as a bar that sits on its lower edge.
export default function StatusHero({ overall, error }) {
  const banner = error ? { title: "Status is temporarily unavailable", className: "bg-slate-600" } : BANNERS[overall];
  const Icon = error ? AlertTriangle : ICONS[overall];

  return (
    <section aria-label="Overall status" className="bg-white">
      <div className="mx-auto max-w-[1280px]">
        <Image src="/images/status-hero.webp" alt="OrmiTech robots keeping the systems running" width={1600} height={533} priority sizes="(min-width: 1280px) 1280px, 100vw" className="mx-auto h-auto w-full" />
      </div>
      <div className="container-x relative -mb-7 -mt-4 sm:-mt-6">
        <p role="status" className={`flex items-center gap-3 rounded-md px-5 py-4 text-[17px] font-semibold text-white shadow-[0_14px_30px_-16px_rgba(13,27,61,.5)] ${banner.className}`}>
          <Icon aria-hidden className="h-5 w-5 shrink-0" strokeWidth={2.75} />
          {banner.title}
        </p>
      </div>
    </section>
  );
}
