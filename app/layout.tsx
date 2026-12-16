import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import localFont from "next/font/local";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { DemoBanner } from "@/components/shell/DemoBanner";
import { AppNav } from "@/components/shell/AppNav";
import { Frame } from "@/components/shell/Frame";

// Fonts are bundled in app/fonts (SIL Open Font License), so builds need no network
const bricolage = localFont({
  src: "./fonts/bricolage-grotesque-latin-wght-normal.woff2",
  variable: "--font-bricolage",
  weight: "200 800",
  display: "swap",
});

const geist = localFont({
  src: "./fonts/geist-latin-wght-normal.woff2",
  variable: "--font-geist",
  weight: "100 900",
  display: "swap",
});

const SITE = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

const DESCRIPTION =
  "A food diary for India. Rate every spot and every dish as Skip, Okay-ish, Get It or Must Try, and see exactly what regulars order. Prototype with fictional data by Team Outlier.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Palate: is it worth it, and what should I order?", template: "%s · Palate" },
  description: DESCRIPTION,
  applicationName: "Palate",
  openGraph: {
    type: "website",
    siteName: "Palate",
    title: "Palate: is it worth it, and what should I order?",
    description: DESCRIPTION,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Palate: is it worth it, and what should I order?",
    description: DESCRIPTION,
  },
  robots: { index: false, follow: false }, // demo build with fictional data
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0d0e13" },
    { media: "(prefers-color-scheme: light)", color: "#f5f0e6" },
  ],
};

// Runs before paint so the saved theme applies without a flash. Dark is the default.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('palate:theme');document.documentElement.dataset.theme=t==='light'?'light':'dark'}catch(e){document.documentElement.dataset.theme='dark'}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${bricolage.variable} ${geist.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <StoreProvider>
          <DemoBanner />
          <Suspense>
            <AppNav />
          </Suspense>
          <Frame>{children}</Frame>
        </StoreProvider>
      </body>
    </html>
  );
}
