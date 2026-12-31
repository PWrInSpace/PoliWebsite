import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["pl", "en"],
  defaultLocale: "pl",
  // The language is always in the address (/pl/about, /en/about) and only the visitor changes it:
  // the browser's language and earlier visits are ignored.
  localePrefix: "always",
  localeDetection: false,
  localeCookie: false,
});
