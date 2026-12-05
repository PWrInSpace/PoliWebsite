"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";

import { partners } from "@/data/home";
import { createScope, focusVisible, noop, reduced } from "@/lib/home/motion";

import { ArrowLink, PauseIcon, PlayIcon } from "./primitives";

/*
  Prepared logos in /assets/partners/web/, keyed by the exact partner name in the data:
  [file slug, natural width, natural height]. Files are white on transparent, trimmed, and exported
  at 2x their display size at scale 1, so the display height is half the natural height. Those sizes
  were computed offline from each logo's measured ink (pixels brighter than L*30 at 0.6 opacity), to
  give every logo about the same ink area.
  Optional 4th entry: either a display height that overrides the default, or a crop box in natural
  px [x, y, w, h] plus its display height.
  - PWr is set at 46 instead of 41: its wordmark is hairline type, so it needs about 10% more ink
    area than the median to read at the same weight.
  - The Ministry's file is eagle + two text lines + flag bar, and at equal ink its name rendered at
    6-8px. The crop keeps the two text lines, at 40 units (+12% ink over the median, for the same
    reason as PWr).
  "MiW Group" has no clean file (its mark is three labelled hexagons with illegible labels), so it is
  shown as text.
*/
type Logo = [
  string,
  number,
  number,
  (number | [number, number, number, number, number])?,
];
const LOGOS: Record<string, Logo | undefined> = {
  "Wrocław University of Science and Technology": ["pwr", 395, 82, 46],
  "Faculty of Mechanical Engineering": ["w10-mechanical", 108, 108],
  "Faculty of Electronics, Photonics and Microsystems": [
    "w12n-electronics",
    115,
    102,
  ],
  "Fundacja Manus": ["manus", 193, 68],
  "Ministry of Science and Higher Education": [
    "ministry",
    243,
    60,
    [57, 5, 186, 42, 40],
  ],
  Tarczyński: ["tarczynski", 235, 52],
  "Air Products": ["air-products", 219, 50],
  "Computer Controls": ["computer-controls", 226, 48],
  "Łukasiewicz – Institute of Aviation": ["ilot", 295, 86],
  Symkom: ["symkom", 273, 62],
  Ansys: ["ansys", 190, 62],
  "Solid Expert": ["solid-expert", 281, 58],
  "PMI Outsourcing": ["pmi", 162, 90],
  "Scanway Space": ["scanway", 313, 38],
  Mitutoyo: ["mitutoyo", 211, 56],
  Wilhelm: ["wilhelm", 135, 94],
  "Würth Elektronik": ["wurth-elektronik", 218, 90],
  "Wena Project": ["wena-project", 153, 116],
  "PPK Precision Engineering": ["ppk", 319, 60],
  "Endress+Hauser": ["endress-hauser", 360, 46],
  Swagelok: ["swagelok", 240, 66],
  "Green Cell": ["green-cell", 268, 40],
  "Drukarnia Edytor": ["edytor", 116, 108],
  Overleaf: ["overleaf", 205, 62],
  "Wena Group": ["wena-group", 162, 78],
  "TKM Projekt": ["tkm-projekt", 322, 34],
  "Alux Profile": ["alux-profile", 169, 50],
  "Polska Światu": ["polska-swiatu", 361, 52],
  Fiberlogy: ["fiberlogy", 266, 60],
  Dewesoft: ["dewesoft", 270, 40],
  JUMO: ["jumo", 161, 58],
  GLM: ["glm", 208, 112],
  "White Electronics": ["white-electronics", 352, 26],
};

const fmt = (v: number) => String(Math.round(v * 10_000) / 10_000);
const pct = (v: number) => `${fmt(v * 100)}%`;

function PartnerItem({
  name,
  decorative,
}: {
  name: string;
  decorative: boolean;
}) {
  const f = LOGOS[name];
  if (f === undefined) {
    return (
      <li className="partners-item">
        <span className="partners-name">{name}</span>
      </li>
    );
  }
  const [file, w, h, extra] = f;
  const crop = Array.isArray(extra) ? extra : null;
  const height = typeof extra === "number" ? extra : h / 2;
  const img = (
    <img
      className="partners-logo"
      src={`/assets/partners/web/${file}.png`}
      alt={decorative ? "" : name}
      width={w}
      height={h}
      style={
        crop === null
          ? ({ "--h": height } as CSSProperties)
          : // Image placed inside its crop box (percentages of the box, so it scales with the box).
            {
              width: pct(w / crop[2]),
              height: pct(h / crop[3]),
              left: pct(-crop[0] / crop[2]),
              top: pct(-crop[1] / crop[3]),
            }
      }
      loading="lazy"
      decoding="async"
    />
  );
  return (
    <li className="partners-item">
      {crop === null ? (
        img
      ) : (
        <span
          className="partners-crop"
          style={
            { "--h": crop[4], "--r": fmt(crop[2] / crop[3]) } as CSSProperties
          }
        >
          {img}
        </span>
      )}
    </li>
  );
}

