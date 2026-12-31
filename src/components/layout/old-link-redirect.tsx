"use client";

import { useEffect } from "react";

import { useRouter } from "@/i18n/navigation";

/** Addresses of the old website (/#/about-us) and their new pages. */
const NEW_PATHS = new Map([
  ["about-us", "/about"],
  ["join-us", "/join"],
  ["sponsors", "/partners"],
  ["team", "/team"],
  ["projects", "/projects"],
  ["contact", "/contact"],
  ["newsletter-assets", "/newsletter-assets"],
]);

/**
 * Sends old links to the new pages. It runs in the browser, because the part of an address after #
 * never reaches the server. The old website had no language in its links, so they lead to Polish.
 */
export function OldLinkRedirect() {
  const router = useRouter();

  useEffect(() => {
    const redirect = () => {
      const match = /^#\/([\w-]+)/.exec(window.location.hash);
      const path = NEW_PATHS.get(match?.[1] ?? "");
      if (path !== undefined) {
        router.replace(path, { locale: "pl" });
      }
    };
    redirect();
    window.addEventListener("hashchange", redirect);
    return () => {
      window.removeEventListener("hashchange", redirect);
    };
  }, [router]);

  return null;
}
