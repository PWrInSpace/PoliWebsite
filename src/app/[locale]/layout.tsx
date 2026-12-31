import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Archivo, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";

import { SiteHeader } from "@/components/layout/site-header";
import { social } from "@/data/home";
import { routing } from "@/i18n/routing";
import { QueryProvider } from "@/lib/query-client";

import "../globals.css";

// Headings: the width axis gives Bold's condensed letters (font-stretch: 62%).
const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const geist = localFont({
  src: "../../assets/fonts/Geist-Variable.woff2",
  variable: "--font-geist",
  weight: "100 900",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-geist-mono",
  display: "swap",
});

/** Every page is built in advance in each language. */
function localeParameters() {
  return routing.locales.map((locale) => ({ locale }));
}
export { localeParameters as generateStaticParams };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("common.meta");
  return {
    title: { default: "PWr in Space", template: "%s · PWr in Space" },
    description: t("description"),
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#04070c",
};

// Runs before the first paint: the home page styles keep their no-JS fallbacks under html:not(.js).
const MARK_JS = 'document.documentElement.classList.add("js");';

const CONTENT_ID = "page";

export default async function LocaleLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  return (
    <html
      lang={locale}
      className={`${archivo.variable} ${geist.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: MARK_JS }} />
      </head>
      <body>
        <NextIntlClientProvider>
          <QueryProvider>
            <SiteHeader social={social} contentId={CONTENT_ID} />
            <div id={CONTENT_ID}>{children}</div>
          </QueryProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
