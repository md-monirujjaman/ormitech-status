import { interTight } from "@/styles/fonts";
import { appLinks, siteUrl } from "@/lib/site";

// Only what a status page needs: who runs it, where to get help, and the legal pages. Not the website's full footer.
const links = [
  ["OrmiTech", siteUrl],
  ["Contact support", `${siteUrl}/contact`],
  ["Documentation", appLinks.docs],
  ["Privacy", `${siteUrl}/privacy`],
  ["Terms", `${siteUrl}/terms`]
];

export default function StatusFooter() {
  return (
    <footer className={`${interTight.className} mt-16 border-t border-slate-200 bg-white`}>
      <div className="container-x flex flex-col gap-3 py-6 text-[13px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} OrmiTech IT. Status is checked every minute.</p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {links.map(([label, href]) => (
              <li key={label}>
                <a href={href} className="transition-colors hover:text-brandInk focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
