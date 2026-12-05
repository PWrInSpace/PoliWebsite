"use client";

import { clsx } from "clsx";
import { Fragment, useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

import { projects, rockets } from "@/data/home";
import { createScope, noop, onFrame } from "@/lib/home/motion";

import { ArrowIcon } from "./primitives";

/* ---------- Content model ---------- */

interface Spec {
  label: string;
  value: string | number | null;
  unit: string | null;
  accent?: boolean;
  exact?: boolean;
  about?: boolean;
  todo?: string;
}

interface Item {
  slug: string;
  label: string;
  big: string;
  small: string;
  summary: string;
  result: string | null;
  image: string | null;
  lengthMm: number | null;
  emptyText: string;
  specsText: boolean;
  specs: Spec[];
}

// Presentation only: natural pixel sizes and alt text. Content stays in data/home.ts.
// Rocket cutouts are drawn to one shared scale (px per mm). "vis" is the first and last opaque row
// of the vertical PNG, so the visible tail and nose land on the ruler exactly.
type Media =
  | { kind: "rocket"; w: number; h: number; vis: [number, number]; alt: string }
  | {
      kind: "cutout";
      w: number;
      h: number;
      cap: number;
      scale: number;
      alt: string;
    }
  // nose: the rocket's nose tip in source pixels. The photo is placed so the nose sits clear of the
  // card title (wide card) or just inside the top of the plate (stacked card).
  | {
      kind: "photo";
      w: number;
      h: number;
      nose: [number, number];
      alt: string;
    };

const MEDIA: Record<string, Media | undefined> = {
  r7: {
    kind: "rocket",
    w: 274,
    h: 2023,
    vis: [30, 2001],
    alt: "R7 Together rocket, side view",
  },
  r6: {
    kind: "rocket",
    w: 67,
    h: 500,
    vis: [6, 488],
    alt: "R6 Aether rocket, side view",
  },
  nova: {
    kind: "cutout",
    w: 381,
    h: 756,
    cap: 756,
    scale: 0.8,
    alt: "CAD render of the NOVA engine",
  },
  celestia: {
    kind: "photo",
    w: 1170,
    h: 1741,
    nose: [432, 900],
    alt: "A rocket on the Celestia launch rail, with team members at the pad",
  },
};
// R6 is the limit of the shared scale: its 483 visible px stand for 3,840 mm, so it is never drawn
// above its own pixels. The ruler spans the longest rocket on show (R7, 4,580 mm).
const MM_MAX = 483 / 3840;
const RULER_MM = 4580;

// R8 has no photo yet. Its stage shows the flight profile from docs/04-content-inventory.md: NOVA
// engine with a burn of about 6 s, target apogee 3,000 m with the drogue there, main parachute at
// about 400 m. Heights are to scale (3,000 m at the top of the plot, 400 m at 13.3%); the horizontal
// axis is schematic. "more" is shown on wide stages; on phones it stays in the accessible text only,
// so every label fits two lines.
const PROFILE = [
  { x: 16.67, y: 52.5, about: true, value: "6 s", label: "NOVA engine burn" },
  {
    x: 50,
    y: 0,
    value: "3,000 m",
    label: "Target apogee",
    more: ", drogue parachute",
  },
  { x: 83.33, y: 86.67, about: true, value: "400 m", label: "Main parachute" },
];

// A qualified figure from the data ("3,600 N max", "~52 kg wet") is shown as written: the number
// large, "~" read as "about", and the unit with its qualifier small.
function figure(spec: Spec, label?: string): Spec {
  const m = label === undefined ? null : /^(~?)([\d.,]+)\s+(.+)$/.exec(label);
  if (m == null) {
    return spec;
  }
  return { ...spec, value: m[2], about: Boolean(m[1]), unit: m[3] };
}

function rocketItem(id: string): Item | null {
  const r = rockets.find((x) => x.id === id);
  if (r == null) {
    return null;
  }
  return {
    slug: id.toLowerCase(),
    label: `${r.id} ${r.name}`,
    big: r.id,
    small: r.name,
    summary: r.summary,
    result: r.result,
    image: r.image,
    lengthMm: r.lengthMm,
    emptyText: `[${r.id} ${r.name} photo to come]`,
    specsText: false,
    specs: [
      // Metres with two decimals, as in the lineup below ("4.58 m"); shown as written.
      {
        label: "Length",
        value: r.lengthMm === null ? null : (r.lengthMm / 1000).toFixed(2),
        unit: "m",
        exact: true,
        todo: "[length to come]",
      },
      figure(
        {
          label: "Thrust",
          value: r.thrustN,
          unit: "N",
          accent: true,
          todo: "[thrust]",
        },
        r.thrustLabel,
      ),
      figure(
        { label: "Mass", value: r.massKg, unit: "kg", todo: "[mass]" },
        r.massLabel,
      ),
      {
        label: "Max velocity",
        value: r.velocityMs,
        unit: "m/s",
        todo: "[velocity]",
      },
    ],
  };
}

function projectItem(id: string): Item | null {
  const p = projects.find((x) => x.id === id);
  if (p == null) {
    return null;
  }
  // "NOVA engine" -> "NOVA" large + "engine": the same title block as "R7 Together".
  const sp = p.name.indexOf(" ");
  return {
    slug: p.id,
    label: p.name,
    big: sp > 0 ? p.name.slice(0, sp) : p.name,
    small: sp > 0 ? p.name.slice(sp + 1) : "",
    summary: `${p.kind ? `${p.kind}. ` : ""}${p.summary}`,
    result: p.result ?? null,
    image: p.image,
    lengthMm: null,
    emptyText: `[${p.name} photo to come]`,
    specsText: true,
    specs: p.specs.map(([label, value]) => {
      // "3,000 N" becomes a number plus a unit, styled like the rocket strips.
      const m = /^([\d.,]+)\s+([^\d\s]+)$/.exec(value);
      return {
        label,
        value: m === null ? value : m[1],
        unit: m === null ? null : m[2],
        accent: p.id === "nova" && label === "Thrust",
      };
    }),
  };
}

// R7 leads (flown, awarded), then R8, R6, NOVA, Celestia.
const ITEMS: Item[] = [
  rocketItem("R7"),
  rocketItem("R8"),
  rocketItem("R6"),
  projectItem("nova"),
  projectItem("celestia"),
].filter((x): x is Item => x !== null);

/* ---------- Rendering ---------- */

// Text that never breaks inside a hyphenated word or a range ("sounding-rocket", "FAR-OUT",
// "3k–15k"), and never leaves a year alone on a line.
function rich(s: string): ReactNode[] {
  const glued = s.replaceAll(/ (\d{4})(?=$|[ ,.)])/g, " $1");
  return glued
    .split(/(\S*[A-Za-z0-9][-–][A-Za-z0-9]\S*)/g)
    .map((part, index) =>
      index % 2 === 1 ? (
        <span key={index} className="whitespace-nowrap">
          {part}
        </span>
      ) : (
        part
      ),
    );
}

// 4580 -> "4,580", 57.16 -> "57.16". One number style on every card.
function number_(v: string | number): string {
  const parts = String(v).replaceAll(",", "").split(".");
  parts[0] = parts[0].replaceAll(/\B(?=(\d{3})+(?!\d))/g, ",");
  return parts.join(".");
}

function About() {
  return (
    <>
      <span aria-hidden="true">~</span>
      <span className="sr-only">about </span>
    </>
  );
}

/* Shared by every card stage. Phones: the stage bleeds to the card edges (the rocket and ruler
   keep the text inset). Above it the card's other parts sit at z-1. */
