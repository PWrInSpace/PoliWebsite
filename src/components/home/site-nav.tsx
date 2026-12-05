"use client";

import { clsx } from "clsx";
import { useEffect, useRef } from "react";

import { contact, social } from "@/data/home";
import { createScope, noop, onFrame } from "@/lib/home/motion";

import { ArrowIcon, ButtonLink, LogoMark } from "./primitives";

const SECTIONS = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Projects" },
  { href: "#partners", label: "Partners" },
  { href: "#join", label: "Join" },
  { href: "#contact", label: "Contact" },
];

/* Text controls in the bar and menu draw the focus ring just inside their 44px box; the logo and
   the buttons draw it 2px outside, clear of their ink. */
const RING_IN = "focus-visible:outline-offset-[-2px]";
const RING_OUT = "focus-visible:outline-offset-2";
const TAP = "touch-manipulation [-webkit-tap-highlight-color:transparent]";

/* The PL note: hidden until the script adds is-on (hover after 300ms, focus, click or tap). */
const NOTE = clsx(
  "invisible text-small leading-5 whitespace-nowrap text-snow opacity-0",
  "[transition:opacity_var(--t-hover)_ease,visibility_0s_linear_var(--t-hover)]",
  "[&.is-on]:visible [&.is-on]:opacity-100 [&.is-on]:delay-0 motion-reduce:transition-none",
);

/* Language: EN is the current one. PL is a control that only explains why it does nothing yet.
   PL and EN are 36px boxes with the slash 3px clear of each; PL's touch target is widened to 44px
   by an invisible layer that only reaches over the slash's margin. On the solid bar and in the menu
   PL and the slash are dimmed by colour, so a focused PL keeps a full-strength ring. */
function LangSwitch({
  variant,
  noteId,
}: {
  variant: "bar" | "menu";
  noteId: string;
}) {
  const dim =
    variant === "bar"
      ? "text-snow nav-solid:text-(--nav-dim-ink)"
      : "text-(--nav-dim-ink)";
  return (
    <div
      className={clsx(
        "relative items-center text-[15px] leading-none",
        variant === "bar"
          ? "hidden min-[900px]:inline-flex"
          : "-mr-2 inline-flex",
      )}
      role="group"
      aria-label="Language"
      data-nav-lang={variant}
    >
      <button
        className={clsx(
          "relative inline-flex min-h-11 min-w-9 cursor-default items-center justify-center pr-[4.5px] pl-[3.5px] font-normal select-none",
          "after:absolute after:-inset-x-1 after:inset-y-0 after:content-['']",
          TAP,
          RING_IN,
          dim,
        )}
        type="button"
        aria-disabled="true"
        aria-describedby={noteId}
        data-nav-lang-pl
      >
        <span aria-hidden="true">PL</span>
        <span className="sr-only">PL, Polish</span>
      </button>
      <span className={clsx("mx-[3px] font-normal", dim)} aria-hidden="true">
        /
      </span>
      <span className="text-snow inline-flex min-h-11 min-w-9 items-center justify-center px-1 font-semibold">
        <span aria-hidden="true">EN</span>
        <span className="sr-only">EN, English, current language</span>
      </span>
      {variant === "bar" ? (
        // A small panel 8px under the bar, so it never sits on a control or on the hairline; its
        // ::before bridges the gap, so the pointer can travel onto it.
        <span
          className={clsx(
            NOTE,
            "border-line-dark bg-hull absolute top-[calc(100%+(var(--nav-h)-44px)/2+8px)] left-0 z-1 border px-3 py-2",
            "before:absolute before:inset-x-0 before:bottom-full before:h-[calc((var(--nav-h)-44px)/2+9px)] before:content-['']",
          )}
          id={noteId}
          role="tooltip"
        >
          The Polish version is not available yet
        </span>
      ) : null}
    </div>
  );
}

/* The menu's small links (socials, email): 44px tall, the box 10px past the words each side. */
const MENU_SMALL_LINK = clsx(
  "-mx-2.5 inline-flex min-h-11 items-center px-2.5 text-[15px] leading-none font-medium text-snow",
  "transition-opacity duration-(--t-hover) ease-[ease] active:opacity-60 pointer-fine:hover:opacity-70 motion-reduce:transition-none",
  TAP,
  RING_IN,
);

