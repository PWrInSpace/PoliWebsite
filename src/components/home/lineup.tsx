"use client";

import { clsx } from "clsx";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import { rockets } from "@/data/home";
import type { Rocket } from "@/data/home";
import {
  createScope,
  focusVisible,
  navHeight,
  noop,
  reduced,
} from "@/lib/home/motion";

import { ArrowIcon, ArrowLink } from "./primitives";

/*
  Opaque bounds of each cutout, measured once with a canvas (alpha > 24).
  [naturalW, naturalH, left, top, bodyW, bodyH] in px. The body box is what gets scaled to the real
  length; the transparent margins are cropped away.
*/
const CROP: Record<
  string,
  [number, number, number, number, number, number] | undefined
> = {
  "r1.png": [200, 1656, 14, 343, 172, 970],
  "r2.png": [200, 1656, 28, 243, 143, 1170],
  "r2s.png": [200, 1656, 0, 108, 198, 1442],
  "r3.png": [200, 1656, 50, 57, 100, 1543],
  "r4.png": [200, 1656, 33, 60, 135, 1536],
  "r4v2.png": [200, 1656, 18, 37, 163, 1582],
  "r5.png": [200, 1656, 40, 49, 120, 1559],
  "r6.png": [67, 500, 8, 6, 50, 483],
  "r7.png": [274, 2023, 35, 30, 202, 1972],
};

const HOVER_REST = 120; // ms the pointer rests on a rocket before the panel follows
const NOTE_CLEAR = 4; // px between a note and any metre line
const N = rockets.length;

const number_ = (n: number) =>
  n.toLocaleString("en-US", { maximumFractionDigits: 2 });
const pct = (n: number) => `${String(Math.round(n * 1e5) / 1e3)}%`;
// Metres, two decimals; three when the millimetres carry information (4,007 mm -> 4.007 m).
const metres = (mm: number) =>
  `${(mm / 1000).toFixed(mm % 10 === 0 ? 2 : 3)} m`;
const nameOf = (r: Rocket) => `${r.id} ${r.name}`;
const slug = (r: Rocket) => r.id.toLowerCase();
function accessibleName(r: Rocket) {
  const parts = [
    nameOf(r),
    r.lengthMm === null ? "length to come" : metres(r.lengthMm),
  ];
  if (r.year !== null) {
    parts.push(String(r.year));
  }
  if (r.imagePlaceholder === true) {
    parts.push("placeholder image");
  }
  return parts.join(", ");
}

/* ---------- Scale: the ruler runs from 0 to the next whole metre above the tallest rocket ---------- */
const measured = rockets.filter((r): r is Rocket & { lengthMm: number } =>
  Boolean(r.lengthMm),
);
const maxR = measured.reduce<(typeof measured)[number] | null>(
  (a, r) => (a == null || r.lengthMm > a.lengthMm ? r : a),
  null,
);
const minR = measured.reduce<(typeof measured)[number] | null>(
  (a, r) => (a == null || r.lengthMm < a.lengthMm ? r : a),
  null,
);
const RULER_MM = Math.max(1000, Math.ceil((maxR?.lengthMm ?? 0) / 1000) * 1000);
// The subtitle states the range; computed here so it cannot drift from the data.
const RANGE =
  minR != null && maxR != null
    ? `From ${nameOf(minR)} at ${metres(minR.lengthMm)} to ${nameOf(maxR)} at ${metres(maxR.lengthMm)}.`
    : "";

/* ---------- Ruler and gridlines ---------- */
/* Heights on the stage: --mm above the baseline at the shared scale. */
const AT_MM = "bottom-[calc(var(--lineup-u)*var(--mm)/100)]";

/* The ruler stays put on the left while the rockets scroll under it: ticks every 100 mm, longer every
   500 mm, longest and numbered every metre. */
function Ruler() {
  const out: ReactNode[] = [];
  for (let mm = 0; mm <= RULER_MM; mm += 100) {
    const style = { "--mm": mm } as CSSProperties;
    out.push(
      <span
        key={`t${String(mm)}`}
        className={clsx(
          "absolute right-0 h-px",
          AT_MM,
          mm % 1000 === 0
            ? "bg-fg w-3.5"
            : mm % 500 === 0
              ? "bg-fg w-2"
              : "bg-mute w-1",
        )}
        style={style}
      />,
    );
    if (mm % 1000 === 0) {
      out.push(
        <span
          key={`n${String(mm)}`}
          className={clsx(
            "text-small text-mute absolute right-5 translate-y-[calc(50%-0.5px)] leading-none whitespace-nowrap tabular-nums",
            AT_MM,
          )}
          style={style}
        >
          {mm / 1000} m
        </span>,
      );
    }
  }
  return out;
}

/* Metre gridlines behind the rockets; the 0 m line is the baseline. */
function Grid() {
  const out: ReactNode[] = [];
  for (let mm = 0; mm <= RULER_MM; mm += 1000) {
    out.push(
      <span
        key={mm}
        className={clsx(
          "absolute inset-x-0 h-px",
          AT_MM,
          mm === 0 ? "bg-fg" : "bg-line",
        )}
        style={{ "--mm": mm } as CSSProperties}
        {...(mm === 0 ? { "data-lineup-base": true } : {})}
      />,
    );
  }
  return out;
}

/* While a rocket is pointed at or keyboard-focused, the other figures (and R8's mark) dim to 40%. */
const DIM = clsx(
  "transition-opacity duration-(--t-hover) ease-out motion-reduce:transition-none",
  "group-[.is-engaged]/view:group-[:not(.is-hot)]/rocket:opacity-40",
);

/* A note above a figure (R4S's borrowed image, R8's missing length): a paper backing knocks out any
   gridline behind it, and the script lifts it clear of the metre lines (bottom) and of the figures
   beside it (--lineup-nx). Never dimmed. */
