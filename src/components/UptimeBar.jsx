import { STATES, formatDay, formatUptime } from "@/lib/status";

// 90 thin bars, oldest on the left. Each one is a day; hovering shows its date, state and uptime.
export default function UptimeBar({ days, name }) {
  return (
    <div role="img" aria-label={`${name}: status of each of the last ${days.length} days`} className="flex h-9 items-stretch gap-[2px]">
      {days.map((day, index) => {
        const state = STATES[day.state];
        const uptime = formatUptime(day.uptime);
        const edge = index < 12 ? "left-0" : index > days.length - 13 ? "right-0" : "left-1/2 -translate-x-1/2";
        return (
          <span key={day.date} className="group/bar relative flex-1">
            <span className="block h-full w-full rounded-[2px] transition-opacity duration-150 group-hover/bar:opacity-70" style={{ backgroundColor: state.bar }} />
            <span className={`pointer-events-none absolute bottom-full z-20 mb-2 hidden w-max max-w-[220px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-left shadow-[0_12px_30px_-12px_rgba(13,27,61,.35)] group-hover/bar:block ${edge}`}>
              <span className="block text-[12px] font-semibold text-slate-800">{formatDay(day.date)}</span>
              <span className={`mt-0.5 flex items-center gap-1.5 text-[12px] font-medium ${state.text}`}>
                <span aria-hidden className={`h-2 w-2 rounded-full ${state.dot}`} />
                {state.label}
              </span>
              {uptime && <span className="mt-0.5 block text-[11.5px] text-slate-500">{uptime}% uptime</span>}
            </span>
          </span>
        );
      })}
    </div>
  );
}