export function SiteNav() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (root === null) {
      return;
    }
    return wireNav(root);
  }, []);

  return (
    <>
      {/* Sits on the page gutter, centred in the bar; 52px tall, so it covers the logo it lands on. */}
      <a
        className="bg-snow text-ink focus-visible:outline-snow fixed top-[calc((var(--nav-h)-52px)/2)] left-[max(var(--gutter),calc((100%-var(--maxw))/2))] z-[1000] inline-flex min-h-[52px] -translate-y-[200%] items-center px-4 text-base font-medium focus-visible:translate-none"
        href="#main"
        data-skip-link
      >
        Skip to content
      </a>
      {/* A zero-size wrapper: the bar and the menu are fixed. The bar is always dark with white
          content, so it reads over the film, dark and light sections. */}
      <header
        ref={rootRef}
        className={clsx(
          "nav-init text-snow bg-transparent",
          "[--nav-safe-t:env(safe-area-inset-top,0px)] [--nav-sbw:0px]",
          "[--nav-pad-l:max(var(--gutter),env(safe-area-inset-left,0px))] [--nav-pad-r:max(var(--gutter),env(safe-area-inset-right,0px))]",
          // resting links on the solid bar (white at 72% on --void is about 9:1), and the same dims
          // as colours for controls that carry their own focus ring
          "[--nav-dim-ink:color-mix(in_srgb,var(--white)_72%,transparent)] [--nav-dim:0.72] [--nav-faint-ink:color-mix(in_srgb,var(--white)_50%,transparent)]",
          // menu fade: 200ms in, 150ms out (both 0 under reduced motion)
          "[--nav-t-menu-in:calc(var(--t-ui)*2/3)] [--nav-t-menu-out:var(--t-hover)]",
        )}
        data-theme="dark"
        data-nav
      >
        {/* The bar. Its two backdrops are layers 0 (the solid dark bar, faded in after 80px of
            scroll; the scrim over the film otherwise), the content is layer 1, in an isolated
            stacking context: no negative z-index, which Safari can paint above the content while the
            bar slides or the page rubber-bands. */}
        <div
          className={clsx(
            "fixed inset-x-0 top-0 isolate z-[910] h-[calc(var(--nav-h)+var(--nav-safe-t))] pt-(--nav-safe-t) pr-(--nav-sbw)",
            "nav-hidden:-translate-y-full transition-transform duration-(--t-ui) ease-out motion-reduce:transition-none",
            "no-js:absolute no-js:h-auto no-js:min-h-(--nav-h)",
            // solid: 92% void keeps one dark bar over dark and light sections; the blur lets movement through
            "before:border-line-dark before:pointer-events-none before:absolute before:inset-0 before:z-0 before:border-b before:content-['']",
            "before:bg-[color-mix(in_srgb,var(--void)_92%,transparent)] before:backdrop-blur-[16px]",
            "nav-backed:before:opacity-100 before:opacity-0 before:transition-opacity before:duration-(--t-ui) before:ease-[ease]",
            "nav-init:before:nav-init-solid nav-snap:before:transition-none no-js:before:opacity-100 motion-reduce:before:transition-none",
            // transparent: the scrim over the top band of the film
            "after:nav-scrim after:pointer-events-none after:absolute after:inset-x-0 after:top-0 after:z-0 after:content-['']",
            "nav-backed:after:opacity-0 after:opacity-100 after:transition-opacity after:duration-(--t-ui) after:ease-[ease]",
            "nav-init:after:nav-init-clear nav-snap:after:transition-none no-js:after:opacity-0 motion-reduce:after:transition-none",
          )}
          data-nav-bar
        >
          <div
            className={clsx(
              "relative z-1 mx-auto flex h-full w-full max-w-[calc(var(--maxw)+2*var(--gutter))] items-center pr-(--nav-pad-r) pl-(--nav-pad-l)",
              // focus ring: white while the bar is transparent over the film (accent is 1.8:1 on sky)
              "nav-clear:[&_:focus-visible]:outline-snow",
              "no-js:min-h-(--nav-h) max-[899.98px]:no-js:flex-wrap max-[899.98px]:no-js:pt-2.5 max-[899.98px]:no-js:pb-1",
            )}
          >
            {/* The stacked lockup: 50px of ink centred on the bar's mid-line; the link box is the
                ink box (the SVG's last pixel row is empty). */}
            <a
              className={clsx(
                "text-snow inline-flex h-[50px] flex-none items-start",
                "transition-opacity duration-(--t-hover) ease-[ease] active:opacity-70 motion-reduce:transition-none",
                "max-[359.98px]:no-js:h-10",
                TAP,
                RING_OUT,
              )}
              href="#top"
              aria-label="PWr in Space, home"
              data-nav-logo
            >
              <LogoMark
                className="max-[359.98px]:no-js:h-[41px] max-[359.98px]:no-js:w-[113px] h-[51px] w-[141px] max-w-none flex-none"
                width="116"
                height="42"
                viewBox="0 0 116 42"
              />
            </a>

            <nav
              className="max-[899.98px]:no-js:order-3 max-[899.98px]:no-js:block max-[899.98px]:no-js:w-full hidden min-[900px]:ml-[clamp(12px,2.4vw,44px)] min-[900px]:block"
              aria-label="Main"
            >
              <ul className="max-[899.98px]:no-js:justify-between min-[480px]:max-[899.98px]:no-js:justify-start min-[480px]:max-[899.98px]:no-js:gap-7 flex items-center">
                {SECTIONS.map((s) => (
                  <li key={s.href}>
                    <a
                      className={clsx(
                        "group/link text-snow inline-flex min-h-11 items-center px-3 text-[15px] leading-none font-medium tracking-[-0.005em] whitespace-nowrap",
                        "max-[899.98px]:no-js:px-0 min-[900px]:max-[1099.98px]:px-[9px] min-[1200px]:px-4",
                        RING_IN,
                      )}
                      href={s.href}
                      data-nav-section
                    >
                      {/* One line under the label: hover grows 1px white from the left; the current
                          section has 2px of accent. On the solid bar resting labels are dimmed. */}
                      <span
                        className={clsx(
                          "relative py-[7px] transition-opacity duration-(--t-hover) ease-[ease]",
                          "nav-solid:opacity-(--nav-dim) nav-solid:group-[[aria-current]]/link:opacity-100 nav-solid:group-active/link:opacity-100 pointer-fine:nav-solid:group-hover/link:opacity-100",
                          "after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-current after:content-['']",
                          "after:transition-transform after:duration-(--t-ui) after:ease-out pointer-fine:group-hover/link:after:scale-x-100",
                          "group-[[aria-current]]/link:after:bg-accent group-[[aria-current]]/link:after:h-0.5 group-[[aria-current]]/link:after:scale-x-100",
                          "nav-snap:transition-none nav-snap:after:transition-none motion-reduce:transition-none motion-reduce:after:transition-none",
                        )}
                      >
                        {s.label}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="ml-auto flex items-center min-[900px]:gap-3 min-[1200px]:gap-5">
              <LangSwitch variant="bar" noteId="nav-lang-note" />
              {/* Narrow desktop: a tighter button, so the space before PL / EN stays at least twice
                  the space between links. */}
              <ButtonLink
                className={clsx(
                  "hidden min-[900px]:inline-flex min-[900px]:max-[1099.98px]:px-3.5",
                  "max-[899.98px]:no-js:inline-flex max-[359.98px]:no-js:gap-2 max-[359.98px]:no-js:px-3",
                  RING_OUT,
                )}
                variant="secondary"
                href="#partner"
              >
                Become a partner
              </ButtonLink>
              {/* Menu button, below 900px. */}
              <button
                className={clsx(
                  "group/toggle text-snow -mr-3 inline-flex min-h-11 items-center justify-center px-3 text-[15px] leading-none font-medium tracking-[-0.005em] select-none",
                  "no-js:hidden min-[900px]:hidden",
                  TAP,
                  RING_IN,
                )}
                type="button"
                aria-expanded="false"
                aria-controls="nav-menu"
                data-nav-toggle
              >
                <span
                  className="transition-opacity duration-(--t-hover) ease-[ease] group-active/toggle:opacity-60 motion-reduce:transition-none"
                  data-nav-toggle-label
                >
                  Menu
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Full-screen menu, below 900px: a plain fade, 200ms in, 150ms out; nothing inside moves. */}
        <div
          className={clsx(
            "bg-void text-snow invisible fixed inset-x-0 top-0 z-[900] flex h-[100vh] flex-col pt-[calc(var(--nav-h)+var(--nav-safe-t))] pr-(--nav-sbw) opacity-0 supports-[height:100dvh]:h-dvh",
            "[transition:opacity_var(--nav-t-menu-out)_ease,visibility_0s_linear_var(--nav-t-menu-out)]",
            "nav-open:visible nav-open:opacity-100 nav-open:[transition:opacity_var(--nav-t-menu-in)_var(--ease-out),visibility_0s]",
            "motion-reduce:nav-open:transition-none no-js:hidden motion-reduce:transition-none min-[900px]:hidden",
          )}
          id="nav-menu"
          data-nav-menu
        >
          <div
            className={clsx(
              "flex min-h-0 flex-[1_1_auto] flex-col overflow-x-hidden overflow-y-auto overscroll-contain *:flex-none",
              "pt-6 pr-(--nav-pad-r) pb-[max(12px,env(safe-area-inset-bottom,0px))] pl-(--nav-pad-l)",
              "menu-short:pt-3 menu-wide:grid menu-wide:grid-cols-2 menu-wide:items-start menu-wide:gap-x-gap",
              "menu-landscape:pt-2 menu-landscape-small:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
            )}
            data-nav-menu-scroll
          >
            <nav aria-label="Menu">
              <ul className="group/menu" data-nav-menu-list>
                {SECTIONS.map((s) => (
                  <li key={s.href}>
                    {/* Big links: the box reaches 10px past the word each side (pulled back, so the
                        words stay on the gutter); the top padding is 0.0227em larger than the
                        bottom, so the ring is centred on the capitals. With a current section the
                        others are dimmed by colour, so a focused link keeps a full ring. */}
                    <a
                      className={clsx(
                        "text-snow -mx-2.5 block w-fit max-w-[calc(100%+20px)] text-[length:var(--fs-display)] leading-none font-semibold tracking-[-0.04em]",
                        "pt-[calc(var(--nav-pad-y)+0.0227em)] pr-[calc(10px+0.04em)] pb-[calc(var(--nav-pad-y)-0.0227em)] pl-2.5 [--nav-pad-y:6px]",
                        "transition-[color,opacity] duration-(--t-hover) ease-[ease] motion-reduce:transition-none",
                        "group-[.has-current]/menu:[&[aria-current]]:text-snow pointer-fine:hover:text-snow group-[.has-current]/menu:text-(--nav-faint-ink) active:opacity-60",
                        "menu-short:text-[36px] menu-short:[--nav-pad-y:5px] menu-landscape:text-[32px] menu-landscape:[--nav-pad-y:6px]",
                        TAP,
                        RING_IN,
                      )}
                      href={s.href}
                      data-nav-section
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="menu-short:pt-4 menu-wide:mt-0 menu-wide:self-end menu-wide:pt-0 menu-landscape:self-start menu-landscape:pt-[calc(10px+32px*0.0227)] mt-auto flex flex-col items-start pt-8">
              <ButtonLink
                className={RING_OUT}
                variant="secondary"
                href="#partner"
              >
                Become a partner
              </ButtonLink>
              {social.length > 0 ? (
                // Five names do not fit one row on a phone: an even three-column grid.
                <ul
                  className={clsx(
                    "border-line-dark mt-5 flex flex-wrap gap-x-6 self-stretch border-t pt-2",
                    "max-[479.98px]:grid max-[479.98px]:grid-cols-[repeat(3,max-content)] max-[479.98px]:gap-x-7",
                    "menu-short:mt-3 menu-short:pt-1 menu-wide:grid menu-wide:grid-cols-[repeat(3,max-content)] menu-wide:gap-x-8",
                    "menu-landscape:mt-3 menu-landscape:pt-1 menu-landscape-small:gap-x-5",
                  )}
                  aria-label="Social media"
                >
                  {social.map((s) => (
                    <li key={s.url}>
                      <a
                        className={MENU_SMALL_LINK}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {s.name}
                        {/* External cue: the shared up-and-out arrow, muted, as on the footer. */}
                        <span
                          className="text-mute-on-dark ml-1.5 inline-flex"
                          aria-hidden="true"
                        >
                          <ArrowIcon direction="out" hidden={false} />
                        </span>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
              {/* Email left, PL / EN right; the PL note has its own line underneath. */}
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 self-stretch">
                <a
                  className={clsx(MENU_SMALL_LINK, "justify-self-start")}
                  href={`mailto:${contact.email}`}
                >
                  {/* A real text underline, so the label shares its baseline with PL / EN. */}
                  <span className="underline decoration-1 underline-offset-4">
                    {contact.email}
                  </span>
                </a>
                <LangSwitch variant="menu" noteId="nav-menu-lang-note" />
                <p
                  className={clsx(NOTE, "col-span-full justify-self-end")}
                  id="nav-menu-lang-note"
                >
                  The Polish version is not available yet
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}

/*
  Navigation behaviour (the design's js/nav.js).
  - is-solid after 80px of scroll; faded while scrolling, taken at once on the first frame and on
    jumps (nav-snap); nav-init comes off on the first frame
  - is-hidden only while the visitor scrolls down; the bar is always there after a load, a reload,
    an anchor jump (any in-page link, hash change, back/forward) or any other programmatic jump
  - current-section marker on the links (aria-current="location"), measured on the section that
    holds each link's target (Join -> the Work section)
  - PL note on mouse hover opens after 300ms; focus, click and tap open it at once
  - mobile menu: scroll lock, focus trap, Esc, closes on link choice and on resize to desktop
*/
const byId = (id: string) =>
  document.querySelector<HTMLElement>(`#${CSS.escape(id)}`);

function hashTarget(hash: string) {
  let id = hash.slice(1);
  if (id === "") {
    return null;
  }
  try {
    id = decodeURIComponent(id);
  } catch {
    /* keep it as written */
  }
  return byId(id);
}

function wireNav(root: HTMLElement): () => void {
  const scope = createScope();
  const { on } = scope;
  const html = document.documentElement;
  const body = document.body;
  const bar = root.querySelector<HTMLElement>("[data-nav-bar]");
  const toggle = root.querySelector<HTMLButtonElement>("[data-nav-toggle]");
  const toggleLabel = root.querySelector<HTMLElement>(
    "[data-nav-toggle-label]",
  );
  const menu = root.querySelector<HTMLElement>("[data-nav-menu]");
  const menuScroll = root.querySelector<HTMLElement>("[data-nav-menu-scroll]");
  const menuList = root.querySelector<HTMLElement>("[data-nav-menu-list]");
  if (bar === null) {
    return noop;
  }
  const desktop = window.matchMedia("(min-width: 900px)");
  const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");

  const SOLID_AFTER = 80; // px of scroll before the bar turns solid
  const KEEP_UNTIL = 160; // the bar never hides above this scroll position
  const HIDE_AFTER = 24; // px travelled down before hiding
  const SHOW_AFTER = 12; // px travelled up before showing
  const SETTLE_MS = 250; // a jump is over once the page has stood still this long
  const TARGET_MS = 3000; // ... and, for an anchor jump, has reached its target (or this much time passed)
  const INPUT_MS = 1000; // a big one-frame move this soon after scroll input is the visitor's own

  let isOpen = false;
  let isHidden = false;
  let isSolid = false;
  let hovering = false;

  /* ---------- Language: PL is not available yet ---------- */
  interface Note {
    group: HTMLElement;
    pl: HTMLElement;
    note: HTMLElement;
    on: boolean;
    timer: number;
  }
  const notes: Note[] = [];
  for (const group of root.querySelectorAll<HTMLElement>("[data-nav-lang]")) {
    const pl = group.querySelector<HTMLElement>("[data-nav-lang-pl]");
    const id = pl?.getAttribute("aria-describedby");
    const note = id === null || id === undefined ? null : byId(id);
    if (pl !== null && note !== null) {
      notes.push({ group, pl, note, on: false, timer: 0 });
    }
  }
  const HOVER_MS = 300; // hover intent: a pointer passing over PL on its way elsewhere opens nothing

  function setNote(item: Note, value: boolean) {
    scope.clear(item.timer);
    if (item.on === value) {
      return;
    }
    item.on = value;
    item.note.classList.toggle("is-on", value);
  }
  function noteOpen() {
    return notes.some((n) => n.on);
  }
  function hideNotes() {
    for (const n of notes) {
      setNote(n, false);
    }
  }
  for (const item of notes) {
    // Mouse: opens after resting on PL for HOVER_MS, then stays while the pointer is on PL or on the
    // note itself (EN and the slash do not count).
    const inside = (element: EventTarget | null) =>
      element instanceof Node &&
      (item.pl.contains(element) || item.note.contains(element));
    const enter = (event: Event) => {
      if ((event as PointerEvent).pointerType !== "mouse") {
        return;
      }
      scope.clear(item.timer);
      if (item.on || event.currentTarget !== item.pl) {
        return;
      }
      item.timer = scope.timeout(() => {
        setNote(item, true);
      }, HOVER_MS);
    };
    const leave = (event: Event) => {
      const pe = event as PointerEvent;
      if (pe.pointerType !== "mouse") {
        return;
      }
      scope.clear(item.timer);
      if (inside(pe.relatedTarget) || item.pl.matches(":focus-visible")) {
        return;
      }
      setNote(item, false);
    };
    on(item.pl, "pointerenter", enter);
    on(item.pl, "pointerleave", leave);
    on(item.note, "pointerenter", enter);
    on(item.note, "pointerleave", leave);
    // Keyboard: shown on focus. Touch, Enter and Space: shown on activation.
    on(item.pl, "focus", () => {
      if (item.pl.matches(":focus-visible")) {
        setNote(item, true);
      }
    });
    on(item.pl, "blur", () => {
      setNote(item, false);
    });
    on(item.pl, "click", () => {
      setNote(item, true);
    });
  }
  on(document, "pointerdown", (event) => {
    for (const n of notes) {
      if (!(event.target instanceof Node) || !n.group.contains(event.target)) {
        setNote(n, false);
      }
    }
  });

  /* ---------- Bar: solid, hide and show ---------- */
  let pinned = true; // true: the bar stays shown (fresh load or a jump still in progress)
  let pinTimer = 0;
  let lastInput = -1e9; // time of the last scroll input (wheel, touch, scroll key, scrollbar)
  let lastY = -1;
  let lastW = 0;
  let started = false; // the first scroll frame has run
  let anchorY = 0;
  let direction = 0;
  let pinSeenY = 0;
  let pinTarget: Element | null = null;
  let pinSince = 0;

  function scrollPos() {
    return Math.min(
      Math.max(window.scrollY, 0),
      Math.max(0, html.scrollHeight - window.innerHeight),
    );
  }
  function release() {
    scope.clear(pinTimer);
    html.style.scrollBehavior = "";
    if (!pinned) {
      return;
    }
    pinned = false;
    // Measure from where the page really is now, not from the last frame: frames can lag behind
    // the end of a smooth scroll, and that last stretch must not count as a scroll down.
    lastY = anchorY = scrollPos();
    direction = 0;
  }
  // True once an anchor target sits under the bar, or the page cannot scroll any closer to it.
  function targetReached(element: Element | null) {
    if (element === null || element.getClientRects().length === 0) {
      return true;
    }
    const top = element.getBoundingClientRect().top;
    const pad = Number.parseFloat(getComputedStyle(html).scrollPaddingTop) || 0;
    const y = window.scrollY;
    const maxY = html.scrollHeight - window.innerHeight;
    return (
      Math.abs(top - pad) < 2 ||
      (top > pad && y >= maxY - 1) ||
      (top < pad && y <= 0)
    );
  }
  function settle() {
    // Released only once the page has stood still for a whole SETTLE_MS and an anchor jump has
    // arrived. Checked against the live position, not against frames, so the bar stays even when
    // a smooth scroll starts late or animation frames are slow or throttled.
    const y = window.scrollY;
    const waiting =
      pinTarget !== null &&
      !targetReached(pinTarget) &&
      performance.now() - pinSince < TARGET_MS;
    if (y !== pinSeenY || waiting) {
      pinSeenY = y;
      pinTimer = scope.timeout(settle, SETTLE_MS);
    } else {
      release();
    }
  }
  function pin(target?: Element | null) {
    pinned = true;
    pinTarget = target ?? null;
    pinSince = performance.now();
    setHidden(false);
    scope.clear(pinTimer);
    pinSeenY = window.scrollY;
    pinTimer = scope.timeout(settle, SETTLE_MS);
  }
  function pinToHash() {
    pin(hashTarget(location.hash));
  }
  function userScrollInput() {
    lastInput = performance.now();
    release();
  }

  function setHidden(v: boolean) {
    if (v === isHidden) {
      return;
    }
    isHidden = v;
    root.classList.toggle("is-hidden", v);
  }
  function setSolid(v: boolean) {
    if (v === isSolid) {
      return;
    }
    isSolid = v;
    root.classList.toggle("is-solid", v);
  }
  // State changes that come from a jump are applied without the fade (the nav-snap variant).
  // Two frames: the first renders the new state with transitions off, the second turns them back on.
  let snapping = false;
  function snap() {
    if (snapping) {
      return;
    }
    snapping = true;
    root.classList.add("nav-snap");
    scope.frame(() => {
      scope.frame(() => {
        snapping = false;
        root.classList.remove("nav-snap");
      });
    });
  }
  function keyboardFocusInside() {
    const a = document.activeElement;
    return (
      a !== null &&
      bar !== null &&
      bar.contains(a) &&
      a.matches(":focus-visible")
    );
  }

  /* ---------- Current section ---------- */
  const sectionLinks = [
    ...root.querySelectorAll<HTMLAnchorElement>(
      "a[data-nav-section][href^='#']",
    ),
  ];
  const sectionIds: string[] = [];
  for (const link of sectionLinks) {
    const id = (link.getAttribute("href") ?? "").slice(1);
    if (id && !sectionIds.includes(id)) {
      sectionIds.push(id);
    }
  }
  let currentId: string | null = null;

  // What a link's target stands for on the page: the outermost section that holds it. "Join" points
  // at the join card inside the Work section (the cards are sections themselves), so it is current
  // for the whole of that section, partner card included, at every width.
  function sectionOf(id: string) {
    const element = byId(id);
    if (element === null) {
      return null;
    }
    let out: HTMLElement = element;
    for (
      let p: HTMLElement | null = element;
      p !== null && p !== body;
      p = p.parentElement
    ) {
      if (p.tagName === "SECTION") {
        out = p;
      }
    }
    return out;
  }
  // Sections no link stands for: while one of them is under the line, no link is marked.
  const UNLINKED = ["record"];

  function findCurrent(y: number, vh: number, maxY: number) {
    // A section is current once its top has passed a line in the upper part of the viewport.
    const probe = Math.max(120, vh * 0.35);
    let found: string | null = null;
    let foundTop = -Infinity;
    let lowest: string | null = null;
    let lowestTop = -Infinity;
    for (const id of sectionIds) {
      const element = sectionOf(id);
      if (element === null || element.getClientRects().length === 0) {
        continue;
      }
      const top = element.getBoundingClientRect().top;
      if (top > lowestTop) {
        lowestTop = top;
        lowest = id;
      }
      if (top <= probe && top > foundTop) {
        foundTop = top;
        found = id;
      }
    }
    for (const id of UNLINKED) {
      const element = byId(id);
      if (element === null || element.getClientRects().length === 0) {
        continue;
      }
      const top = element.getBoundingClientRect().top;
      if (top <= probe && top > foundTop) {
        foundTop = top;
        found = null;
      }
    }
    // At the very end of the page the last section wins, even if it is too short to reach the line.
    if (lowest !== null && y > 0 && maxY - y < 2 && lowestTop < vh) {
      found = lowest;
    }
    return found;
  }
  function applyCurrent(found: string | null) {
    if (found === currentId) {
      return;
    }
    currentId = found;
    for (const link of sectionLinks) {
      if (found !== null && link.getAttribute("href") === `#${found}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
    menuList?.classList.toggle("has-current", found !== null);
  }

  function onScrollFrame(scrollY: number, vh: number) {
    // Read first (layout), write after (classes, attributes).
    const maxY = Math.max(0, html.scrollHeight - vh);
    const width = html.clientWidth;
    const current = findCurrent(scrollY, vh, maxY);
    const y = Math.min(Math.max(scrollY, 0), maxY); // ignore rubber-band overscroll

    const first = !started;
    started = true;
    const d = first || lastY < 0 ? 0 : y - lastY;
    const jump = Math.abs(d) > vh * 0.5;
    // A move of more than half a screen in one frame with no scroll input behind it is a jump
    // (scripted scroll, restored position, find-in-page), not the visitor scrolling.
    if (!pinned && jump && performance.now() - lastInput > INPUT_MS) {
      pin();
    }
    // The first frame and any jump take the new state at once: no scrim fading out over a section.
    if (
      (first || jump) &&
      (y > SOLID_AFTER !== isSolid || current !== currentId)
    ) {
      snap();
    }

    if (first || pinned || width !== lastW) {
      anchorY = y; // a new layout width moves everything; start measuring again
      direction = 0;
    } else if (d !== 0) {
      const nd = d > 0 ? 1 : -1;
      if (nd !== direction) {
        direction = nd;
        anchorY = lastY;
      }
    }
    lastY = y;
    lastW = width;

    setSolid(y > SOLID_AFTER);
    if (
      pinned ||
      y < KEEP_UNTIL ||
      isOpen ||
      hovering ||
      noteOpen() ||
      keyboardFocusInside()
    ) {
      setHidden(false);
    } else if (direction === 1 && y - anchorY > HIDE_AFTER) {
      setHidden(true);
    } else if (direction === -1 && anchorY - y > SHOW_AFTER) {
      setHidden(false);
    }
    applyCurrent(current);
    if (first) {
      root.classList.remove("nav-init");
    } // the classes hold the state from here on
  }

  on(bar, "focusin", () => {
    setHidden(false);
  });
  on(bar, "pointerenter", (event) => {
    if ((event as PointerEvent).pointerType === "mouse") {
      hovering = true;
    }
  });
  on(bar, "pointerleave", () => {
    hovering = false;
  });

  // Real scroll input ends a pin at once and marks the next movement as the visitor's own.
  on(window, "wheel", userScrollInput, { passive: true });
  on(window, "touchmove", userScrollInput, { passive: true });
  on(window, "keydown", (event) => {
    const k = (event as KeyboardEvent).key;
    if (
      k === " " ||
      k === "PageDown" ||
      k === "PageUp" ||
      k === "ArrowDown" ||
      k === "ArrowUp" ||
      k === "Home" ||
      k === "End"
    ) {
      userScrollInput();
    }
  });
  on(window, "pointerdown", (event) => {
    // Scrollbar drag or middle-button autoscroll.
    const pe = event as PointerEvent;
    if (
      pe.pointerType === "mouse" &&
      (pe.button === 1 || pe.clientX >= html.clientWidth)
    ) {
      userScrollInput();
    }
  });
  // Every way of arriving somewhere without scrolling there.
  on(window, "hashchange", pinToHash);
  on(window, "popstate", pinToHash);
  // Back/forward cache restores the page as it was left; pin as for any arrival.
  on(window, "pageshow", (event) => {
    if ((event as PageTransitionEvent).persisted) {
      pin();
    }
  });
  // A slow load can still settle the page (fragment scroll, late layout) at the load event; pin only
  // if the visitor has not started scrolling, or a late load would bring back a bar they just hid.
  if (document.readyState !== "complete") {
    on(window, "load", () => {
      if (lastInput < 0) {
        pin();
      }
    });
  }

  /* ---------- Mobile menu ---------- */
  let inerted: HTMLElement[] = [];
  let savedOverflow = "";
  let savedPadding = "";

  function setPageInert(value: boolean) {
    if (!value) {
      for (const element of inerted) {
        element.inert = false;
      }
      inerted = [];
      return;
    }
    let node: HTMLElement | null = root;
    while (node !== body && node.parentElement !== null) {
      for (const element of node.parentElement.children) {
        if (
          !(element instanceof HTMLElement) ||
          element === node ||
          element.inert
        ) {
          continue;
        }
        if (
          element.tagName === "SCRIPT" ||
          element.tagName === "STYLE" ||
          element.tagName === "LINK"
        ) {
          continue;
        }
        element.inert = true;
        inerted.push(element);
      }
      node = node.parentElement;
    }
  }

  function focusables() {
    return [
      ...root.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
    ].filter((element) => element.getClientRects().length > 0);
  }

  function openMenu() {
    if (isOpen || toggle === null || menu === null) {
      return;
    }
    isOpen = true;
    // Lock page scroll without a layout jump: keep the width the scrollbar used to take.
    const sbw = Math.max(0, window.innerWidth - html.clientWidth);
    savedOverflow = html.style.overflow;
    savedPadding = body.style.paddingRight;
    html.style.overflow = "hidden";
    if (sbw) {
      body.style.paddingRight = `${String(sbw)}px`;
      root.style.setProperty("--nav-sbw", `${String(sbw)}px`);
    }
    if (menuScroll !== null) {
      menuScroll.scrollTop = 0;
    }
    setHidden(false);
    root.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    if (toggleLabel !== null) {
      toggleLabel.textContent = "Close";
    }
    setPageInert(true);
  }

  function closeMenu(returnFocus: boolean) {
    if (!isOpen || toggle === null) {
      return;
    }
    isOpen = false;
    root.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    if (toggleLabel !== null) {
      toggleLabel.textContent = "Menu";
    }
    html.style.overflow = savedOverflow;
    body.style.paddingRight = savedPadding;
    root.style.removeProperty("--nav-sbw");
    setPageInert(false);
    hideNotes();
    if (returnFocus) {
      toggle.focus();
    }
  }

  if (toggle !== null && menu !== null) {
    on(toggle, "click", () => {
      if (isOpen) {
        closeMenu(true);
      } else {
        openMenu();
      }
    });
  }

  // The control in the bar that stands for a menu control once the layout turns to desktop.
  function desktopTwin(element: Element | null): HTMLElement | null {
    if (element === null || !root.contains(element)) {
      return null;
    }
    const logo = root.querySelector<HTMLElement>("[data-nav-logo]");
    if (element === toggle) {
      return logo;
    }
    if (!(menu?.contains(element) ?? false)) {
      return null;
    }
    if (
      element instanceof HTMLElement &&
      element.dataset.navLangPl !== undefined
    ) {
      return root.querySelector<HTMLElement>(
        "[data-nav-lang='bar'] [data-nav-lang-pl]",
      );
    }
    const href = element.getAttribute("href");
    const twin =
      href === null
        ? null
        : bar?.querySelector<HTMLElement>(`a[href='${href}']`);
    return twin ?? logo;
  }
  // The browser may already have dropped focus to <body> (the toggle and menu are display: none at
  // the new width) by the time the media query reports, so remember where focus last was.
  let lastFocus: Element | null = null;
  on(root, "focusin", (event) => {
    lastFocus = event.target as Element;
  });
  on(desktop, "change", () => {
    if (!desktop.matches || !isOpen) {
      return;
    }
    const a = document.activeElement;
    const twin = desktopTwin(
      a !== null && a !== body && a !== html ? a : lastFocus,
    );
    closeMenu(false);
    twin?.focus(); // focus was in the menu, which no longer exists at this width
  });

  on(document, "keydown", (event_) => {
    const keyEvent = event_ as KeyboardEvent;
    if (keyEvent.key === "Escape") {
      // Layered: Esc first dismisses the PL note, then the menu.
      if (noteOpen()) {
        keyEvent.preventDefault();
        hideNotes();
      } else if (isOpen) {
        keyEvent.preventDefault();
        closeMenu(true);
      }
      return;
    }
    if (keyEvent.key !== "Tab" || !isOpen) {
      return;
    }
    const f = focusables();
    if (f.length === 0) {
      return;
    }
    const first = f[0];
    const last = f.at(-1);
    const active = document.activeElement;
    if (active === null || !root.contains(active)) {
      keyEvent.preventDefault();
      first.focus();
    } else if (keyEvent.shiftKey && active === first) {
      keyEvent.preventDefault();
      last?.focus();
    } else if (!keyEvent.shiftKey && active === last) {
      keyEvent.preventDefault();
      first.focus();
    }
  });

  /* ---------- In-page links, anywhere on the page ---------- */
  // Capture phase, so it runs before any other handler: the bar is pinned before the page moves.
  // Navigation itself stays native (history, focus order, scroll-padding); only the easing is added.
  on(
    document,
    "click",
    (event_) => {
      const click = event_ as MouseEvent;
      if (
        click.button ||
        click.metaKey ||
        click.ctrlKey ||
        click.shiftKey ||
        click.altKey
      ) {
        return;
      }
      const a =
        click.target instanceof Element
          ? click.target.closest("a[href]")
          : null;
      if (
        !(a instanceof HTMLAnchorElement) ||
        !a.hash ||
        a.target === "_blank" ||
        a.origin !== location.origin ||
        a.pathname !== location.pathname ||
        a.search !== location.search
      ) {
        return;
      }
      if (root.contains(a)) {
        closeMenu(false);
      }
      pin(hashTarget(a.hash));
      if (!reducedMq.matches && a.dataset.skipLink === undefined) {
        html.style.scrollBehavior = "smooth";
      }
    },
    { capture: true },
  );

  /* ---------- Scroll loop: the shared one ---------- */
  scope.add(onFrame(onScrollFrame));

  return () => {
    closeMenu(false);
    scope.dispose();
    html.style.scrollBehavior = "";
  };
}
