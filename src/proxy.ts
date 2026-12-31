import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";

/** Adds the default language to addresses without one: / to /pl, /about to /pl/about. */
export const proxy = createMiddleware(routing);

export const config = {
  // Everything except /api, Next.js internals and files (addresses with a dot, such as /logo.svg).
  matcher: "/((?!api(?:/|$)|_next(?:/|$)|_vercel(?:/|$)|.*[.].*).*)",
};