const NOTE =
  "absolute bottom-[calc(100%+6px)] left-1/2 z-1 w-max translate-x-[calc(-50%+var(--lineup-nx,0px))] bg-bg text-small leading-[15px] whitespace-nowrap text-mute";

/* ---------- One rocket ---------- */
function Figure({ r }: { r: Rocket }) {
  if (r.image === null || r.lengthMm === null) {
    // No length yet: nothing stands on the baseline; the baseline under the column turns dashed.
    return (
      <>
        <span className={NOTE} data-lineup-note>
          [length
          <br /> to come]
        </span>
        <span className="relative block h-0 w-[calc(var(--lineup-u)*4)] overflow-hidden" />
      </>
    );
  }
  // "[R4 image]" fits on one line once the columns are wider.
  const note =
    r.imagePlaceholder === true ? (
      <span className={clsx(NOTE, "px-1")} data-lineup-note>
        [R4
        <br className="min-[768px]:hidden" /> image]
      </span>
    ) : null;
  // The body box: true-scale height, the image's own aspect ratio; the PNG's transparent margins
  // are cropped away.
  const FIG = clsx(
    "relative block h-[calc(var(--lineup-u)*var(--mm)/100)] overflow-hidden",
    DIM,
  );
  const c = CROP[r.image.split("/").pop() ?? ""];
  if (c === undefined) {
    // Unknown cutout: no crop data, so show the whole file at the rocket's length.
    return (
      <>
        {note}
        <span
          className={FIG}
          style={{ "--mm": r.lengthMm } as CSSProperties}
          data-lineup-fig
        >
          <img
            className="pointer-events-none static h-full w-auto max-w-none"
            src={r.image}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </span>
      </>
    );
  }
  return (
    <>
      {note}
      <span
        className={FIG}
        style={
          {
            "--mm": r.lengthMm,
            aspectRatio: `${String(c[4])} / ${String(c[5])}`,
          } as CSSProperties
        }
        data-lineup-fig
      >
        <img
          className="pointer-events-none absolute max-w-none"
          style={{
            width: pct(c[0] / c[4]),
            height: pct(c[1] / c[5]),
            left: pct(-c[2] / c[4]),
            top: pct(-c[3] / c[5]),
          }}
          src={r.image}
          alt=""
          width={c[0]}
          height={c[1]}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </span>
    </>
  );
}

/* ---------- Detail card ---------- */
const SPECS = ["Length", "Thrust", "Mass", "Max velocity"];
// One wording for a missing length, here, on the lineup and in the projects section.
const todo = (k: number) => (k === 0 ? "[length to come]" : "[to come]");
function specValues(r: Rocket): (string | null)[] {
  return [
    r.lengthMm == null ? null : metres(r.lengthMm),
    r.thrustLabel ?? (r.thrustN == null ? null : `${number_(r.thrustN)} N`),
    r.massLabel ?? (r.massKg == null ? null : `${number_(r.massKg)} kg`),
    r.velocityMs == null ? null : `${number_(r.velocityMs)} m/s`,
  ];
}

/* Tablet and small laptops (768-1279px): the card sits under the lineup on the page grid, name and
   link on the left, figures and text on the right. Desktop: a column beside the lineup whose name
   fills the band between the 5 m and 4 m lines and whose figure rows are one metre tall, so its
   rules continue the 4, 3 and 2 m gridlines. */
const TABLET = "min-[768px]:max-[1279.98px]";

