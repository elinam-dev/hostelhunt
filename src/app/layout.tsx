import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import "@fontsource-variable/space-grotesk";
import Splash from "@/components/Splash";
import { AccountMenu, ListLink, ManageLink } from "@/components/auth/AccountMenu";
import { Logo } from "@/components/Logo";
import { SavedLink } from "@/components/hostel/SaveButton";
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
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-3 min-[380px]:px-4">
            <Link href="/" aria-label="HostelHunt home">
              <Logo />
            </Link>
            <nav className="flex items-center gap-0.5 text-sm sm:gap-1">
              <SavedLink />
              <Suspense fallback={<span className="w-16" />}>
                <AccountMenu />
              </Suspense>
              <Suspense fallback={<ListLink />}>
                <ManageLink />
              </Suspense>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line bg-sand">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:justify-between">
            <div className="space-y-2">
              <p>HostelHunt — hostels near Central University, Miotso.</p>
              <nav aria-label="Guides" className="flex flex-wrap gap-x-4">
                <Link href="/guides/first-years" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink">
                  Guide for first years
                </Link>
                <Link href="/guides/what-to-bring" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink">
                  What to bring
                </Link>
              </nav>
            </div>
            <p>HostelHunt does not take payments. Always visit before you pay.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
