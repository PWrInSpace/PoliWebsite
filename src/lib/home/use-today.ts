"use client";

import { useSyncExternalStore } from "react";

import { noop } from "./motion";

export interface Day {
  y: number;
  /** 0-11 */
  m: number;
  d: number;
}

const subscribe = () => noop;

function read(): string {
  const n = new Date();
  return [n.getFullYear(), n.getMonth(), n.getDate()].join("-");
}

const readOnServer = () => "";

/**
 * Today's date on the client, null while prerendering and hydrating. The page is built
 * statically, so anything that depends on the date (recruitment state, the copyright year) is
 * settled in the browser, like the design's scripts did after load.
 */
export function useToday(): Day | null {
  const key = useSyncExternalStore(subscribe, read, readOnServer);
  if (key === "") {
    return null;
  }
  const [y, m, d] = key.split("-").map(Number);
  return { y, m, d };
}