function Card({ r, live }: { r: Rocket; live: boolean }) {
  const v = specValues(r);
  const cta = (
    <>
      <span>View {r.id}</span>
      <ArrowIcon />
    </>
  );
  // "View R6" is the shared arrow link; the 10px margins keep the foot a 44px row.
  const link = "link link--arrow my-2.5 touch-manipulation";
  return (
    <>
      <h3
        className={clsx(
          "text-h3 min-h-[var(--lineup-name-h,0px)] wrap-break-word",
          "min-[768px]:max-[1279.98px]:col-[1/span_4] min-[768px]:max-[1279.98px]:row-[1] min-[768px]:max-[1279.98px]:mt-2",
          "min-[1280px]:min-h-[max(var(--lineup-name-h,0px),var(--lineup-metre))]",
        )}
      >
        <span className="block" data-lineup-name>
          {nameOf(r)}
        </span>
      </h3>
      {/* From 600px the four figures fit in one row ("3,600 N max" needs about 120px). */}
      <dl
        className={clsx(
          "border-line mt-2 grid grid-cols-2 gap-x-4 border-b min-[600px]:grid-cols-4",
          "min-[768px]:max-[1279.98px]:col-[5/-1] min-[768px]:max-[1279.98px]:row-[1] min-[768px]:max-[1279.98px]:mt-0",
          "min-[1280px]:mt-0 min-[1280px]:grid-cols-2",
        )}
        data-lineup-specs
      >
        {SPECS.map((label, k) => (
          <div
            key={label}
            className="border-line min-w-0 border-t py-1.5 min-[768px]:max-[1279.98px]:py-2 min-[1280px]:h-(--lineup-metre) min-[1280px]:pt-2.5 min-[1280px]:pb-0"
          >
            <dt className="text-small text-mute leading-[17px]">{label}</dt>
            {/* Placeholders are words, set smaller than the figures on the same baseline. Sized
                so the longest figure ("3,600 N max") stays inside its quarter of the row. */}
            <dd
              className={clsx(
                "text-body-l mt-0.5 leading-[1.2] whitespace-nowrap tabular-nums",
                "min-[768px]:max-[1279.98px]:text-[clamp(17px,2.25vw,28px)]",
                "min-[1280px]:mt-1 min-[1280px]:text-[clamp(28px,2.2vw,36px)] min-[1280px]:leading-[1.15]",
                v[k] === null
                  ? "text-mute font-medium tracking-normal"
                  : "font-semibold tracking-[-0.01em] min-[1280px]:tracking-[-0.025em]",
              )}
            >
              {v[k] ?? (
                <span className="text-[max(13px,0.56em)]">{todo(k)}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 min-w-0 min-[768px]:max-[1279.98px]:col-[5/-1] min-[768px]:max-[1279.98px]:row-[2] min-[1280px]:mt-2">
        {r.summary ? (
          <p className="max-w-[60ch] leading-normal text-pretty">{r.summary}</p>
        ) : null}
        {r.result === null ? null : (
          <ul className="mt-2 leading-[1.4] font-semibold text-pretty">
            {r.result.split(" · ").map((p) => (
              <li key={p} className="not-first:mt-0.5">
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </li>
            ))}
          </ul>
        )}
        {r.imagePlaceholder === true ? (
          <p className="text-small text-mute mt-2 leading-[1.4] tracking-normal text-pretty">
            [placeholder image: the R4 cutout, scaled to {r.id}’s length]
          </p>
        ) : null}
        {r.image ? null : (
          <p className="text-small text-mute mt-2 leading-[1.4] tracking-normal text-pretty">
            [image to come]
          </p>
        )}
      </div>
      {/* The link sits at the bottom of the live card, so it never moves between rockets. Sizer
          cards get a span of the same shape. */}
      <p
        className="mt-auto flex items-center pt-1 min-[768px]:max-[1279.98px]:col-[1/span_4] min-[768px]:max-[1279.98px]:row-[2] min-[768px]:max-[1279.98px]:mt-0 min-[768px]:max-[1279.98px]:pt-2 min-[1280px]:pt-0"
        data-lineup-foot
      >
        {live ? (
          <a
            className={link}
            href={`/projects#${slug(r)}`}
            aria-label={`View ${nameOf(r)}`}
          >
            {cta}
          </a>
        ) : (
          <span className={link}>{cta}</span>
        )}
      </p>
    </>
  );
}

/* Every rocket's card is laid out invisibly in the same cell, so the panel is always as tall as the
   longest one and the page never jumps; the live card stretches to that height. */
const CARD = clsx(
  "flex min-w-0 flex-col [grid-area:1/1]",
  "min-[768px]:max-[1279.98px]:grid min-[768px]:max-[1279.98px]:grid-cols-12 min-[768px]:max-[1279.98px]:grid-rows-[auto_1fr] min-[768px]:max-[1279.98px]:items-start min-[768px]:max-[1279.98px]:gap-x-gap",
);

/* The scroll cues, only while the row overflows (phones): a short fade right of the ruler when the
   row starts further left, a longer one at the screen edge when it continues to the right. */
const CUES = clsx(
  "before:pointer-events-none before:absolute before:inset-y-0 before:left-(--lineup-ruler) before:z-4 before:w-6 before:content-['']",
  "before:bg-[linear-gradient(to_right,var(--bg),transparent)] before:opacity-0 [&.has-more-start]:before:opacity-100",
  "after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:z-4 after:w-8 after:content-['']",
  "after:bg-[linear-gradient(to_left,var(--bg),transparent)] after:opacity-0 [&.has-more-end]:after:opacity-100",
  "before:transition-opacity before:duration-(--t-hover) before:ease-out after:transition-opacity after:duration-(--t-hover) after:ease-out",
  "motion-reduce:before:transition-none motion-reduce:after:transition-none print:before:hidden print:after:hidden",
);

// Opens on R6: the projects section just above features R7, so its figures are not shown twice.
const INITIAL = Math.max(
  0,
  rockets.findIndex((r) => r.id === "R6"),
);

export function Lineup() {
  const sectionRef = useRef<HTMLElement>(null);
  const [sel, setSel] = useState(INITIAL);
  const selRef = useRef(INITIAL);

  useEffect(() => {
    const section = sectionRef.current;
    if (section === null) {
      return;
    }
    return wireLineup(section, selRef, setSel);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="rockets"
      className={clsx(
        "pb-section lineup-scale",
        // the stage is 0 to 5 m (--lineup-span is set from the data); room above it for the "5 m"
        // label; the ruler's width; the narrowest column, still a full touch target (the script
        // widens it so whole columns fit)
        "[--lineup-col:44px] [--lineup-metre:calc(var(--lineup-u)*10)] [--lineup-ruler:46px] [--lineup-span:50] [--lineup-stage:calc(var(--lineup-u)*var(--lineup-span))] [--lineup-top:12px]",
      )}
      data-theme="light"
      aria-labelledby="lineup-title"
      style={{ "--lineup-span": String(RULER_MM / 100) } as CSSProperties}
    >
      <div className="page-wrap">
        {/* Continues the Projects section on the same paper: a hairline and a reduced gap. */}
        <div className="border-line border-t pt-[clamp(40px,5vw,72px)]">
          <header className="min-[1024px]:gap-x-gap mb-[clamp(24px,3vw,48px)] min-[1024px]:grid min-[1024px]:grid-cols-12 min-[1024px]:items-baseline-last">
            <h2
              id="lineup-title"
              className="text-h2 text-balance min-[1024px]:col-[1/span_8]"
            >
              Every rocket, to scale
            </h2>
            <p className="text-body-l text-mute min-[1024px]:text-body mt-3 max-w-[34ch] tracking-[-0.005em] text-balance min-[1024px]:col-[9/span_4] min-[1024px]:mt-0 min-[1024px]:leading-normal">
              {RANGE}
            </p>
          </header>

          {/* Desktop: lineup on 8 columns, panel on 4, hanging from the 5 m line; "All rockets"
              stands on the label row. */}
          <div className="min-[1280px]:gap-x-gap grid grid-cols-1 gap-y-3 min-[1280px]:grid-cols-12 min-[1280px]:grid-rows-[1fr_auto] min-[1280px]:gap-y-0">
            {/* Phones: the lineup bleeds to the right screen edge so the cut is visible. */}
            <div
              className={clsx(
                "group/view relative min-w-0 max-[767.98px]:-mr-(--gutter) min-[1280px]:col-[1/span_8] min-[1280px]:row-[1/span_2]",
                CUES,
              )}
              data-lineup-view
            >
              {/* Keyboard hint: only while a rocket has keyboard focus, above the 5 m line. */}
              <p
                className="text-small text-mute pointer-events-none absolute right-0 bottom-[calc(100%-var(--lineup-top)+8px)] z-5 leading-4 whitespace-nowrap opacity-0 transition-opacity duration-(--t-hover) ease-out group-[.is-kb]/view:opacity-100 motion-reduce:transition-none max-[767.98px]:right-(--gutter) print:hidden"
                id="lineup-hint"
                aria-hidden="true"
              >
                Use the arrow keys to move between rockets
              </p>
              <div
                className="flex snap-x snap-proximity scroll-pl-(--lineup-ruler) items-stretch overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-color:var(--line)_transparent] [scrollbar-width:thin]"
                data-lineup-scroll
              >
                <div
                  className="bg-bg sticky left-0 z-3 w-(--lineup-ruler) flex-none pt-(--lineup-top)"
                  aria-hidden="true"
                  data-lineup-ruler
                >
                  <div
                    className="border-fg relative h-[calc(var(--lineup-stage)+1px)] border-r"
                    data-lineup-scale
                  >
                    <Ruler />
                  </div>
                </div>
                {/* The last column keeps the page gutter at the scroll end on phones. */}
                <div
                  className="relative min-w-0 flex-[1_0_auto] pt-(--lineup-top) max-[767.98px]:pr-(--gutter)"
                  data-lineup-track
                >
                  <div
                    className="pointer-events-none absolute inset-x-0 top-(--lineup-top) h-[calc(var(--lineup-stage)+1px)]"
                    aria-hidden="true"
                  >
                    <Grid />
                  </div>
                  {/* Columns share the width; when they would drop under 44px the row scrolls. */}
                  <ul
                    className="relative z-1 grid grid-cols-[repeat(var(--lineup-n,11),minmax(var(--lineup-col),1fr))]"
                    style={{ "--lineup-n": N } as CSSProperties}
                    aria-label="Rockets, oldest first"
                    aria-describedby="lineup-hint"
                    data-lineup-list
                  >
                    {rockets.map((r, index) => {
                      const isSlot = r.image === null || r.lengthMm === null;
                      return (
                        <li key={r.id} className="min-w-0 snap-start">
                          <a
                            className="group/rocket relative block w-full touch-manipulation text-center select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] focus-visible:outline-offset-[-2px]"
                            href={`/projects#${slug(r)}`}
                            data-i={index}
                            aria-current={index === sel ? "true" : undefined}
                            tabIndex={index === sel ? 0 : -1}
                            aria-label={accessibleName(r)}
                            draggable={false}
                            data-lineup-rocket
                          >
                            {/* The clip ends exactly on the baseline, so a rising rocket grows
                                out of the ground; it is open on the other sides, so the notes
                                and the hover lift are never cut. The rockets rise once (40ms
                                stagger) when the lineup comes into view. */}
                            <span className="flex h-(--lineup-stage) items-end justify-center [clip-path:inset(-200px_-200px_0_-200px)]">
                              <span
                                className={clsx(
                                  "block flex-none delay-[calc(var(--i,0)*40ms)] [transition:translate_500ms_var(--ease-out),opacity_500ms_var(--ease-out)]",
                                  "motion-safe:group-[.is-armed:not(.is-in)]/view:translate-y-full motion-safe:group-[.is-armed:not(.is-in)]/view:opacity-0",
                                  "motion-reduce:transition-none print:translate-none! print:opacity-100! print:transition-none!",
                                )}
                                style={{ "--i": index } as CSSProperties}
                              >
                                {/* The pointed or focused rocket lifts 8px (R8 has no figure). */}
                                <span
                                  className={clsx(
                                    "relative block transition-[translate] duration-(--t-hover) ease-out motion-reduce:transition-none",
                                    !isSlot &&
                                      "motion-safe:group-[.is-engaged]/view:group-[.is-hot]/rocket:-translate-y-2",
                                  )}
                                >
                                  <Figure r={r} />
                                </span>
                              </span>
                            </span>
                            {isSlot ? (
                              <span
                                className={clsx(
                                  "absolute inset-x-2 top-(--lineup-stage) h-px bg-[repeating-linear-gradient(to_right,var(--fg)_0_4px,var(--bg)_4px_7px)]",
                                  DIM,
                                )}
                              />
                            ) : null}
                            {/* 12 + 2 x 17 + 14 = 60px: the desktop link matches it. The
                                selected rocket's label is set at 600 in ink; an unknown year stays
                                a muted placeholder. */}
                            <span
                              className="text-small block px-0.5 pt-3 pb-3.5 leading-[17px] tabular-nums group-aria-[current=true]/rocket:font-semibold"
                              aria-hidden="true"
                              data-lineup-label
                            >
                              <span className="block">{r.id}</span>
                              {r.year ? (
                                <span className="text-mute group-aria-[current=true]/rocket:text-fg block min-h-[17px] whitespace-nowrap">
                                  {r.year}
                                </span>
                              ) : (
                                <span className="text-mute block min-h-[17px] font-medium whitespace-nowrap">
                                  [year]
                                </span>
                              )}
                            </span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                  {/* One 3px ink bar on the baseline that slides to the rocket under the pointer
                      or keyboard focus, and back to the selected one (the script sets its x and
                      width); no slide when a resize moves it (is-instant). */}
                  <span
                    className="bg-fg pointer-events-none absolute top-[calc(var(--lineup-top)+var(--lineup-stage))] left-0 z-2 h-[3px] w-0 transition-transform duration-(--t-ui) ease-out [&.is-instant]:transition-none"
                    aria-hidden="true"
                    data-lineup-marker
                  />
                </div>
              </div>
            </div>
            <div
              className="grid min-w-0 items-start min-[1280px]:col-[9/span_4] min-[1280px]:row-[1] min-[1280px]:mt-(--lineup-top) min-[1280px]:self-start"
              id="lineup-panel"
              role="group"
              aria-label="Selected rocket"
              data-lineup-panel
            >
              {rockets.map((r) => (
                <div
                  key={r.id}
                  className={clsx(CARD, "pointer-events-none invisible")}
                  aria-hidden="true"
                  data-lineup-sizer
                >
                  <Card r={r} live={false} />
                </div>
              ))}
              {/* Updated in place: the link element persists, so focus inside it is never lost. */}
              <div className={clsx(CARD, "self-stretch")} data-lineup-card>
                <Card r={rockets[sel]} live />
              </div>
            </div>
            <ArrowLink
              className="mt-[clamp(20px,3vw,36px)] justify-self-start min-[1280px]:col-[9/span_4] min-[1280px]:row-[2] min-[1280px]:mt-2 min-[1280px]:self-end"
              href="/projects"
              data-lineup-all
            >
              All rockets
            </ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/*
  Interaction (js/lineup.js): each rocket is a link to its page.
  - Mouse: the rocket under the pointer lifts at once; the panel follows only after the pointer has
    rested on it for 120ms, and never while the pointer is travelling towards the panel. A click on
    the selected rocket follows the link; a click on any other rocket only selects it.
  - Keyboard: one tab stop (the selected rocket); the arrow keys, Home and End move and select.
    Enter follows the link.
  - Touch: the first tap on a rocket selects it (the default R6 selection does not count); a second
    tap on the rocket you tapped follows the link.
  The selected rocket carries aria-current; the panel is not a live region.
*/
function wireLineup(
  section: HTMLElement,
  selRef: { current: number },
  setSel: (index: number) => void,
): () => void {
  const scope = createScope();
  const { on } = scope;
  const view = section.querySelector<HTMLElement>("[data-lineup-view]");
  const scroller = section.querySelector<HTMLElement>("[data-lineup-scroll]");
  const ruler = section.querySelector<HTMLElement>("[data-lineup-ruler]");
  const scale = section.querySelector<HTMLElement>("[data-lineup-scale]");
  const track = section.querySelector<HTMLElement>("[data-lineup-track]");
  const base = section.querySelector<HTMLElement>("[data-lineup-base]");
  const list = section.querySelector<HTMLElement>("[data-lineup-list]");
  const panel = section.querySelector<HTMLElement>("[data-lineup-panel]");
  const card = section.querySelector<HTMLElement>("[data-lineup-card]");
  const marker = section.querySelector<HTMLElement>("[data-lineup-marker]");
  if (
    view == null ||
    scroller == null ||
    ruler == null ||
    scale == null ||
    track == null ||
    base == null ||
    list == null ||
    panel == null ||
    card == null ||
    marker == null
  ) {
    return noop;
  }
  const links = [...list.querySelectorAll<HTMLElement>("[data-lineup-rocket]")];
  const notes = [...list.querySelectorAll<HTMLElement>("[data-lineup-note]")];

  /* ---------- Selection ---------- */
  let tapped = -1; // the rocket the user selected with a tap; a second tap on it follows the link
  function select(index: number, byTap = false) {
    if (!byTap) {
      tapped = -1;
    }
    if (index === selRef.current || index < 0 || index >= links.length) {
      return;
    }
    selRef.current = index;
    setSel(index);
    mark();
  }

  // Lift and dim: the rocket under the mouse, else the one with keyboard focus.
  let hot = -1;
  let kb = -1;
  let shown = -1;
  function engage() {
    const index = hot > -1 ? hot : kb;
    if (index !== shown) {
      if (shown > -1) {
        links[shown].classList.remove("is-hot");
      }
      shown = index;
      if (index > -1) {
        links[index].classList.add("is-hot");
      }
    }
    view?.classList.toggle("is-engaged", index > -1);
    mark();
  }

  /* ---------- Marker: one 3px bar on the baseline that slides between rockets ----------
     It sits under the rocket being pointed at or keyboard-focused, else under the selected one, and
     slides there (transform only, lineup.css). Layout changes place it without sliding. */
  let markX: number | null = null;
  let markW: number | null = null;
  function mark(instant = false) {
    if (marker == null) {
      return;
    }
    const index = hot > -1 ? hot : kb > -1 ? kb : selRef.current;
    const item = links[index]?.parentElement;
    if (item == null) {
      return;
    }
    const x = item.offsetLeft + 6;
    const w = Math.max(0, item.offsetWidth - 12);
    if (x === markX && w === markW) {
      return;
    }
    const jump = instant || markX === null;
    if (jump) {
      marker.classList.add("is-instant");
    }
    marker.style.width = `${String(w)}px`;
    marker.style.transform = `translate3d(${String(x)}px,0,0)`;
    markX = x;
    markW = w;
    if (jump) {
      void marker.offsetWidth; // commit the position before transitions come back
      marker.classList.remove("is-instant");
    }
  }
  function indexOf(element: EventTarget | null) {
    const b =
      element instanceof Element
        ? element.closest<HTMLElement>("[data-lineup-rocket]")
        : null;
    return b === null ? -1 : Number(b.dataset.i);
  }

  /* ---------- Mouse: hover intent ---------- */
  let intent = 0;
  let trail: { x: number; y: number; t: number }[] = [];
  let lastMove = 0;

  // True while the pointer's recent path, extended, runs into the panel: the reader is on the way to it.
  function headingToPanel() {
    if (trail.length < 2 || card == null) {
      return false;
    }
    const a = trail[0];
    const b = trail.at(-1) ?? a;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (dx * dx + dy * dy < 16) {
      return false;
    }
    const r = card.getBoundingClientRect();
    const box = [r.left - 24, r.right + 24, r.top - 24, r.bottom + 24];
    let t0 = 0;
    let t1 = Infinity;
    const p = [b.x, b.y];
    const d = [dx, dy];
    for (let k = 0; k < 2; k++) {
      const lo = box[k * 2];
      const hi = box[k * 2 + 1];
      if (d[k] === 0) {
        if (p[k] < lo || p[k] > hi) {
          return false;
        }
      } else {
        const ta = (lo - p[k]) / d[k];
        const tb = (hi - p[k]) / d[k];
        t0 = Math.max(t0, Math.min(ta, tb));
        t1 = Math.min(t1, Math.max(ta, tb));
      }
    }
    return t1 >= t0;
  }
  function settle() {
    intent = 0;
    if (hot < 0) {
      return;
    }
    if (performance.now() - lastMove < 150 && headingToPanel()) {
      intent = scope.timeout(settle, 60); // still travelling towards the panel: wait until it rests
      return;
    }
    select(hot);
  }
  function onPointer(event_: Event) {
    const pointer = event_ as PointerEvent;
    if (pointer.pointerType !== "mouse") {
      return;
    }
    const t = performance.now();
    trail.push({ x: pointer.clientX, y: pointer.clientY, t });
    while (trail.length > 2 && t - trail[0].t > 120) {
      trail.shift();
    }
    if (pointer.type === "pointermove") {
      lastMove = t;
    }
    const index = indexOf(pointer.target);
    if (index === hot) {
      return;
    }
    hot = index;
    engage();
    if (intent) {
      scope.clear(intent);
    }
    intent = index > -1 ? scope.timeout(settle, HOVER_REST) : 0;
  }
  on(list, "pointerover", onPointer);
  on(list, "pointermove", onPointer);
  on(list, "pointerleave", (event) => {
    if ((event as PointerEvent).pointerType !== "mouse") {
      return;
    }
    if (intent) {
      scope.clear(intent);
    }
    intent = 0;
    trail = [];
    hot = -1;
    engage();
  });

  /* ---------- Touch: first tap selects, second tap on the same rocket follows the link ---------- */
  let lastPointer = "";
  on(
    list,
    "pointerdown",
    (event) => {
      lastPointer = (event as PointerEvent).pointerType;
    },
    { passive: true },
  );
  on(list, "click", (event_) => {
    const click = event_ as MouseEvent & { pointerType?: string };
    const index = indexOf(click.target);
    if (index < 0 || click.detail === 0) {
      return;
    } // Enter, or an activation from assistive tech: follow the link
    const type =
      click.pointerType === undefined || click.pointerType === ""
        ? lastPointer
        : click.pointerType;
    if (type === "") {
      return;
    }
    if (type === "mouse") {
      // Hover selects after a short rest, so a normal click lands on the selected rocket and opens
      // it. A click that beats the rest only selects: the reader sees the details before leaving.
      if (index === selRef.current) {
        return;
      }
      click.preventDefault();
      if (intent) {
        scope.clear(intent);
      }
      intent = 0;
      select(index);
      return;
    }
    if (tapped === index) {
      return;
    }
    click.preventDefault();
    select(index, true);
    tapped = index;
    // Wait for the panel to show the tapped rocket before measuring it.
    scope.frame(() => {
      showReadout(index);
    });
  });

  // After a tap, make sure the figures are on screen with the tapped rocket's label: scroll the page
  // by the smallest amount that does it, and never so far that the label leaves the screen.
  function showReadout(index: number) {
    const specs = card?.querySelector("[data-lineup-specs]");
    const label = links[index].querySelector("[data-lineup-label]");
    if (specs == null || label == null) {
      return;
    }
    const vh = window.visualViewport?.height ?? window.innerHeight;
    const need = specs.getBoundingClientRect().bottom + 12 - vh;
    const room = label.getBoundingClientRect().top - navHeight() - 8;
    const dy = Math.min(need, room);
    if (dy > 1) {
      window.scrollBy({
        top: dy,
        left: 0,
        behavior: reduced() ? "auto" : "smooth",
      });
    }
  }

  /* ---------- Keyboard ---------- */
  on(list, "focusin", (event) => {
    const index = indexOf(event.target);
    if (index < 0 || !focusVisible(links[index])) {
      return;
    } // a pointer focus (mouse down, tap) is handled above
    // The latest input wins: a key press takes over from a mouse resting on another rocket, so the
    // lift, the marker and the panel agree; the next mouse move takes them back.
    if (intent) {
      scope.clear(intent);
    }
    intent = 0;
    hot = -1;
    kb = index;
    view.classList.add("is-kb");
    select(index);
    engage();
  });
  on(list, "focusout", (event) => {
    const related = (event as FocusEvent).relatedTarget;
    if (related instanceof Node && list.contains(related)) {
      return;
    }
    kb = -1;
    view.classList.remove("is-kb");
    engage();
  });
  on(list, "keydown", (event_) => {
    const keyEvent = event_ as KeyboardEvent;
    const index = indexOf(keyEvent.target);
    if (
      index < 0 ||
      keyEvent.altKey ||
      keyEvent.ctrlKey ||
      keyEvent.metaKey ||
      keyEvent.shiftKey
    ) {
      return;
    }
    let index_ = -1;
    switch (keyEvent.key) {
      case "ArrowRight": {
        index_ = Math.min(N - 1, index + 1);
        break;
      }
      case "ArrowLeft": {
        index_ = Math.max(0, index - 1);
        break;
      }
      case "Home": {
        index_ = 0;
        break;
      }
      case "End": {
        index_ = N - 1;
        break;
      }
      default:
    }
    if (index_ < 0) {
      return;
    }
    keyEvent.preventDefault();
    if (index_ !== index) {
      links[index_].focus();
    }
  });

  /* ---------- Layout that depends on measured sizes ---------- */
  let colW = 0;
  let peek = 0;
  const MIN_COL = 48; // phone columns: room for "[year]", and for the R8 note clear of R7

  // Phones: whole-pixel columns, sized so the visible part of the row holds fitN whole columns plus
  // about half of one more. That half column is the "peek": at the end of the row it shows part of
  // the rocket before the first whole one (under the left fade), so the reader can tell the row goes
  // on. Snap points are whole columns apart and leave the peek free at the left, so the end of the
  // row is itself a snap point.
  function fitColumns() {
    if (track == null || scroller == null || ruler == null || list == null) {
      return;
    }
    const pad = Number.parseFloat(getComputedStyle(track).paddingRight) || 0;
    const room = scroller.clientWidth - ruler.offsetWidth - pad;
    if (N * 44 <= room || room <= 0) {
      if (colW) {
        list.style.removeProperty("--lineup-col");
        scroller.style.removeProperty("scroll-padding-left");
      }
      colW = 0;
      peek = 0;
      return;
    }
    const fitN = Math.max(1, Math.floor(room / MIN_COL - 0.5));
    colW = Math.floor(room / (fitN + 0.5));
    peek = room - fitN * colW;
    list.style.setProperty("--lineup-col", `${String(colW)}px`);
    scroller.style.scrollPaddingLeft = `${String(ruler.offsetWidth + peek)}px`;
  }

  // Notes sit just above their figure (4 to 8px over the nose, never with a metre line in that gap)
  // and inside the row, at least 8px clear of the figures beside them. A metre line that must cross
  // a note runs behind its paper backing, well away from its edges.
  const NOTE_GAP = 8;
  function placeNotes() {
    if (scale == null || track == null) {
      return;
    }
    const unit = (scale.getBoundingClientRect().height - 1) / (RULER_MM / 100); // px per 100 mm
    const stepPx = unit * 10;
    if (!(stepPx > 0)) {
      return;
    }
    const lines: number[] = [];
    for (let line = 1; line * stepPx <= (RULER_MM / 100) * unit + 0.5; line++) {
      lines.push(line * stepPx);
    }
    const tr = track.getBoundingClientRect();
    for (const note of notes) {
      const link = note.closest<HTMLElement>("[data-lineup-rocket]");
      const index = Number(link?.dataset.i);
      const fig = note.parentElement?.querySelector<HTMLElement>(
        ".lineup-rocket__fig",
      );
      const figH = fig?.offsetHeight ?? 0;
      const h = note.offsetHeight;
      const lift = figH > 0 ? 8 : 0; // a note above a rocket rises 8px with the hover lift
      const lo = figH > 0 ? Math.ceil(figH) + 2 : 5;
      const hi = figH > 0 ? Math.floor(figH) + 8 : 9;
      let best = figH > 0 ? Math.ceil(figH) + 4 : 5;
      let bestScore = -Infinity;
      for (let b = lo; b <= hi; b++) {
        let score = b < figH + 4 ? 6 : Infinity; // 4px over the nose unless a line forces it lower
        for (const y of lines) {
          // the line covers y .. y + 1 above the baseline
          if (y + 1 > figH && y < b) {
            score = -Infinity; // a line between nose and note
            break;
          }
          for (let s = 0; s <= lift; s += 8) {
            let d = Math.min(
              Math.abs(y - (b + s)),
              Math.abs(y + 1 - (b + s + h)),
            );
            if (y + 1 <= b + s - NOTE_CLEAR || y >= b + s + h + NOTE_CLEAR) {
              d = Math.max(d, 99);
            } // clear of the note
            score = Math.min(score, d);
          }
        }
        if (score > bestScore + 0.5) {
          best = b;
          bestScore = score;
        }
      }
      note.style.bottom = `${String(Math.round(best))}px`;

      // Sideways: centred on its column, inside the row, and NOTE_GAP clear of a neighbour's figure
      // wherever that figure reaches the note's height.
      note.style.removeProperty("--lineup-nx");
      const nr = note.getBoundingClientRect();
      const minX = tr.left - nr.left; // shift bounds that keep the note inside the row
      const maxX = tr.right - nr.right;
      let lowX = minX;
      let highX = maxX;
      for (let o = index - 1; o <= index + 1; o += 2) {
        if (o < 0 || o >= links.length) {
          continue;
        }
        const other = links[o].querySelector<HTMLElement>(
          ".lineup-rocket__fig",
        );
        if (
          other === null ||
          other.offsetHeight === 0 ||
          other.offsetHeight + 8 <= best
        ) {
          continue;
        }
        const or = other.getBoundingClientRect();
        if (o < index) {
          lowX = Math.max(lowX, or.right + NOTE_GAP - nr.left);
        } else {
          highX = Math.min(highX, or.left - NOTE_GAP - nr.right);
        }
      }
      const shift =
        lowX <= highX
          ? Math.min(Math.max(0, Math.ceil(lowX)), Math.floor(highX))
          : Math.round(Math.min(Math.max((lowX + highX) / 2, minX), maxX));
      if (shift) {
        note.style.setProperty("--lineup-nx", `${String(shift)}px`);
      }
    }
  }

  // Reserve the name block for the longest name at the current width.
  function reserveName() {
    if (panel == null) {
      return;
    }
    let max = 0;
    for (const element of panel.querySelectorAll(
      "[data-lineup-sizer] [data-lineup-name]",
    )) {
      max = Math.max(max, element.getBoundingClientRect().height);
    }
    const v = `${String(Math.ceil(max))}px`;
    if (panel.style.getPropertyValue("--lineup-name-h") !== v) {
      panel.style.setProperty("--lineup-name-h", v);
    }
  }

  // Edge cues while the lineup overflows (phones).
  function edges() {
    if (scroller == null || ruler == null || view == null) {
      return;
    }
    const x = scroller.scrollLeft;
    const w = scroller.clientWidth;
    const last = links[N - 1].parentElement;
    if (last === null) {
      return;
    }
    const end = ruler.offsetWidth + last.offsetLeft + last.offsetWidth; // right edge of the last column
    view.classList.toggle("has-more-start", x > 1);
    view.classList.toggle("has-more-end", end > x + w + 1);
  }

  // Desktop: "All rockets" stands on the label row, unless that leaves it far below the panel's own
  // link (very tall screens). Then it stands on the baseline instead, so the two links stay close.
  const allButton = section.querySelector<HTMLElement>("[data-lineup-all]");
  const wide = window.matchMedia("(min-width: 1280px)");
  function placeAll() {
    if (allButton == null || base == null) {
      return;
    }
    allButton.style.removeProperty("margin-bottom");
    if (!wide.matches) {
      return;
    }
    // Measured from the link's 44px row (the card foot), not the link's own shorter box.
    const foot = card?.querySelector("[data-lineup-foot]");
    if (foot == null) {
      return;
    }
    const gap =
      allButton.getBoundingClientRect().top -
      foot.getBoundingClientRect().bottom;
    if (gap <= 56) {
      return;
    }
    let up =
      allButton.getBoundingClientRect().bottom -
      base.getBoundingClientRect().top;
    if (gap - up < 24) {
      up = gap - 40;
    }
    allButton.style.marginBottom = `${String(Math.round(up))}px`;
  }

  let queued = false;
  function layout() {
    if (scroller == null) {
      return;
    }
    queued = false;
    const before = colW;
    const beforePeek = peek;
    const atEnd =
      before !== 0 &&
      scroller.scrollLeft >= scroller.scrollWidth - scroller.clientWidth - 1;
    const at =
      before === 0
        ? 0
        : Math.round((scroller.scrollLeft + beforePeek) / before);
    fitColumns();
    if (
      before !== 0 &&
      colW !== 0 &&
      (colW !== before || peek !== beforePeek)
    ) {
      // keep whole columns after a resize
      scroller.scrollLeft = atEnd
        ? scroller.scrollWidth
        : Math.max(0, at * colW - peek);
    }
    placeNotes();
    reserveName();
    placeAll();
    edges();
    mark(true);
  }
  function queueLayout() {
    if (queued) {
      return;
    }
    queued = true;
    scope.frame(layout);
  }
  let edgeQueued = false;
  on(
    scroller,
    "scroll",
    () => {
      if (edgeQueued) {
        return;
      }
      edgeQueued = true;
      scope.frame(() => {
        edgeQueued = false;
        edges();
      });
    },
    { passive: true },
  );
  const ro = new ResizeObserver(queueLayout);
  ro.observe(scroller);
  ro.observe(panel);
  scope.add(() => {
    ro.disconnect();
  });
  void document.fonts.ready.then(() => {
    if (scope.alive) {
      queueLayout();
    }
  });

  layout();
  // When the row overflows, open at its end: R8, R7 and the selected R6 are in view as whole
  // columns, and half of the column before them shows under the left fade, so the row clearly
  // starts further left.
  if (colW) {
    scroller.scrollLeft = scroller.scrollWidth;
    edges();
  }

  /* ---------- Rise once: never leave the chart on screen without its rockets ---------- */
  let risen = false;
  let unwatch: (() => void) | null = null;
  function rise(quick = false) {
    if (risen || list == null) {
      return;
    }
    risen = true;
    unwatch?.();
    const imgs = [...list.querySelectorAll("img")];
    let pending = 0;
    let done = false;
    const go = () => {
      if (done || !scope.alive) {
        return;
      }
      done = true;
      view?.classList.add("is-in");
    };
    const settleImg = () => {
      if (--pending <= 0) {
        go();
      }
    };
    for (const img of imgs) {
      img.loading = "eager"; // clipped images would otherwise wait for the reveal they are part of
      pending++;
      // Decoded before the rise starts, so no rocket pops in halfway up.
      img.decode().then(settleImg, settleImg);
    }
    if (pending === 0) {
      go();
    } else {
      scope.timeout(go, quick ? 80 : 600);
    } // keyboard: the rockets must be up within a second
  }

  function baselineOnScreen() {
    if (base == null) {
      return false;
    }
    const y = base.getBoundingClientRect().top;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    return y + 1 > 0 && y < vh;
  }

  if (reduced()) {
    rise();
  } else {
    // Rockets are hidden only from here on, after everything above has run, so an error earlier
    // leaves them visible.
    // - While scrolling in, the rise starts when the 0 m line is at least 15% of the screen above
    //   its bottom edge, so the whole rise happens where it can be seen.
    // - When scrolling stops (or the screen is resized) with any part of the 0 m line on screen, it
    //   rises.
    // - When keyboard focus enters the row, it rises at once.
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          rise();
        }
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0 },
    );
    view.classList.add("is-armed");
    io.observe(base);

    let idle = 0;
    const check = () => {
      idle = 0;
      if (baselineOnScreen()) {
        rise();
      }
    };
    const watchAc = new AbortController();
    const onScroll = () => {
      if (idle) {
        scope.clear(idle);
      }
      idle = scope.timeout(check, 150);
    };
    const options = { passive: true, signal: watchAc.signal };
    window.addEventListener("scroll", onScroll, options);
    window.addEventListener("resize", onScroll, options);
    list.addEventListener(
      "focusin",
      () => {
        rise(true);
      },
      { signal: watchAc.signal },
    );
    unwatch = () => {
      io.disconnect();
      if (idle) {
        scope.clear(idle);
      }
      watchAc.abort();
    };
    scope.add(() => {
      unwatch?.();
    });

    // Safety net: shortly after load, and 1.5s after it, rise if the baseline is on screen.
    const failsafe = () => {
      scope.timeout(check, 150);
      scope.timeout(check, 1500);
    };
    if (document.readyState === "complete") {
      failsafe();
    } else {
      on(window, "load", failsafe, { once: true });
    }
  }

  return () => {
    scope.dispose();
    view.classList.remove("is-in", "is-armed", "is-engaged", "is-kb");
    for (const link of links) {
      link.classList.remove("is-hot");
    }
  };
}
