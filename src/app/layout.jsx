import "@/styles/globals.css";
import Navbar from "@/components/Navbar";
import StatusFooter from "@/components/StatusFooter";
import { statusUrl } from "@/lib/site";

export const metadata = {
  metadataBase: new URL(statusUrl),
  title: { default: "OrmiTech Status", template: "%s | OrmiTech Status" },
  description: "Live status and 90-day uptime of OrmiTech: the website, the dashboard, AI replies, scheduled messages and file storage.",
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: "/icons/icon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "/icons/icon1.png", type: "image/png", sizes: "96x96" }
    ],
    apple: [{ url: "/icons/apple-icon.png" }]
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-[#f6f8fa]">
        <Navbar />
        <main className="flex-1 pt-16">{children}</main>
        <StatusFooter />
      </body>
    </html>
  );
}
