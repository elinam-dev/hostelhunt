import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/space-grotesk";
import Splash from "@/components/Splash";
import { Logo } from "@/components/Logo";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "HostelHunt — Hostels near Central University, Miotso",
    template: "%s | HostelHunt",
  },
  description:
    "Find and compare hostels near Central University Miotso. Filter by price, room type, gender and walking time, then call or WhatsApp the manager.",
  applicationName: "HostelHunt",
  openGraph: { siteName: "HostelHunt", type: "website", locale: "en_GH" },
};

export const viewport: Viewport = {
  themeColor: "#B00E0E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* Hide the splash before paint on repeat visits in the same session. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("hh-splash")==="1")document.documentElement.dataset.splashSeen="1"}catch(e){}`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <Splash />
        <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
            <Link href="/" aria-label="HostelHunt home">
              <Logo />
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link href="/hostels" className="hidden rounded-full px-4 py-2.5 hover:bg-sand sm:inline-flex">
                Hostels
              </Link>
              <Link
                href="/manage/join"
                className="whitespace-nowrap rounded-full border border-ink px-4 py-2.5 font-medium hover:bg-ink hover:text-paper"
              >
                List<span className="hidden sm:inline"> your</span> hostel
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line bg-sand">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:justify-between">
            <p>HostelHunt — hostels near Central University, Miotso.</p>
            <p>HostelHunt does not take payments. Always visit before you pay.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
