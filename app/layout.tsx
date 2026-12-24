import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AreaProvider } from "@/components/AreaProvider";
import { BottomNav } from "@/components/BottomNav";

const SITE_URL = "https://bijli-alert-2d26pk.freebuff.site";
const TITLE = "Bijli Alert — Karachi load-shedding schedule";
const DESCRIPTION =
  "Apne area ka load-shedding schedule dekho, agli cut ka countdown pao, live power map dekho, aur .ics calendar reminder download karo.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Bijli Alert",
  title: {
    default: TITLE,
    template: "%s · Bijli Alert",
  },
  description: DESCRIPTION,
  appleWebApp: {
    capable: true,
    title: "Bijli Alert",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    siteName: "Bijli Alert",
    locale: "en_PK",
    url: "/",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#060d24",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-PK">
      <body className="min-h-dvh bg-navy-950 font-sans text-slate-100 antialiased">
        <AreaProvider>
          <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-28 pt-5">
            {children}
          </div>
          <BottomNav />
        </AreaProvider>
      </body>
    </html>
  );
}
