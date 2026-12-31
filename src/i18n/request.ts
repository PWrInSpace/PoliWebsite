import type { Locale, Messages } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import { locale as untypedLocale } from "next/root-params";

import { routing } from "./routing";

/** One file per page in src/messages/<locale>/, so page tickets don't edit the same file. */
const NAMESPACES = [
  "common",
  "home",
  "about",
  "news",
  "team",
  "projects",
  "join",
  "partners",
  "contact",
  "newsletter",
] as const satisfies (keyof Messages)[];

async function loadMessages(locale: Locale): Promise<Messages> {
  const entries = await Promise.all(
    NAMESPACES.map(async (namespace) => {
      const file = (await import(
        `../messages/${locale}/${namespace}.json`
      )) as { default: unknown };
      return [namespace, file.default] as const;
    }),
  );
  return Object.fromEntries(entries) as unknown as Messages;
}

// Next.js only creates the type of this function during a build, and lint has to pass before one.
const localeInAddress = untypedLocale as () => Promise<unknown>;

// Reads the language from the address, so pages don't pass it around and are still built in advance.
// eslint-disable-next-line import/no-default-export -- next-intl only reads the default export
export default getRequestConfig(async ({ locale: override }) => {
  const requested = override ?? (await localeInAddress());
  const locale = routing.locales.find((known) => known === requested);
  if (locale === undefined) {
    notFound();
  }
  return {
    locale,
    messages: await loadMessages(locale),
    timeZone: "Europe/Warsaw",
  };
});