export function Partners() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (root === null) {
      return;
    }
    return wirePartners(root);
  }, []);

  return (
    <section
      ref={rootRef}
      id="partners"
      className="partners"
      data-theme="dark"
      aria-labelledby="partners-title"
    >
      <div className="wrap">
        <div className="partners-head">
          <h2 id="partners-title" className="t-h3">
            Built with our partners
          </h2>
          <ArrowLink className="partners-all" href="/partners">
            All partners
          </ArrowLink>
        </div>
        {/* Under reduced motion the industry row is scrolled by hand; otherwise it is a marquee. */}
        <div className="partners-body">
          <ul
            className="partners-inst"
            aria-label="University and public partners"
            data-partners-inst
          >
            {partners.institutional.map((name) => (
              <PartnerItem key={name} name={name} decorative={false} />
            ))}
          </ul>
          <div className="partners-industry" data-partners-industry>
            <div
              className="partners-marquee"
              role="region"
              aria-label="Industry partners"
            >
              <div className="partners-track" data-partners-track>
                <ul className="partners-set" data-partners-set>
                  {partners.industry.map((name) => (
                    <PartnerItem key={name} name={name} decorative={false} />
                  ))}
                </ul>
                {/* Second copy for the seamless loop: hidden from assistive tech, images decorative. */}
                <ul className="partners-clone" aria-hidden="true">
                  {partners.industry.map((name) => (
                    <PartnerItem key={name} name={name} decorative />
                  ))}
                </ul>
              </div>
            </div>
            <button
              className="partners-toggle btn-icon"
              type="button"
              aria-pressed="false"
              aria-label="Pause partner logos"
              data-partners-toggle
              hidden
            >
              <PauseIcon className="partners-icon-pause" />
              <PlayIcon className="partners-icon-play" d="M2.5 1v10L11 6z" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

const SPEED = 72; // px per second of marquee travel
const DUR_MIN = 40;
const DUR_MAX = 60;
const EASE_MS = 250; // hover slow-down and speed-up

/*
  Marquee (js/partners.js): sets the loop duration from the width of one set, and handles pausing:
  button, hover and keyboard focus in the section (both eased), and off screen. Under reduced motion
  the row is a focusable, labelled region scrolled by hand; while the marquee runs it is not
  focusable (nothing to scroll).
*/
function wirePartners(root: HTMLElement): () => void {
  const scope = createScope();
  const { on } = scope;
  const set = root.querySelector<HTMLElement>("[data-partners-set]");
  const track = root.querySelector<HTMLElement>("[data-partners-track]");
  const industry = root.querySelector<HTMLElement>("[data-partners-industry]");
  const toggle = root.querySelector<HTMLButtonElement>(
    "[data-partners-toggle]",
  );
  const marquee = track?.parentElement;
  if (
    set === null ||
    track === null ||
    industry === null ||
    toggle === null ||
    marquee === null ||
    marquee === undefined
  ) {
    return noop;
  }

  root.classList.add("is-ready");

  const anim = () => track.getAnimations().at(0) ?? null;

  /*
    Duration from the width of one set, so the speed stays close to SPEED at every size. When the
    width changes mid-loop, the loop keeps its place: the new delay is chosen so the progress after
    the change equals the progress before it.
  */
  let dur = 0; // seconds, 0 = not set yet
  let setW = 0;
  function measure() {
    if (set === null || track === null || reduced()) {
      return;
    }
    const w = set.getBoundingClientRect().width;
    if (!w || Math.abs(w - setW) < 1) {
      return;
    }
    setW = w;
    const next =
      Math.round(Math.max(DUR_MIN, Math.min(DUR_MAX, w / SPEED)) * 1000) / 1000;
    const a = anim();
    let delay = 0;
    if (dur !== 0 && a !== null && a.currentTime !== null) {
      const p = a.effect?.getComputedTiming().progress ?? 0;
      const t = Number(a.currentTime) / 1000;
      delay = -((((p * next - t) % next) + next) % next);
    }
    dur = next;
    track.style.setProperty("--partners-dur", `${String(dur)}s`);
    track.style.setProperty(
      "--partners-delay",
      `${String(Math.round(delay * 1000) / 1000)}s`,
    );
  }

  let pending = false;
  function schedule() {
    if (pending) {
      return;
    }
    pending = true;
    scope.frame(() => {
      pending = false;
      measure();
    });
  }
  const ro = new ResizeObserver(schedule);
  ro.observe(set);
  scope.add(() => {
    ro.disconnect();
  });

  // Hand-scrolled row (reduced motion): the scroller is the labelled, focusable region.
  // Marquee: the list carries the label and nothing in the row takes focus.
  function syncMode() {
    if (marquee === null || marquee === undefined || set === null) {
      return;
    }
    if (reduced()) {
      marquee.setAttribute("role", "region");
      marquee.setAttribute("aria-label", "Industry partners");
      marquee.setAttribute("tabindex", "0");
      set.removeAttribute("aria-label");
    } else {
      marquee.removeAttribute("role");
      marquee.removeAttribute("aria-label");
      marquee.removeAttribute("tabindex");
      marquee.scrollLeft = 0;
      set.setAttribute("aria-label", "Industry partners");
    }
  }
  syncMode();

  on(window.matchMedia("(prefers-reduced-motion: reduce)"), "change", () => {
    syncMode();
    // A new CSS animation starts from the first logo; forget the old timing.
    dur = 0;
    setW = 0;
    track.style.removeProperty("--partners-delay");
    schedule();
  });
  measure();

  /*
    Hover and keyboard focus: ease the speed to 0 and back over EASE_MS (ease-out) instead of a hard
    stop. Playback rate changes keep the current position.
    Focus counts only when it is keyboard focus (:focus-visible) on the link or the toggle; a mouse
    user already gets the hover pause.
  */
  let hovering = false;
  let focusHold = false;
  let rampId = 0;
  function ramp(to: number) {
    const a = anim();
    if (a === null) {
      industry?.classList.toggle("is-hover", to === 0);
      return;
    }
    const from = a.playbackRate;
    let start: number | null = null;
    const id = ++rampId;
    const step = (now: number) => {
      if (id !== rampId) {
        return;
      }
      start ??= now;
      const k = Math.min(1, (now - start) / EASE_MS);
      const eased = 1 - (1 - k) ** 3;
      const current = anim();
      if (current !== null) {
        current.playbackRate = from + (to - from) * eased;
      }
      if (k < 1) {
        scope.frame(step);
      }
    };
    scope.frame(step);
  }
  const update = () => {
    ramp(hovering || focusHold ? 0 : 1);
  };

  // Pause / play button. Pressing play also lifts the focus hold, so the logos move again while the
  // button keeps focus.
  toggle.hidden = false;
  on(toggle, "click", () => {
    const paused = toggle.getAttribute("aria-pressed") !== "true";
    toggle.setAttribute("aria-pressed", paused ? "true" : "false");
    industry.classList.toggle("is-paused", paused);
    if (!paused && focusHold) {
      focusHold = false;
      update();
    }
  });

  on(root, "focusin", (event) => {
    if (
      focusHold ||
      !(event.target instanceof Element) ||
      !focusVisible(event.target)
    ) {
      return;
    }
    focusHold = true;
    update();
  });
  on(root, "focusout", (event) => {
    const related = (event as FocusEvent).relatedTarget;
    if (related instanceof Node && root.contains(related)) {
      return;
    }
    if (!focusHold) {
      return;
    }
    focusHold = false;
    update();
  });
  on(marquee, "pointerenter", (event) => {
    if ((event as PointerEvent).pointerType === "mouse") {
      hovering = true;
      update();
    }
  });
  on(marquee, "pointerleave", (event) => {
    if ((event as PointerEvent).pointerType === "mouse") {
      hovering = false;
      update();
    }
  });

  // Off screen: stop the animation.
  const offscreen = new IntersectionObserver((entries) => {
    industry.classList.toggle("is-offscreen", !entries[0].isIntersecting);
  });
  offscreen.observe(industry);

  // Clipped marquee images would otherwise lazy-load only as they slide into view.
  const loader = new IntersectionObserver(
    (entries, obs) => {
      if (!entries[0].isIntersecting) {
        return;
      }
      obs.disconnect();
      for (const img of root.querySelectorAll<HTMLImageElement>(
        "img[loading='lazy']",
      )) {
        img.loading = "eager";
      }
    },
    { rootMargin: "800px 0px" },
  );
  loader.observe(root);
  scope.add(() => {
    offscreen.disconnect();
    loader.disconnect();
  });

  return () => {
    scope.dispose();
    root.classList.remove("is-ready");
    toggle.hidden = true;
  };
}
