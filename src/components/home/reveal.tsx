"use client";

import { useEffect } from "react";

import { reveal } from "@/lib/home/motion";

/**
 * Wires the one-time [data-reveal] entrances for the whole page. Render it after the sections:
 * effects run in tree order, so every section has set up its own watchers (the About count-up
 * listens for the reveal) before the reveals start, as js/base.js did by loading last.
 */
export function RevealOnScroll() {
  useEffect(() => reveal(document), []);
  return null;
}
