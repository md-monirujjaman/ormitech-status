import Image from "next/image";

// The artwork on white. The overall-state bar (rendered by LiveStatus, because it changes live) sits on its lower edge.
export default function StatusHero() {
  return (
    <div className="mx-auto max-w-[1280px]">
      <Image src="/images/status-hero.webp" alt="OrmiTech robots keeping the systems running" width={1600} height={533} priority sizes="(min-width: 1280px) 1280px, 100vw" className="mx-auto h-auto w-full" />
    </div>
  );
}
