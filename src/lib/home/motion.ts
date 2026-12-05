/*
  Shared helpers for every landing section (the design's js/base.js).
    onFrame(fn)          fn(scrollY, viewportH) on scroll/resize, rAF-throttled, passive; returns unsubscribe
    reduced()            true when prefers-reduced-motion: reduce
    onReducedChange(fn)  returns unsubscribe
    reveal(root)         observe [data-reveal] inside root (once, threshold 0.2); returns cleanup
    countUp(el, to, ms)  returns cancel
  Browser only: call from effects.
*/

type FrameFunction = (scrollY: number, viewportH: number) => void;

const subs: FrameFunction[] = [];
let ticking = false;
let wired = false;

function flush() {
  ticking = false;
  const y = window.scrollY || document.documentElement.scrollTop || 0;
  const h = window.innerHeight;
  for (const function_ of subs) {
    function_(y, h);
  }
}

function request() {
  if (!ticking) {
    ticking = true;
    window.requestAnimationFrame(flush);
  }
}

/** One rAF-throttled scroll/resize loop shared by all parts. */
export function onFrame(function_: FrameFunction): () => void {
  if (!wired) {
    wired = true;
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request, { passive: true });
  }
  subs.push(function_);
  request();
  return () => {
    const index = subs.indexOf(function_);
    if (index !== -1) {
      subs.splice(index, 1);
    }
  };
}

function reducedQuery(): MediaQueryList {
  return window.matchMedia("(prefers-reduced-motion: reduce)");
}

export function reduced(): boolean {
  return reducedQuery().matches;
}

export function onReducedChange(function_: () => void): () => void {
  const mq = reducedQuery();
  mq.addEventListener("change", function_);
  return () => {
    mq.removeEventListener("change", function_);
  };
}

/** Does nothing: the cleanup of an effect that had nothing to set up. */
export function noop(): void {
  // nothing to undo
}

/** Reveals: once. Children of [data-reveal-group] get a stagger index automatically. */
export function reveal(root: ParentNode = document): () => void {
  for (const group of root.querySelectorAll("[data-reveal-group]")) {
    for (const [k, kid] of group
      .querySelectorAll<HTMLElement>("[data-reveal]")
      .entries()) {
      if (!kid.style.getPropertyValue("--i")) {
        kid.style.setProperty("--i", String(k));
      }
    }
  }
  const els = root.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)");
  if (reduced() || !("IntersectionObserver" in window)) {
    for (const element of els) {
      element.classList.add("is-in");
    }
    return noop;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.2, rootMargin: "0px 0px -6% 0px" },
  );
  for (const element of els) {
    io.observe(element);
  }
  return () => {
    io.disconnect();
  };
}

export function countUp(
  element: HTMLElement,
  to: number,
  ms = 600,
): () => void {
  if (reduced()) {
    element.textContent = String(to);
    return noop;
  }
  let start: number | null = null;
  let raf = 0;
  const step = (t: number) => {
    start ??= t;
    const p = Math.min(1, (t - start) / ms);
    const eased = 1 - (1 - p) ** 3;
    element.textContent = String(Math.round(to * eased));
    if (p < 1) {
      raf = window.requestAnimationFrame(step);
    }
  };
  raf = window.requestAnimationFrame(step);
  return () => {
    window.cancelAnimationFrame(raf);
    element.textContent = String(to);
  };
}

/** :focus-visible, true where the selector is not supported. */
export function focusVisible(element: Element): boolean {
  try {
    return element.matches(":focus-visible");
  } catch {
    return true;
  }
}

/** The page's --nav-h in px. */
export function navHeight(): number {
  return (
    Number.parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue("--nav-h"),
    ) || 0
  );
}

/**
 * A scope for one effect: listeners, timers, frames and observers registered through it are all
 * released by dispose(). React runs effects twice in development, so nothing may outlive cleanup.
 */
export function createScope() {
  const ac = new AbortController();
  const timers = new Set<number>();
  const frames = new Set<number>();
  const disposers: (() => void)[] = [];
  return {
    signal: ac.signal,
    get alive() {
      return !ac.signal.aborted;
    },
    on: (
      target: EventTarget,
      type: string,
      listener: (event: Event) => void,
      options: AddEventListenerOptions = {},
    ) => {
      target.addEventListener(type, listener, {
        ...options,
        signal: ac.signal,
      });
    },
    timeout: (callback: () => void, ms: number): number => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        if (!ac.signal.aborted) {
          callback();
        }
      }, ms);
      timers.add(id);
      return id;
    },
    clear: (id: number) => {
      window.clearTimeout(id);
      timers.delete(id);
    },
    frame: (callback: FrameRequestCallback): number => {
      const id = window.requestAnimationFrame((t) => {
        frames.delete(id);
        if (!ac.signal.aborted) {
          callback(t);
        }
      });
      frames.add(id);
      return id;
    },
    add: (dispose: () => void) => {
      disposers.push(dispose);
    },
    dispose: () => {
      ac.abort();
      for (const id of timers) {
        window.clearTimeout(id);
      }
      for (const id of frames) {
        window.cancelAnimationFrame(id);
      }
      timers.clear();
      frames.clear();
      for (const d of disposers.splice(0).toReversed()) {
        d();
      }
    },
  };
}

export type Scope = ReturnType<typeof createScope>;
