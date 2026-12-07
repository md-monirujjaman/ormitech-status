import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { appLinks, authLinks, siteUrl } from "@/lib/site";
import { interTight } from "@/styles/fonts";

// A status page needs only a few links, like any status site: the logo, a way back to the website, help, and sign in.
const links = [
  ["Website", siteUrl],
  ["Documentation", appLinks.docs],
  ["Contact", `${siteUrl}/contact`]
];

const linkClass = "rounded-md px-3 py-2 text-[13.5px] font-medium text-slate-600 transition-colors hover:text-brandInk focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30";

export default function Navbar() {
  return (
    <header className={`${interTight.className} fixed inset-x-0 top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl`}>
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <a href={siteUrl} aria-label="OrmiTech home" className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40">
          <Image src="/images/ormitech-logo.webp" alt="OrmiTech IT" width={150} height={75} className="h-10 w-auto object-contain" priority />
        </a>
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          {links.map(([label, href]) => (
            <a key={label} href={href} className={`${linkClass} ${label === "Documentation" ? "hidden sm:inline-block" : ""}`}>
              {label}
            </a>
          ))}
          <a href={authLinks.login} className="ml-1 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13.5px] font-semibold text-slate-700 transition-colors hover:border-brand/40 hover:text-brandInk focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30">
            Log in
            <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
          </a>
        </nav>
      </div>
    </header>
  );
}
