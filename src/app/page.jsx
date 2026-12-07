import LiveStatus from "@/components/LiveStatus";
import StatusHero from "@/components/StatusHero";
import { getStatus } from "@/lib/status";
import { interTight } from "@/styles/fonts";

export const revalidate = 15;

export default async function StatusPage() {
  const { status } = await getStatus();
  return (
    <div className={interTight.className}>
      <LiveStatus initial={status ?? null} hero={<StatusHero />} />
    </div>
  );
}