const STAGE =
  "relative z-0 min-h-0 min-w-0 [grid-area:media] max-[599.98px]:-mx-(--proj-pad)";
const STAGE_MARGIN = "my-3 max-[359.98px]:my-2 min-[900px]:my-4";
/* The image settles 1.04 -> 1 once its card is close to rest, and zooms to 1.03 on hover of the
   active card (fine pointers). */
const ZOOM = clsx(
  "absolute inset-0 grid place-items-center",
  "motion-safe:scale-104 motion-safe:transition-transform motion-safe:duration-(--t-reveal) motion-safe:ease-out motion-safe:in-[.is-here]:scale-100",
  "motion-safe:pointer-fine:group-hover/card:in-[.is-here.is-active]:scale-103 motion-safe:pointer-fine:group-hover/card:in-[.is-here.is-active]:duration-600",
);
const NO_DRAG = "pointer-events-none select-none [-webkit-user-drag:none]";

/* R8: the flight profile in place of a photo. Heights are to scale (3,000 m at the top of the
   plot, 400 m at 13.3%); the horizontal axis is schematic. On phones the labels are short (the
   drogue stays in the accessible text) at 12px, two lines at most. */
function Profile({ it }: { it: Item }) {
  return (
    <div
      className={clsx(
        STAGE,
        STAGE_MARGIN,
        "proj-pool grid [--proj-pool-h:50%] [--proj-pool-k:16%] [--proj-pool-m:6%] [--proj-pool-w:46%]",
      )}
    >
      <div className="grid min-h-0 grid-rows-[minmax(48px,1fr)_auto_auto] pt-3">
        <div className="relative mt-1 min-h-0" aria-hidden="true">
          <svg
            className="absolute inset-0 h-full w-full overflow-visible fill-none [&_path]:[vector-effect:non-scaling-stroke]"
            viewBox="0 0 1000 300"
            preserveAspectRatio="none"
            focusable="false"
          >
            <path
              className="stroke-fg [stroke-width:2.5]"
              d="M40 300Q103.3 217.4 166.7 157.5"
            />
            <path
              className="stroke-[rgba(245,245,242,0.62)] [stroke-width:1.25]"
              d="M166.7 157.5Q333.3 0 500 0"
            />
            <path
              className="stroke-[rgba(245,245,242,0.62)] [stroke-width:1.25] [stroke-dasharray:4_4]"
              d="M500 0Q666.6 0 833.3 260Q845.6 279.3 858 300"
            />
          </svg>
          {PROFILE.map((f) => {
            const pos = {
              "--x": `${String(f.x)}%`,
              "--y": `${String(f.y)}%`,
            } as CSSProperties;
            return (
              <Fragment key={f.label}>
                <span
                  className="absolute top-(--y) bottom-0 left-(--x) border-l border-dotted border-[rgba(245,245,242,0.3)]"
                  style={pos}
                />
                <span
                  className="border-fg bg-hull absolute top-(--y) left-(--x) -mt-[4.5px] -ml-[4.5px] size-[9px] border"
                  style={pos}
                />
              </Fragment>
            );
          })}
        </div>
        {/* The ground line, with each event under its own marker. */}
        <dl className="grid grid-cols-3 border-t border-[rgba(245,245,242,0.34)]">
          {PROFILE.map((f) => (
            <div
              key={f.label}
              className="flex flex-col-reverse items-center justify-end gap-0.5 px-1.5 pt-3 text-center max-[599.98px]:pt-2.5"
              data-proj-text
            >
              <dt className="text-mute text-[13px] leading-[1.35] font-medium tracking-[0.01em] text-balance max-[599.98px]:text-[12px]">
                {f.label}
                {f.more === undefined ? null : (
                  <span className="max-[599.98px]:sr-only">{f.more}</span>
                )}
              </dt>
              <dd className="text-[clamp(17px,1.7vw,26px)] leading-[1.15] font-semibold tracking-[-0.02em] whitespace-nowrap tabular-nums">
                {f.about === true ? <About /> : null}
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-fg mt-3.5 text-center text-[13px] leading-[1.4] font-medium tracking-[0.01em] max-[599.98px]:mt-2.5">
          <span className="text-mute" data-proj-text>
            {it.emptyText}
          </span>
        </p>
      </div>
    </div>
  );
}

function CardMedia({ it }: { it: Item }) {
  const m = MEDIA[it.slug];
  if (it.image === null || m === undefined) {
    if (it.slug === "r8") {
      return <Profile it={it} />;
    }
    // Any other card without an image: one quiet line on the stage.
    return (
      <div
        className={clsx(
          STAGE,
          STAGE_MARGIN,
          "proj-pool grid place-items-center p-4 [--proj-pool-h:50%] [--proj-pool-k:28%] [--proj-pool-m:9%] [--proj-pool-w:50%]",
        )}
      >
        <p className="text-mute text-center text-[15px] leading-[1.4]">
          {it.emptyText}
        </p>
      </div>
    );
  }
  const { alt } = m;
  const common = {
    src: it.image,
    width: m.w,
    height: m.h,
    loading: "lazy",
    decoding: "async",
    draggable: false,
  } as const;

  if (m.kind === "rocket" && it.lengthMm !== null) {
    const tail = (m.h - 1 - m.vis[1]) / m.h;
    const k = m.h / (m.vis[1] - m.vis[0] + 1);
    const style = {
      "--mm": it.lengthMm,
      "--k": k.toFixed(4),
      "--tail": tail.toFixed(4),
      "--ar": (m.w / m.h).toFixed(4),
    } as CSSProperties;
    const ticks: ReactNode[] = [];
    for (let mtr = 0; mtr * 1000 <= RULER_MM; mtr++) {
      ticks.push(
        <span
          key={mtr}
          className="text-mute absolute top-3 left-[calc(var(--m)*1000*var(--proj-mm,0.12px))] -translate-x-[0.5ch] text-[12px] leading-none font-medium tracking-[0.01em] whitespace-nowrap tabular-nums"
          style={{ "--m": mtr } as CSSProperties}
        >
          {mtr}
          {mtr * 1000 + 1000 > RULER_MM ? " m" : ""}
        </span>,
      );
    }
    // R6 exists only as a 67x500 cutout and is drawn at exactly 1:1 on wide screens, so it is never
    // scaled; its hover response is the light pool brightening instead.
    const isR6 = it.slug === "r6";
    return (
      <div
        className={clsx(
          STAGE,
          STAGE_MARGIN,
          // the pool is sized to the drawn rocket (its ruler length), not to the card
          "proj-pool [--proj-pool-h:min(46%,150px)] [--proj-pool-k:30%] [--proj-pool-m:10%]",
          isR6
            ? "[--proj-pool-w:calc(3840*var(--proj-mm,0.12px)*0.62+40px)]"
            : "[--proj-pool-w:calc(4580*var(--proj-mm,0.12px)*0.62+40px)]",
          "before:proj-glow before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:content-['']",
          "before:transition-opacity before:duration-600 before:ease-out motion-reduce:before:transition-none",
          isR6 &&
            "pointer-fine:group-hover/card:in-[.is-here.is-active]:before:opacity-100",
        )}
      >
        <div
          className={isR6 ? "absolute inset-0 grid place-items-center" : ZOOM}
        >
          {/* Rockets to one scale: the ruler (4,580 mm, the longest rocket shown) fits the text
              column. Each rocket's visible tail sits on the ruler's 0; full image length = real
              length x scale x (image height / visible height). */}
          <div className="relative w-[calc(4580*var(--proj-mm,0.12px))]">
            <div
              className="relative ml-[calc(-1*var(--tail)*var(--len))] h-[calc(var(--len)*var(--ar))] w-(--len) [--len:calc(var(--mm)*var(--proj-mm,0.12px)*var(--k))]"
              style={style}
            >
              <img
                className={clsx(
                  "absolute top-1/2 left-1/2 h-(--len) w-[calc(var(--len)*var(--ar))] max-w-none -translate-1/2 rotate-90",
                  NO_DRAG,
                )}
                alt={alt}
                {...common}
              />
            </div>
            <div
              className="proj-ruler relative mt-3.5 h-7 border-t border-[rgba(245,245,242,0.34)]"
              aria-hidden="true"
            >
              {ticks}
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (m.kind === "photo") {
    // Celestia. Stacked card: a full-width plate between the text and the specs, so no text ever
    // sits on it. From 900px: full-bleed behind the content, under two scrims. --proj-photo-y comes
    // from the script (the rocket's nose); the fallbacks suit the first paint.
    return (
      <div
        className={clsx(
          STAGE,
          "-mx-(--proj-pad) my-3 overflow-clip max-[359.98px]:my-2",
          "min-[900px]:absolute min-[900px]:inset-0 min-[900px]:m-0 min-[900px]:[grid-area:auto]",
          "min-[900px]:after:proj-photo-scrim min-[900px]:after:absolute min-[900px]:after:inset-0 min-[900px]:after:content-['']",
        )}
        data-proj-photo-media
      >
        <div className={ZOOM}>
          <img
            className={clsx(
              "absolute inset-0 h-full w-full object-cover",
              "[object-position:40%_var(--proj-photo-y,84%)] min-[600px]:max-[899.98px]:[object-position:40%_var(--proj-photo-y,74%)] min-[900px]:[object-position:50%_var(--proj-photo-y,68%)]",
              NO_DRAG,
            )}
            alt={alt}
            data-proj-photo
            {...common}
          />
        </div>
      </div>
    );
  }
  // Cutout (NOVA): the vertical PNG is turned 90deg; --cap is the source's long side, so nothing is
  // drawn above its own pixels.
  const scale = m.kind === "cutout" ? m.scale : 0.86;
  const cap = m.kind === "cutout" ? m.cap : m.h;
  const style = {
    "--ar": ((m.h / m.w) * scale).toFixed(3),
    "--cap": `${String(cap)}px`,
  } as CSSProperties;
  return (
    <div
      className={clsx(
        STAGE,
        STAGE_MARGIN,
        "proj-pool [container-type:size] [--proj-pool-h:50%] [--proj-pool-k:18%] [--proj-pool-m:7%] [--proj-pool-w:min(40%,360px)]",
      )}
    >
      <div className={ZOOM}>
        <img
          className={clsx(
            "absolute top-1/2 left-1/2 h-[min(96cqw,calc(100cqh*var(--ar)),var(--cap,4000px))] w-auto max-w-none -translate-1/2 rotate-90",
            NO_DRAG,
          )}
          style={style}
          alt={alt}
          {...common}
        />
      </div>
    </div>
  );
}

// Newest result first: parts are ordered by the year they name, latest on the left. From 900px the
// chips share the foot row with the link (chips from the left, the link on the right).
function Results({ result }: { result: string | null }) {
  if (result === null || result === "") {
    return null;
  }
  const parts = result
    .split(" · ")
    .map((text, index) => {
      const y = /(\d{4})\s*$/.exec(text);
      return { text, year: y === null ? 0 : Number(y[1]), i: index };
    })
    .toSorted((a, b) => b.year - a.year || a.i - b.i);
  return (
    <ul
      className="relative z-1 mt-1 flex flex-wrap gap-2 [grid-area:results] min-[900px]:mt-0 min-[900px]:self-end min-[900px]:pr-44 min-[900px]:[grid-area:foot]"
      aria-label="Competition results"
      data-proj-results
    >
      {parts.map((p) => (
        <li
          key={p.text}
          className="text-small inline-flex min-h-7 items-center rounded-[2px] border border-[color-mix(in_srgb,var(--fg)_42%,transparent)] px-2.5 py-1 leading-[1.3] max-[359.98px]:min-h-6 max-[359.98px]:px-2 max-[359.98px]:py-[3px] max-[359.98px]:text-[12px]"
          data-proj-text
        >
          <span>{rich(p.text)}</span>
        </li>
      ))}
    </ul>
  );
}

/*
  Spec strip: label above value, cells divided by hairlines; the script equalises strip heights per
  kind, so strips of one kind start at the same y. One figure style on every card (every number is
  drawn at the same size and weight); words are drawn smaller.
  - Rocket strips: 2 x 2 below 900px, four equal cells in one row from 900px.
  - Text strips (NOVA, Celestia): label and value side by side, one row each (stacked on phones);
    from 900px one row of three cells sized to their words, each a two-row subgrid of the strip, so
    labels share one baseline and values another. An empty strut at the figure size gives word
    values the figures' line box.
*/
const SPEC_CELL_NUM = clsx(
  "min-w-0 border-line border-l py-3 pr-2 pl-4 max-[599.98px]:py-2.5 max-[599.98px]:pr-0",
  "max-[899.98px]:odd:border-l-0 max-[899.98px]:odd:pl-0 max-[899.98px]:nth-[n+3]:border-t",
  "min-[900px]:pt-4 min-[900px]:pr-3 min-[900px]:pb-0 min-[900px]:pl-4 min-[900px]:first:border-l-0 min-[900px]:first:pl-0",
);
const SPEC_CELL_TEXT = clsx(
  "grid min-w-0 grid-cols-[minmax(112px,0.42fr)_minmax(0,1fr)] items-baseline gap-x-4 border-line py-3 not-first:border-t",
  "max-[599.98px]:grid-cols-1 max-[599.98px]:gap-y-0.5 max-[599.98px]:py-[9px] max-[359.98px]:py-2",
  "min-[900px]:row-span-2 min-[900px]:grid-cols-1 min-[900px]:grid-rows-subgrid min-[900px]:border-l min-[900px]:pt-4 min-[900px]:pr-6 min-[900px]:pb-0 min-[900px]:pl-4",
  "min-[900px]:not-first:border-t-0 min-[900px]:first:border-l-0 min-[900px]:first:pl-0",
);
/* Weight and tracking are set per value (a missing value is drawn lighter), never twice. */
const FIGURE =
  "block text-[clamp(28px,2.5vw,36px)] leading-[1.1] whitespace-nowrap tabular-nums max-[359.98px]:text-[22px]";
const WORD = clsx(
  "block text-[18px] leading-[1.25] font-medium tracking-[-0.01em] text-balance whitespace-normal tabular-nums",
  "max-[599.98px]:text-[17px] max-[359.98px]:text-[16px]",
  "min-[900px]:mt-1.5 min-[900px]:text-[clamp(18px,1.5vw,22px)] min-[900px]:whitespace-nowrap",
  "min-[900px]:before:text-[clamp(28px,2.5vw,36px)] min-[900px]:before:leading-[1.1] min-[900px]:before:content-['']",
);

function Specs({ it }: { it: Item }) {
  const text = it.specsText;
  return (
    <dl
      className={clsx(
        "border-line relative z-1 mt-4 grid content-start border-t [grid-area:specs] max-[599.98px]:mt-3 min-[900px]:mt-5",
        text
          ? "grid-cols-1 min-[900px]:grid-cols-[minmax(max-content,1fr)_minmax(max-content,1fr)_minmax(max-content,2fr)] min-[900px]:grid-rows-[auto_auto] min-[900px]:max-[1023.98px]:grid-cols-[minmax(max-content,1fr)_minmax(max-content,1fr)_minmax(0,2fr)]"
          : "grid-cols-2 min-[900px]:grid-cols-4",
      )}
      data-proj-specs={text ? "text" : "num"}
    >
      {it.specs.map((s, index) => {
        const missing = s.value === null;
        const isNumber = !missing && /^[\d.,]+$/.test(String(s.value));
        const last = index === it.specs.length - 1;
        const value = clsx(
          text && !isNumber
            ? clsx(
                WORD,
                // 900-1023px: the last cell takes what is left and its value wraps
                last && "min-[900px]:max-[1023.98px]:whitespace-normal",
              )
            : clsx(
                FIGURE,
                text ? "min-[900px]:mt-1.5" : "mt-1.5",
                missing
                  ? "font-normal tracking-[-0.02em]"
                  : "font-semibold tracking-[-0.03em]",
              ),
          missing && "text-mute",
          !missing && s.accent === true && "text-accent",
        );
        return (
          <div
            key={s.label}
            className={text ? SPEC_CELL_TEXT : SPEC_CELL_NUM}
            data-proj-text
          >
            <dt className="text-small text-mute block">{s.label}</dt>
            <dd className={value}>
              {missing ? (
                // a missing value keeps the number's line box, so the strip keeps its height
                <span className="proj-narrow-cell:text-[0.6em] text-[0.84em]">
                  {s.todo}
                </span>
              ) : (
                <>
                  {s.about === true ? <About /> : null}
                  {s.exact === true
                    ? String(s.value)
                    : isNumber
                      ? number_(s.value ?? "")
                      : rich(String(s.value))}
                  {s.unit === null ? null : (
                    <span className="text-mute ml-1 text-[14px] font-medium tracking-normal max-[359.98px]:ml-[3px] max-[359.98px]:text-[13px]">
                      {s.unit}
                    </span>
                  )}
                </>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

/* Card rows below 900px: head, summary, the stage (at least 160px; 256px for R8's profile on
   phones; 180px from 600px; 120px under 360px, 166px for Celestia's photo), results, specs, link. */
const CARD_ROWS: Record<string, string> = {
  r8: "max-[599.98px]:grid-rows-[auto_auto_minmax(256px,1fr)_auto_auto_auto] max-[359.98px]:grid-rows-[auto_auto_minmax(120px,1fr)_auto_auto_auto]",
  celestia:
    "max-[359.98px]:grid-rows-[auto_auto_minmax(166px,1fr)_auto_auto_auto]",
};

function ProjectCard({ it }: { it: Item }) {
  return (
    <li
      className={clsx(
        "w-(--proj-card-w) flex-none snap-start",
        "min-[600px]:max-[899.98px]:min-h-[clamp(540px,68vh,720px)] min-[900px]:h-[clamp(520px,72vh,780px)] min-[1600px]:h-[clamp(520px,64vh,700px)]",
      )}
      id={`proj-card-${it.slug}`}
      data-proj-item
    >
      <article
        className={clsx(
          "group/card relative isolate grid h-full overflow-clip p-(--proj-pad)",
          "bg-[radial-gradient(120%_80%_at_50%_50%,var(--hull-2)_0%,var(--hull)_52%,var(--void)_100%)]",
          "grid-cols-1 grid-rows-[auto_auto_minmax(160px,1fr)_auto_auto_auto] [grid-template-areas:'head'_'summary'_'media'_'results'_'specs'_'link']",
          CARD_ROWS[it.slug] ??
            "max-[359.98px]:grid-rows-[auto_auto_minmax(120px,1fr)_auto_auto_auto]",
          "min-[600px]:max-[899.98px]:grid-rows-[auto_auto_minmax(180px,1fr)_auto_auto_auto]",
          // from 900px, the wide card: title and summary side by side, the stage, a foot row with
          // the results and the link, the strip
          "min-[900px]:grid-cols-[minmax(0,1fr)_auto] min-[900px]:grid-rows-[auto_minmax(0,1fr)_auto_auto] min-[900px]:gap-x-8",
          "min-[900px]:[grid-template-areas:'head_summary'_'media_media'_'foot_foot'_'specs_specs']",
          // labels over the photo are a lighter grey, so they keep 4.5:1 on its lighter scrim
          it.slug === "celestia" && "min-[900px]:[--mute:#b4b9c0]",
        )}
        data-theme="dark"
      >
        {/* The script sets one title-row height for all cards, so every stage starts at one y. */}
        <div
          className="relative z-1 min-h-[var(--proj-head-h,0px)] min-w-0 [grid-area:head]"
          data-proj-head
        >
          <h3
            className="flex flex-wrap items-baseline gap-x-4 gap-y-1 max-[359.98px]:gap-x-2.5"
            data-proj-heading
          >
            <span
              className="text-figure tabular-nums max-[359.98px]:text-[36px]"
              data-proj-text
            >
              {it.big}
            </span>{" "}
            <span className="text-h3 text-fg" data-proj-text>
              {it.small}
            </span>
          </h3>
        </div>
        <p
          className="relative z-1 mt-3 max-w-[36ch] leading-normal text-pretty [grid-area:summary] max-[599.98px]:mt-2.5 max-[359.98px]:text-[15px] min-[900px]:mt-1.5 min-[900px]:w-(--proj-sum-w) min-[900px]:max-w-none"
          data-proj-summary
          data-proj-text
        >
          {rich(it.summary)}
        </p>
        <CardMedia it={it} />
        <Results result={it.result} />
        <Specs it={it} />
        <a
          className="link link--arrow relative z-1 mt-5 self-end justify-self-start [grid-area:link] max-[599.98px]:mt-3.5 min-[900px]:mt-0 min-[900px]:justify-self-end min-[900px]:[grid-area:foot]"
          href={`/projects#${it.slug}`}
          data-proj-link
        >
          View project<span className="sr-only">: {it.label}</span>
          <ArrowIcon sized />
        </a>
      </article>
    </li>
  );
}

const FALLBACK = [
  {
    slug: "r7",
    name: "R7 Together",
    text: "Our first bi-liquid rocket, powered by the NOVA engine (ethanol and nitrous oxide).",
  },
  {
    slug: "r8",
    name: "R8 Alcyone",
    text: "Modular bi-liquid rocket with the NOVA engine and two-stage parachute recovery.",
  },
  {
    slug: "r6",
    name: "R6 Aether",
    text: "New recovery and electronics, launched from our Celestia platform.",
  },
  {
    slug: "nova",
    name: "NOVA engine",
    text: "Bi-liquid rocket engine. Funded by FAST 2024 (City of Wrocław and Wrocław Academic Centre).",
  },
  {
    slug: "celestia",
    name: "Celestia platform",
    text: "Integrated sounding-rocket launch platform. Used to launch R6 Aether at EuRoC 2024.",
  },
];

/* Previous / next: the shared icon button, disabled state included. */
const ARROW_BUTTON = "btn-icon";

export function Projects() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (root === null) {
      return;
    }
    return wireProjects(root);
  }, []);

  return (
    <section
      ref={rootRef}
      id="projects"
      className={clsx(
        "py-section",
        // the left edge of the page column, from the section edge; the card width, gap and padding;
        // the width of the card summary column (the header lead hangs on the same line)
        "[--proj-edge:max(var(--gutter),calc((100%-var(--maxw))/2))] [--proj-sum-w:clamp(280px,24vw,400px)]",
        "[--proj-card-w:84vw] [--proj-gap:12px] [--proj-pad:20px] max-[359.98px]:[--proj-pad:16px]",
        "min-[600px]:[--proj-card-w:min(76vw,var(--maxw))] min-[600px]:[--proj-gap:16px] min-[600px]:[--proj-pad:28px] min-[900px]:[--proj-pad:clamp(28px,2.6vw,40px)]",
      )}
      data-theme="light"
      aria-labelledby="proj-title"
    >
      <div className="page-wrap" data-reveal-group>
        {/* Without JS the header shares the fallback list's two columns. */}
        <header className="min-[768px]:no-js:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] min-[768px]:no-js:items-end min-[768px]:no-js:gap-x-8 mb-[clamp(40px,5vw,72px)] grid gap-5 min-[768px]:gap-7">
          <h2 id="proj-title" className="text-h2" data-reveal>
            What we build
          </h2>
          {/* From 900px the lead starts on the card summary's left edge, one shared vertical. */}
          <p
            className={clsx(
              "text-body-l text-fg max-w-[34ch] tracking-[-0.005em] min-[768px]:justify-self-end",
              "min-[900px]:ml-[calc(var(--proj-card-w)-var(--proj-pad)-var(--proj-sum-w))] min-[900px]:max-w-[min(34ch,calc(100%-var(--proj-card-w)+var(--proj-pad)+var(--proj-sum-w)))] min-[900px]:justify-self-start",
              "no-js:ml-0 min-[768px]:no-js:col-[2] min-[768px]:no-js:max-w-[60ch] min-[768px]:no-js:justify-self-start min-[768px]:no-js:text-balance",
            )}
            data-reveal
          >
            Sounding rockets, engines and launch infrastructure, designed and
            made by students.
          </p>
        </header>

        {/* Control row: tabs left, arrows right. */}
        <div
          className="no-js:hidden mb-5 flex items-center justify-between gap-6"
          data-reveal
          data-proj-controls
        >
          {/* The tab row bleeds to the viewport edge on small screens, so it reads as scrollable.
              Rest positions put a tab's left edge one gap in from the box, so the left fade only
              ever covers the gap; the script pads the end to match. */}
          <div
            className={clsx(
              "relative -mr-(--gutter) -ml-1 min-w-0 flex-[1_1_auto] overflow-x-auto overflow-y-hidden overscroll-x-contain min-[600px]:mr-0",
              "snap-x snap-mandatory scroll-pl-7 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
              "[&.is-fade-end]:proj-fade-end [&.is-fade-start]:proj-fade-start [&.is-fade-start.is-fade-end]:proj-fade-both",
            )}
            role="group"
            aria-label="Jump to a project"
            data-proj-tabs
          >
            <ul
              className="flex w-max gap-x-7 gap-y-1 py-1 pr-(--gutter) pl-1 *:snap-start min-[600px]:pr-1"
              data-proj-tablist
            >
              {ITEMS.map((it, index) => (
                <li key={it.slug}>
                  <button
                    className={clsx(
                      "text-mute inline-flex min-h-11 items-center gap-2.5 px-0.5 text-[15px] leading-none font-medium tracking-[-0.005em] whitespace-nowrap select-none",
                      "touch-manipulation [-webkit-tap-highlight-color:transparent] focus-visible:outline-offset-1",
                      "pointer-fine:hover:text-fg aria-[current=true]:text-fg [transition:color_var(--t-hover)_ease,scale_var(--t-hover)_var(--ease-out)] active:scale-97",
                      "before:size-2 before:flex-none before:border before:border-current before:content-['']",
                      "aria-[current=true]:before:border-accent aria-[current=true]:before:bg-accent before:[transition:background-color_var(--t-hover)_ease,border-color_var(--t-hover)_ease]",
                      "motion-reduce:transition-none motion-reduce:before:transition-none motion-reduce:active:scale-100",
                    )}
                    type="button"
                    data-proj-tab={index}
                  >
                    {it.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="hidden flex-none gap-2 min-[600px]:flex">
            <button
              className={ARROW_BUTTON}
              type="button"
              aria-label="Previous project"
              aria-controls="proj-track"
              data-proj-prev
            >
              <ArrowIcon className="-scale-x-100" sized />
            </button>
            <button
              className={ARROW_BUTTON}
              type="button"
              aria-label="Next project"
              aria-controls="proj-track"
              data-proj-next
            >
              <ArrowIcon className="" sized />
            </button>
          </div>
        </div>
      </div>

      {/*
        Track: a native horizontal scroller with snap. A card that slides past the gutter stays
        fully visible and leaves by the section edge. While the mouse drags, and while the release
        glides to its card, snapping is off so the browser does not fight the pointer; card text
        stays selectable (a press there selects instead of dragging).
      */}
      <div
        id="proj-track"
        className={clsx(
          "relative snap-x snap-mandatory scroll-px-(--proj-edge) overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "no-js:hidden [&.is-dragging]:snap-none [&.is-settling]:snap-none",
          "pointer-fine:cursor-grab pointer-fine:select-none pointer-fine:[&.is-dragging]:cursor-grabbing pointer-fine:[&.is-dragging_a]:pointer-events-none",
          "pointer-fine:[&:not(.is-dragging)_[data-proj-text]]:cursor-text pointer-fine:[&:not(.is-dragging)_[data-proj-text]]:select-text",
        )}
        role="group"
        aria-label="Featured projects, scrolls sideways"
        data-proj-track
      >
        {/* The end spacer (100% = the track's width) lets the last card snap with its left edge on
            the gutter like every other card. */}
        <ul
          className="flex w-max gap-(--proj-gap) px-(--proj-edge) pr-[calc(100%-var(--proj-card-w)-var(--proj-edge))]"
          data-proj-list
        >
          {ITEMS.map((it) => (
            <ProjectCard key={it.slug} it={it} />
          ))}
        </ul>
      </div>
      <p className="sr-only" aria-live="polite" data-proj-status />

      <div className="page-wrap">
        {/* Without JavaScript: the five projects as a plain list. */}
        <noscript>
          <ul className="border-line border-b">
            {FALLBACK.map((f) => (
              <li
                key={f.slug}
                className="border-line grid gap-x-8 gap-y-1.5 border-t py-5 min-[768px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] min-[768px]:items-baseline"
              >
                <a
                  className="link link--underlined text-h3 justify-self-start"
                  href={`/projects#${f.slug}`}
                >
                  {f.name}
                </a>
                <p className="text-mute max-w-[60ch] text-pretty">{f.text}</p>
              </li>
            ))}
          </ul>
        </noscript>
      </div>
    </section>
  );
}

/*
  Keeps tabs, arrows, mouse drag, wheel, keyboard and native scroll in sync (js/projects.js). The
  track is a native scroller with CSS scroll-snap; this reads its position, asks it to scroll, and
  paints position-linked state:
  - no card fades or is masked as it slides past the gutter;
  - the image settle (1.04 -> 1) starts only when a card is close to rest.
  Keyboard: the tab row and the card links each use a roving tabindex, so the section costs four
  tab stops (active tab, previous, next, active card link). Arrow keys, Home and End move between
  projects from a tab or from a card link.
*/
function wireProjects(root: HTMLElement): () => void {
  const scope = createScope();
  const { on } = scope;
  const track = root.querySelector<HTMLElement>("[data-proj-track]");
  const list = root.querySelector<HTMLElement>("[data-proj-list]");
  const tabsBox = root.querySelector<HTMLElement>("[data-proj-tabs]");
  const tabList = root.querySelector<HTMLElement>("[data-proj-tablist]");
  const previousButton = root.querySelector<HTMLElement>("[data-proj-prev]");
  const nextButton = root.querySelector<HTMLElement>("[data-proj-next]");
  const status = root.querySelector<HTMLElement>("[data-proj-status]");
  if (track === null || list === null || tabsBox === null || tabList === null) {
    return noop;
  }

  const cards = [...list.children] as HTMLElement[];
  const articles = cards.map((c) => c.firstElementChild as HTMLElement);
  const links = cards.map((c) =>
    c.querySelector<HTMLElement>("[data-proj-link]"),
  );
  const specs = cards.map((c) =>
    c.querySelector<HTMLElement>("[data-proj-specs]"),
  );
  const heads = cards.map((c) =>
    c.querySelector<HTMLElement>("[data-proj-head]"),
  );
  const summaries = cards.map((c) =>
    c.querySelector<HTMLElement>("[data-proj-summary]"),
  );
  const tabs = [...tabList.querySelectorAll<HTMLElement>("[data-proj-tab]")];
  const n = cards.length;
  if (n === 0) {
    return noop;
  }
  let active = -1;
  let goal: number | null = null; // index a programmatic scroll is heading to; null when the user drives
  let announced = 0;
  let idleTimer = 0;
  let frame = 0;
  let drag: {
    id: number;
    x: number;
    left: number;
    moved: boolean;
    from: number;
  } | null = null;
  let swallowClick = false;
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const here: boolean[] = [];

  const behavior = (): ScrollBehavior => (mq.matches ? "auto" : "smooth");
  const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);
  // Every card, the last included, has a snap point with its left edge on the gutter: the list
  // carries an end spacer (its right padding), so no card needs a special case.
  const target = (index: number) =>
    Math.min(cards[index].offsetLeft - cards[0].offsetLeft, maxScroll());
  const clamp = (index: number) => Math.max(0, Math.min(n - 1, index));

  function nearest() {
    const x = track?.scrollLeft ?? 0;
    let best = 0;
    let bestD = Infinity;
    for (let index = 0; index < n; index++) {
      const d = Math.abs(target(index) - x);
      if (d < bestD - 0.5) {
        bestD = d;
        best = index;
      }
    }
    return best;
  }

  // ---------- Position-linked paint: settle the card at rest ----------
  // Cards no longer fade as they slide past the gutter; they stay fully opaque and simply slide out
  // of the section (no mask on the track either).
  function paint() {
    if (track == null) {
      return;
    }
    const x = track.scrollLeft;
    const edge = cards[0].offsetLeft;
    const w = cards[0].offsetWidth || 1;
    const near = Math.min(w * 0.18, 140);
    for (let k = 0; k < n; k++) {
      const left = cards[k].offsetLeft - x;
      const h = Math.abs(left - edge) < near;
      if (h !== here[k]) {
        here[k] = h;
        cards[k].classList.toggle("is-here", h);
      }
    }
  }

  // ---------- Tab row: rest only where no tab is cut at the left edge ----------
  // A stop puts tab k's left edge exactly one gap (the width of the left fade) in from the box, so
  // the previous tab ends at the box edge: tabs are fully visible or fully hidden.
  const TAB_GAP = 28;
  const TAB_FADE_END = 48;
  let tabStops = [0];
  function tabMetrics() {
    if (tabList == null || tabsBox == null) {
      return;
    }
    tabList.style.paddingRight = "";
    const lis = tabs.map((t) => t.parentElement ?? t);
    const cw = tabsBox.clientWidth;
    const basePad =
      Number.parseFloat(getComputedStyle(tabList).paddingRight) || 0;
    const last = lis.at(-1);
    if (last === undefined) {
      return;
    }
    const lastRight = last.offsetLeft + last.offsetWidth;
    tabStops = [0];
    if (lastRight + basePad <= cw + 1) {
      updateTabFade();
      return;
    }
    const need = lastRight + basePad - cw;
    let endStop: number | null = null;
    for (let k = 1; k < lis.length; k++) {
      const s = lis[k].offsetLeft - TAB_GAP;
      if (endStop === null) {
        tabStops.push(s);
      }
      if (endStop === null && s >= need) {
        endStop = s;
      }
    }
    const stop = endStop ?? tabStops.at(-1) ?? 0;
    // Pad the end so the last stop is exactly the end of the scroll range.
    tabList.style.paddingRight = `${String(Math.max(basePad, stop + cw - lastRight))}px`;
    tabStops = tabStops.filter((s) => s <= stop + 0.5);
    updateTabFade();
  }

  function updateTabFade() {
    if (tabsBox == null) {
      return;
    }
    const over = tabsBox.scrollWidth - tabsBox.clientWidth;
    tabsBox.classList.toggle(
      "is-fade-start",
      over > 1 && tabsBox.scrollLeft > 2,
    );
    tabsBox.classList.toggle(
      "is-fade-end",
      over > 1 && tabsBox.scrollLeft < over - 2,
    );
  }

  function revealTab(index: number) {
    if (tabsBox == null) {
      return;
    }
    const li = tabs[index].parentElement ?? tabs[index];
    const cw = tabsBox.clientWidth;
    const over = tabsBox.scrollWidth - cw;
    if (over <= 1) {
      return;
    }
    const l = li.offsetLeft;
    const r = l + li.offsetWidth;
    const current = tabsBox.scrollLeft;
    let best: number | null = null;
    for (const s of tabStops) {
      const okLeft = s === 0 ? l >= 0 : l >= s + TAB_GAP - 0.5;
      const okRight = r <= s + cw - (s >= over - 1 ? 0 : TAB_FADE_END);
      if (
        okLeft &&
        okRight &&
        (best === null || Math.abs(s - current) < Math.abs(best - current))
      ) {
        best = s;
      }
    }
    best ??= Math.max(0, l - TAB_GAP);
    if (Math.abs(best - current) > 1) {
      tabsBox.scrollTo({ left: best, behavior: behavior() });
    }
  }

  function setActive(index: number) {
    if (index === active) {
      return;
    }
    active = index;
    for (let k = 0; k < n; k++) {
      const isOn = k === index;
      cards[k].classList.toggle("is-active", isOn);
      if (isOn) {
        tabs[k].setAttribute("aria-current", "true");
      } else {
        tabs[k].removeAttribute("aria-current");
      }
      // Roving tabindex: one tab stop for the tab row, one for the visible card's link.
      tabs[k].tabIndex = isOn ? 0 : -1;
      const link = links[k];
      if (link != null) {
        link.tabIndex = isOn ? 0 : -1;
      }
    }
    previousButton?.setAttribute(
      "aria-disabled",
      index === 0 ? "true" : "false",
    );
    nextButton?.setAttribute(
      "aria-disabled",
      index === n - 1 ? "true" : "false",
    );
    revealTab(index);
  }

  function announce() {
    if (status == null || active === announced) {
      return;
    }
    announced = active;
    status.textContent = `${ITEMS[active].label}, ${String(active + 1)} of ${String(n)}`;
  }

  // "scrollend" says when a glide has finished. Where it is missing, a pause in scroll events does;
  // where it exists the timer is only a safety net.
  const hasScrollEnd = "onscrollend" in window;
  function armIdle() {
    scope.clear(idleTimer);
    idleTimer = scope.timeout(onIdle, hasScrollEnd ? 1200 : 160);
  }

  function onIdle() {
    scope.clear(idleTimer);
    if (track === null || drag?.moved === true) {
      return;
    }
    if (track.classList.contains("is-settling")) {
      const index = goal ?? nearest();
      if (Math.abs(track.scrollLeft - target(index)) > 1) {
        goTo(index);
        return;
      }
      track.classList.remove("is-settling");
    }
    goal = null;
    setActive(nearest());
    paint();
    announce();
  }

  function goTo(index: number) {
    if (track == null) {
      return;
    }
    const index_ = clamp(index);
    goal = index_;
    setActive(index_);
    const to = target(index_);
    if (Math.abs(track.scrollLeft - to) > 1) {
      track.scrollTo({ left: to, behavior: behavior() });
      armIdle();
    } else {
      onIdle();
    }
  }

  const step = (direction: number) => {
    goTo((goal ?? active) + direction);
  };

  // ---------- Native scroll -> state ----------
  on(
    track,
    "scroll",
    () => {
      armIdle();
      if (frame) {
        return;
      }
      frame = scope.frame(() => {
        frame = 0;
        paint();
        if (goal === null) {
          setActive(nearest());
        }
      });
    },
    { passive: true },
  );
  on(track, "scrollend", () => {
    if (drag?.moved !== true) {
      onIdle();
    }
  });

  // Wheel. A discrete sideways step (a tilt wheel, Shift + wheel, or line/page deltas) moves exactly
  // one card, at most once per 400ms. Precise trackpad deltas scroll natively and the tabs follow the
  // position. A vertical wheel only scrolls the page, so it leaves a glide alone.
  let wheelLock = 0;
  on(
    track,
    "wheel",
    (event_) => {
      const wheel = event_ as WheelEvent;
      let dx = wheel.deltaX;
      let dy = wheel.deltaY;
      if (wheel.shiftKey && Math.abs(dx) < Math.abs(dy)) {
        dx = dy;
        dy = 0;
      }
      if (Math.abs(dx) <= Math.abs(dy)) {
        return;
      }
      const discrete =
        wheel.deltaMode !== 0 ||
        Math.abs(dx) >= 100 ||
        (wheel.shiftKey && wheel.deltaX === 0);
      const now = Date.now();
      if (discrete || now < wheelLock) {
        wheel.preventDefault();
        if (now >= wheelLock && discrete) {
          wheelLock = now + 400;
          step(dx > 0 ? 1 : -1);
        }
        return;
      }
      if (!track.classList.contains("is-settling")) {
        goal = null;
      }
    },
    { passive: false },
  );
  on(
    track,
    "touchstart",
    () => {
      if (!track.classList.contains("is-settling")) {
        goal = null;
      }
    },
    { passive: true },
  );

  on(tabsBox, "scroll", updateTabFade, { passive: true });

  // ---------- Arrows and tabs ----------
  if (previousButton != null) {
    on(previousButton, "click", () => {
      step(-1);
    });
  }
  if (nextButton != null) {
    on(nextButton, "click", () => {
      step(1);
    });
  }
  on(tabList, "click", (event) => {
    const tab =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-proj-tab]")
        : null;
    if (tab !== null) {
      goTo(Number(tab.dataset.projTab));
    }
  });

  // ---------- Keyboard: Left/Right/Home/End on a tab or on the active card's link ----------
  function onKey(event_: Event) {
    const keyEvent = event_ as KeyboardEvent;
    if (
      keyEvent.altKey ||
      keyEvent.ctrlKey ||
      keyEvent.metaKey ||
      keyEvent.shiftKey
    ) {
      return;
    }
    const from = goal ?? active;
    let to: number | null = null;
    switch (keyEvent.key) {
      case "ArrowRight": {
        to = from + 1;
        break;
      }
      case "ArrowLeft": {
        to = from - 1;
        break;
      }
      case "Home": {
        to = 0;
        break;
      }
      case "End": {
        to = n - 1;
        break;
      }
      default:
    }
    if (to === null) {
      return;
    }
    keyEvent.preventDefault();
    to = clamp(to);
    goTo(to);
    // Focus follows the move inside the same roving group, without scrolling the page.
    if (keyEvent.currentTarget === tabList) {
      tabs[to].focus({ preventScroll: true });
    } else {
      links[to]?.focus({ preventScroll: true });
    }
  }
  on(tabList, "keydown", onKey);
  on(track, "keydown", onKey);

  // A keyboard visitor on a card link should still see the card and the tab row, because the arrow
  // keys change cards from there. When the browser's focus scroll has pushed the controls under the
  // top bar, put the controls row just below the bar instead (if the card still fits).
  const controls = root.querySelector<HTMLElement>("[data-proj-controls]");
  function keepInView() {
    if (controls == null || track == null) {
      return;
    }
    const navH =
      Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--nav-h"),
      ) || 0;
    const card = articles[0].getBoundingClientRect();
    // The controls' resting top, from the track (the controls may still carry a reveal offset).
    const cTop =
      track.getBoundingClientRect().top -
      controls.offsetHeight -
      (Number.parseFloat(getComputedStyle(controls).marginBottom) || 0);
    const vh = window.innerHeight;
    if (cTop >= navH && card.bottom <= vh) {
      return;
    }
    let to = cTop - navH - 16;
    // If the card would not fit below the controls, show the card's bottom (where the link is).
    if (card.bottom - to > vh - 8) {
      to = card.bottom - vh + 16;
    }
    if (Math.abs(to) < 1) {
      return;
    }
    window.scrollTo({ top: window.scrollY + to, behavior: "auto" });
  }

  // Focus can still reach a card that is not the active one (a screen reader's cursor, a click on a
  // peeking card's link). Bring that card in, but only when it is not where the track is already
  // going, so focus never pulls the track away from a card it is showing.
  on(list, "focusin", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const item = event.target.closest<HTMLElement>("[data-proj-item]");
    const index = item === null ? -1 : cards.indexOf(item);
    if (index < 0) {
      return;
    }
    let byKeyboard = false;
    try {
      byKeyboard = event.target.matches(":focus-visible");
    } catch {
      byKeyboard = true;
    }
    if (!byKeyboard) {
      return;
    }
    if (index !== (goal ?? active)) {
      goTo(index);
    }
    keepInView();
  });

  // ---------- Mouse drag (touch and trackpad use native scrolling) ----------
  // A press on card text selects text instead, so a visitor can copy a figure or a sentence.
  const TEXT = "[data-proj-text]";
  const THRESHOLD = 6;
  on(track, "pointerdown", (event_) => {
    const pointer = event_ as PointerEvent;
    if (pointer.pointerType !== "mouse" || pointer.button !== 0) {
      return;
    }
    if (
      pointer.target instanceof Element &&
      pointer.target.closest(TEXT) != null
    ) {
      return;
    }
    drag = {
      id: pointer.pointerId,
      x: pointer.clientX,
      left: track.scrollLeft,
      moved: false,
      from: goal ?? nearest(),
    };
  });
  on(track, "pointermove", (event_) => {
    const pointer = event_ as PointerEvent;
    if (pointer.pointerId !== drag?.id) {
      return;
    }
    let dx = pointer.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < THRESHOLD) {
        return;
      }
      drag.moved = true;
      goal = null;
      scope.clear(idleTimer);
      // Stop any glide in progress and start from where the track really is.
      track.scrollTo({ left: track.scrollLeft, behavior: "auto" });
      drag.left = track.scrollLeft;
      drag.x = pointer.clientX;
      dx = 0;
      track.classList.remove("is-settling");
      track.classList.add("is-dragging");
      try {
        track.setPointerCapture(drag.id);
      } catch {
        /* older engines */
      }
    }
    track.scrollLeft = drag.left - dx;
  });
  function endDrag(event_: Event) {
    const pointer = event_ as PointerEvent;
    if (track == null || pointer.pointerId !== drag?.id) {
      return;
    }
    const d = drag;
    drag = null;
    if (!d.moved) {
      return;
    }
    try {
      track.releasePointerCapture(d.id);
    } catch {
      /* already released */
    }
    swallowClick = true;
    scope.timeout(() => {
      swallowClick = false;
    }, 80);
    const moved = track.scrollLeft - d.left;
    let to = nearest();
    // A short, deliberate flick still moves one card.
    if (to === d.from && Math.abs(moved) > 48) {
      to = clamp(d.from + (moved > 0 ? 1 : -1));
    }
    track.classList.remove("is-dragging");
    track.classList.add("is-settling");
    goTo(to);
  }
  on(track, "pointerup", endDrag);
  on(track, "pointercancel", endDrag);
  on(track, "dragstart", (event) => {
    event.preventDefault();
  });
  on(
    track,
    "click",
    (event) => {
      if (swallowClick) {
        swallowClick = false;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      // A click on a peeking card (not on its link, not ending a text selection) brings it in.
      const sel = String(window.getSelection() ?? "");
      if (sel) {
        return;
      }
      if (
        event.target instanceof Element &&
        event.target.closest("a") == null
      ) {
        const item = event.target.closest<HTMLElement>("[data-proj-item]");
        const index = item === null ? -1 : cards.indexOf(item);
        if (index > -1 && index !== active) {
          goTo(index);
        }
      }
    },
    { capture: true },
  );

  // ---------- Layout sync: one head row, strips per type, the shared rocket scale ----------
  const wide = window.matchMedia("(min-width: 900px)");
  function measure() {
    if (list == null) {
      return;
    }
    list.style.removeProperty("--proj-head-h");
    list.style.removeProperty("--proj-foot-h");
    for (const s of specs) {
      if (s != null) {
        s.style.minHeight = "";
      }
    }

    // Spec strips: equal heights inside a type (rocket strips together, text strips together).
    // From 900px every strip is one row, so all five share one height and one y.
    const isWide = wide.matches;
    const groupOf = (s: HTMLElement) =>
      isWide ? "all" : s.dataset.projSpecs === "text" ? "text" : "num";
    const groups: Record<string, number> = {};
    for (const s of specs) {
      if (s == null) {
        continue;
      }
      const g = groupOf(s);
      groups[g] = Math.max(groups[g] ?? 0, s.getBoundingClientRect().height);
    }
    for (const s of specs) {
      if (s != null) {
        s.style.minHeight = `${String(Math.ceil(groups[groupOf(s)]))}px`;
      }
    }

    if (isWide) {
      // Title row: the same height on every card, so the image stage starts at the same y.
      let hh = 0;
      for (let k = 0; k < n; k++) {
        const sm = summaries[k];
        const head = heads[k];
        if (sm == null || head == null) {
          continue;
        }
        const smH =
          sm.getBoundingClientRect().height +
          (Number.parseFloat(getComputedStyle(sm).marginTop) || 0);
        hh = Math.max(hh, head.getBoundingClientRect().height, smH);
      }
      list.style.setProperty("--proj-head-h", `${String(Math.ceil(hh))}px`);
      // Height of the foot (results, link and strip) from the card's bottom padding edge, used by
      // the photo card's lower scrim.
      const c = articles[n - 1];
      const cr = c.getBoundingClientRect();
      let top = Infinity;
      for (const sel of [
        "[data-proj-results]",
        "[data-proj-link]",
        "[data-proj-specs]",
      ]) {
        const element = c.querySelector(sel);
        if (element != null) {
          top = Math.min(top, element.getBoundingClientRect().top);
        }
      }
      if (top < Infinity) {
        list.style.setProperty(
          "--proj-foot-h",
          `${String(Math.ceil(cr.bottom - top))}px`,
        );
      }
    }

    placePhotos(isWide);

    // Shared rocket scale: the ruler (4,580 mm) fits the card's text column, and no rocket is drawn
    // above its own pixels (R6 is the limit).
    const a = articles[0];
    const cs = getComputedStyle(a);
    const avail =
      a.clientWidth -
      (Number.parseFloat(cs.paddingLeft) || 0) -
      (Number.parseFloat(cs.paddingRight) || 0);
    const mm = Math.min(MM_MAX, avail / RULER_MM);
    list.style.setProperty("--proj-mm", `${mm.toFixed(5)}px`);
  }

  // Photo crop (Celestia): the photo is portrait and the frame is landscape, so it fills the width
  // and only its vertical position moves the subject. Place the rocket's nose a fixed distance below
  // the card title (wide card), or just inside the top of the plate (stacked).
  const NOSE_CLEAR = 40;
  const NOSE_INSET = 26;
  function placePhotos(isWide: boolean) {
    for (let k = 0; k < n; k++) {
      const m = MEDIA[ITEMS[k].slug];
      if (m?.kind !== "photo") {
        continue;
      }
      const media = articles[k].querySelector<HTMLElement>(
        "[data-proj-photo-media]",
      );
      const img = media?.querySelector<HTMLElement>("[data-proj-photo]");
      if (media == null || img == null) {
        continue;
      }
      img.style.removeProperty("--proj-photo-y");
      const bw = media.clientWidth;
      const bh = media.clientHeight;
      if (!bw || !bh) {
        continue;
      }
      const s = Math.max(bw / m.w, bh / m.h);
      const spare = m.h * s - bh;
      if (spare < 1) {
        continue;
      }
      let want = NOSE_INSET;
      if (isWide) {
        const title = articles[k].querySelector("[data-proj-heading]");
        if (title != null) {
          want =
            title.getBoundingClientRect().bottom -
            media.getBoundingClientRect().top +
            NOSE_CLEAR;
        }
      }
      const y = Math.max(0, Math.min(1, (m.nose[1] * s - want) / spare));
      img.style.setProperty("--proj-photo-y", `${(y * 100).toFixed(2)}%`);
    }
  }

  // ---------- Images: load all five once the section is near, so a jump never shows one arriving ----------
  const nearIo = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) {
        for (const img of list.querySelectorAll<HTMLImageElement>(
          "img[loading='lazy']",
        )) {
          img.loading = "eager";
        }
        nearIo.disconnect();
      }
    },
    { rootMargin: "1200px 0px" },
  );
  nearIo.observe(track);
  scope.add(() => {
    nearIo.disconnect();
  });

  // ---------- Resize: keep the active card on its snap point ----------
  let lastW = -1;
  let lastH = -1;
  function onResize() {
    if (track == null || tabsBox == null) {
      return;
    }
    if (track.clientWidth === lastW) {
      // Height-only change (the card height follows vh): re-place the photo crop.
      if (cards[0].offsetHeight !== lastH) {
        lastH = cards[0].offsetHeight;
        measure();
      }
      updateTabFade();
      return;
    }
    const first = lastW < 0;
    lastW = track.clientWidth;
    lastH = cards[0].offsetHeight;
    measure();
    tabMetrics();
    if (!first) {
      goal = null;
      track.classList.remove("is-settling");
      track.scrollTo({ left: target(Math.max(0, active)), behavior: "auto" });
    }
    tabsBox.scrollTo({ left: 0, behavior: "auto" });
    revealTab(Math.max(0, active));
    paint();
  }

  setActive(0);
  measure();
  paint();
  updateTabFade();

  scope.add(onFrame(onResize));
  onResize();
  void document.fonts.ready.then(() => {
    if (!scope.alive) {
      return;
    }
    measure();
    tabMetrics();
    revealTab(Math.max(0, active));
  });

  return () => {
    scope.dispose();
  };
}
