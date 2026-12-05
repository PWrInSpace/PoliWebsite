import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { QueryProvider } from "@/lib/query-client";

import "./globals.css";

// Geist, one family, weight axis only (no width axis).
const geist = localFont({
  src: "../assets/fonts/Geist-Variable.woff2",
  variable: "--font-geist",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PWr in Space: student rocketry from Wrocław",
  description:
    "PWr in Space is the student research club of Wrocław University of Science and Technology. We design, build and fly rockets.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs before the first paint: the landing styles keep their no-JS fallbacks under html:not(.js).
const MARK_JS = 'document.documentElement.classList.add("js");';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MARK_JS }} />
      </head>
      <QueryProvider>
        <body>{children}</body>
      </QueryProvider>
    </html>
  );
}
