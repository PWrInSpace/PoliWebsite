"use client";

import { clsx } from "clsx";
import { Fragment, useEffect, useRef } from "react";
import { preload } from "react-dom";

import { club, factValue, recruitment } from "@/data/home";
import type { Recruitment } from "@/data/home";
import { createScope, noop } from "@/lib/home/motion";
import { useToday } from "@/lib/home/use-today";
import type { Day } from "@/lib/home/use-today";

import { ButtonLink, PauseIcon, PlayIcon } from "./primitives";

const POSTER = "/assets/img/hero-poster.jpg";
const VIDEO = "/assets/video/hero-launch.mp4";
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function parseDate(value: string | null): Date | null {
  if (value === null || value === "") {
    return null;
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  let d: Date;
  if (m === null) {
    d = new Date(value);
  } else {
    d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3])) {
      return null;
    }
  }
  return Number.isNaN(d.getTime()) ? null : d;
}

const pad = (n: number) => String(n).padStart(2, "0");

function DateTime({ date, today }: { date: Date; today: Day }) {
  let label = `${String(date.getDate())} ${MONTHS[date.getMonth()]}`;
  if (date.getFullYear() !== today.y) {
    label += ` ${String(date.getFullYear())}`;
  }
  return (
    <time
      dateTime={`${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`}
    >
      {label}
    </time>
  );
}

/** The recruitment line: shown only when it is true today, never a countdown or a placeholder. */
function statusLine(r: Recruitment, today: Day | null) {
  if (today === null) {
    return null;
  }
  const day = new Date(today.y, today.m, today.d);
  if (r.status === "open") {
    const d = parseDate(r.closes);
    if (d === null) {
      return <>Recruitment open</>;
    }
    if (d >= day) {
      return (
        <>
          Recruitment open · closes <DateTime date={d} today={today} />
        </>
      );
    }
  } else if (r.status === "upcoming") {
    const d = parseDate(r.opens);
    if (d !== null && d > day) {
      return (
        <>
          Recruitment opens <DateTime date={d} today={today} />
        </>
      );
    }
  }
  return null;
}

/* The headline: one mask per segment (clip-path, not overflow, keeps the baseline and leaves room
   for descenders); segments on one visual line share a delay (--hero-l). Every width reads
   "We design, / build and / fly rockets."; phones held sideways read "We design, build / and fly
   rockets.". The margins pull back the side bearing of each line's first letter (W, b, a, f), so
   the ink stands on the same vertical as the lede and the buttons. */
const LINES = [
  { text: "We design,", br: "narrow", className: "ml-[-0.023em]" },
  {
    text: "build",
    br: "wide",
    className:
      "ml-[-0.07em] [--hero-l:1] hero-side:ml-0 hero-side:[--hero-l:0]",
  },
  {
    text: "and",
    br: "narrow",
    className: "[--hero-l:1] hero-side:ml-[-0.041em]",
  },
  {
    text: "fly rockets.",
    br: null,
    className:
      "ml-[-0.05em] [--hero-l:2] hero-side:ml-0 hero-side:[--hero-l:1]",
  },
] as const;

const BREAK = {
  narrow: "hero-side:hidden",
  wide: "hidden hero-side:inline",
} as const;

/* The headline's two copy shades: the whole box of the copy column (head) and an extra one from the
   last headline line down (low). */
const TITLE_SHADES = clsx(
  "before:pointer-events-none before:absolute before:-inset-x-[100vw] before:-inset-y-[100vh] before:-z-1 before:bg-void before:content-['']",
  "before:hero-shade before:hero-shade-head before:opacity-(--hero-o-head)",
  "after:pointer-events-none after:absolute after:-inset-x-[100vw] after:-inset-y-[100vh] after:-z-1 after:bg-void after:content-['']",
  "after:hero-shade after:hero-shade-low after:opacity-(--hero-o-low)",
  "supports-[anchor-name:--a]:static supports-[anchor-name:--a]:[anchor-name:--hero-title]",
  "supports-[anchor-name:--a]:before:top-[calc(anchor(--hero-title_top)-100vh)] supports-[anchor-name:--a]:before:right-[calc(anchor(--hero-title_right)-100vw)] supports-[anchor-name:--a]:before:bottom-[calc(anchor(--hero-title_bottom)-100vh)] supports-[anchor-name:--a]:before:left-[calc(anchor(--hero-title_left)-100vw)]",
  "supports-[anchor-name:--a]:after:top-[calc(anchor(--hero-title_top)-100vh)] supports-[anchor-name:--a]:after:right-[calc(anchor(--hero-title_right)-100vw)] supports-[anchor-name:--a]:after:bottom-[calc(anchor(--hero-title_bottom)-100vh)] supports-[anchor-name:--a]:after:left-[calc(anchor(--hero-title_left)-100vw)]",
);

/* The corner shade under the caption and the video control (two-column layouts only): an ellipse
   centred under the control's right edge, on the hero's bottom padding line. */
const CORNER_SHADE = clsx(
  "before:content-none hero-two-col:before:content-['']",
  "before:pointer-events-none before:absolute before:-z-1 before:[--hero-cx:clamp(360px,48vw,760px)] before:[--hero-cy:250px]",
  "before:right-[calc(var(--hero-pad)-var(--hero-cx))] before:bottom-[calc(-1*var(--hero-cy))] before:h-[calc(var(--hero-cy)*2)] before:w-[calc(var(--hero-cx)*2)]",
  "before:hero-shade-corner before:opacity-(--hero-o-corner)",
  "supports-[anchor-name:--a]:before:right-auto supports-[anchor-name:--a]:before:bottom-auto",
  "supports-[anchor-name:--a]:before:left-[calc(anchor(--hero-toggle_right,calc(100%-var(--hero-pad)))-var(--hero-cx))]",
  "supports-[anchor-name:--a]:before:top-[calc(anchor(--hero-toggle_bottom,calc(100%-var(--hero-pad)))+var(--hero-pad)-var(--hero-cy))]",
);

/*
  Per viewport shape: the film's crop (--hero-pos, and --hero-pos-flight for the second shot, so the
  rocket climbs beside the copy), the headline size (--hero-fs; 3 lines, or 2 sideways: --hero-th),
  and the shade strengths for the still (frame 0). The video script replaces the strengths with the
  values for the exact size at once, then sets them for every frame. hero--status (the recruitment
  line above the headline) grows the head shade to cover it, at the small-text strength.
*/
const HERO_VARS = clsx(
  "[--hero-pad:max(24px,var(--gutter))] [--hero-edge:clamp(160px,36vw,640px)] [--hero-above:0px] [--hero-th:calc(var(--hero-fs)*2.88)]",
  "[--hero-pos:38%_50%] [--hero-pos-flight:17.5%_50%] [--hero-fs:clamp(40px,min(15vw,12vh),64px)]",
  "[--hero-o-head:0.42] [--hero-o-low:0.32] [--hero-o-corner:0] [&.hero--status]:[--hero-o-head:0.51] [&.hero--status]:[--hero-above:34px]",
  // tall phones: the pad sits further right of the headline; the picture is 6% larger and raised
  "hero-tall:[--hero-pos:41%_50%] hero-tall:[--hero-pos-flight:22.5%_50%]",
  "hero-tall:[--hero-o-head:0.2] hero-tall:[--hero-o-low:0.49] hero-tall:[--hero-o-corner:0] hero-tall:[&.hero--status]:[--hero-o-head:0.56]",
  "min-[600px]:[--hero-pos:30%_50%] min-[600px]:[--hero-pos-flight:13%_50%] min-[600px]:[--hero-fs:clamp(40px,min(max(64px,9.4vw),12vh),80px)]",
  "min-[600px]:[--hero-o-head:0.41] min-[600px]:[--hero-o-low:0.29] min-[600px]:[--hero-o-corner:0.56] min-[600px]:[&.hero--status]:[--hero-o-head:0.59]",
  "min-[1024px]:[--hero-pos:6%_50%] min-[1024px]:[--hero-pos-flight:6%_50%] min-[1024px]:[--hero-fs:clamp(40px,min(max(80px,7vw),12vh),112px)]",
  "min-[1024px]:[--hero-o-head:0.4] min-[1024px]:[--hero-o-low:0.54] min-[1024px]:[--hero-o-corner:0.76] min-[1024px]:[&.hero--status]:[--hero-o-head:0.52]",
  // wider than the footage: no horizontal slack left, only vertical; keep the pad in frame
  "hero-wide:[--hero-pos:50%_62%] hero-wide:[--hero-pos-flight:50%_62%]",
  "hero-wide:[--hero-o-head:0.39] hero-wide:[--hero-o-low:0.39] hero-wide:[--hero-o-corner:0.68] hero-wide:[&.hero--status]:[--hero-o-head:0.43]",
  // sideways: two headline lines and a tighter rhythm, so everything stays above the fold
  "hero-side:[--hero-fs:clamp(34px,11vh,48px)] hero-side:[--hero-pos:16%_50%] hero-side:[--hero-pos-flight:16%_50%] hero-side:[--hero-th:calc(var(--hero-fs)*1.92)]",
  "hero-side:[--hero-o-head:0.37] hero-side:[--hero-o-low:0.47] hero-side:[--hero-o-corner:0.76] hero-side:[&.hero--status]:[--hero-o-head:0.47] hero-side:[&.hero--status]:[--hero-above:26px]",
);

export function Hero() {
  preload(POSTER, { as: "image" });
  const rootRef = useRef<HTMLElement>(null);
  const today = useToday();
  const status = statusLine(recruitment, today);
  const members = factValue("members");
  const flights = factValue("flights");

  useEffect(() => {
    const root = rootRef.current;
    if (root === null) {
      return;
    }
    return wireVideo(root);
  }, []);

  // Small text above the headline needs a stronger shade than the headline alone. Set on the
  // element, not through className, so React never resets the classes the video sets.
  const hasStatus = status !== null;
  useEffect(() => {
    rootRef.current?.classList.toggle("hero--status", hasStatus);
  }, [hasStatus]);

  return (
    <section
      ref={rootRef}
      id="top"
      className={clsx(
        "relative isolate flex min-h-[100vh] flex-col justify-end overflow-clip supports-[min-height:100svh]:min-h-svh",
        "hero-short:pt-[calc(var(--nav-h)+16px)] pt-[calc(var(--nav-h)+32px)] pb-[calc(var(--hero-pad)+env(safe-area-inset-bottom,0px))]",
        // focus over the film: white, like the nav's ring while it is transparent
        "[&_:focus-visible]:outline-snow",
        HERO_VARS,
      )}
      data-theme="dark"
      aria-labelledby="hero-title"
    >
      {/* The still behind the film, at the same position: shown until the video has its first
          frame, if it never plays, and what the last half second of the loop dissolves into. The
          poster is a brighter export of frame 0; the filter brings it back to the film. */}
      <div
        className={clsx(
          "animate-hero-media bg-void hero-tall:-top-[6%] absolute inset-0 z-0 motion-reduce:animate-none",
          "before:absolute before:inset-0 before:bg-[url(/assets/img/hero-poster.jpg)] before:bg-cover before:[background-position:var(--hero-pos)] before:bg-no-repeat before:content-['']",
          "before:brightness-94 before:contrast-106 before:saturate-105",
        )}
        aria-hidden="true"
      >
        {/* Without JS the film cannot start: no video, and no browser player bar. */}
        <video
          className="no-js:hidden pointer-events-none absolute inset-0 h-full w-full max-w-none object-cover [object-position:var(--hero-pos)] in-[.hero--flight]:[object-position:var(--hero-pos-flight)] [&::-webkit-media-controls]:hidden!"
          src={VIDEO}
          muted
          loop
          playsInline
          preload="metadata"
          tabIndex={-1}
          disablePictureInPicture
          disableRemotePlayback
          data-hero-video
        />
      </div>

      {/* Copy and meta; z-2 over the media. Two columns from 768px (and sideways): the copy takes
          what it needs, the caption gets the rest and wraps inside it. */}
      <div
        className={clsx(
          "page-wrap z-2 grid grid-cols-[minmax(0,1fr)] gap-y-4",
          "hero-two-col:grid-cols-[max-content_minmax(0,1fr)] hero-two-col:items-end hero-two-col:gap-x-6",
          CORNER_SHADE,
        )}
      >
        <div className="min-w-0">
          <p
            className="animate-hero-fade text-small hero-side:mb-2 mb-4 [--hero-delay:250ms] motion-reduce:animate-none"
            hidden={status === null}
          >
            {status}
          </p>
          {/* Lines break only at the <br> elements. */}
          <h1
            id="hero-title"
            className={clsx(
              "relative text-(length:--hero-fs) leading-[0.96] font-semibold tracking-[-0.04em] whitespace-nowrap",
              TITLE_SHADES,
            )}
          >
            {LINES.map((line) => (
              <Fragment key={line.text}>
                <span
                  className={clsx(
                    "inline-block [clip-path:inset(-0.06em_-0.08em_-0.16em_-0.08em)]",
                    line.className,
                  )}
                >
                  <span className="animate-hero-rise inline-block motion-reduce:animate-none">
                    {line.text}
                  </span>
                </span>
                {/* The words are separated by the whitespace around each break: a break that is
                    hidden at this width leaves a plain space. */}
                {line.br === null ? null : (
                  <>
                    {" "}
                    <br className={BREAK[line.br]} />{" "}
                  </>
                )}
              </Fragment>
            ))}
          </h1>
          {/* The university's name is one span, kept on one line on phones from 360px, so no line
              ends on "of"; the figures stay with their words. */}
          <p className="animate-hero-fade text-body-l hero-side:mt-3 hero-side:text-[16px] mt-[clamp(16px,2vw,24px)] max-w-[34ch] tracking-[-0.005em] text-balance [--hero-delay:700ms] motion-reduce:animate-none max-[599.98px]:text-[17px] max-[339.98px]:text-[16px]">
            {members} students of Wrocław{" "}
            <span className="min-[360px]:max-[599.98px]:whitespace-nowrap">
              University{" "}of{" "}Science and{" "}Technology
            </span>
            . {flights}
            {" "}flights since{" "}
            {club.founded}.
          </p>
          {/* Below 520px the buttons stack and fill the width. */}
          <div
            className="animate-hero-fade hero-side:mt-4 mt-[clamp(24px,3vw,32px)] flex flex-wrap gap-3 [--hero-delay:800ms] motion-reduce:animate-none max-[519.98px]:flex-col max-[519.98px]:*:w-full max-[519.98px]:*:justify-between"
            data-hero-actions
          >
            <ButtonLink variant="primary" href="#partner">
              Become a partner
            </ButtonLink>
            <ButtonLink variant="secondary" href="#projects">
              See our rockets
            </ButtonLink>
          </div>
        </div>

        {/* Caption + video control. Sideways under 768px the caption stacks on the control. */}
        <div className="animate-hero-fade hero-two-col:justify-end hero-side-narrow:flex-col hero-side-narrow:items-end hero-side-narrow:gap-0 flex min-h-12 items-end justify-between gap-4 [--hero-delay:900ms] motion-reduce:animate-none">
          {/* Sits on the control's centre line when it is one line (its baseline on the buttons'
              labels), grows upward when it wraps. Each part's words are joined with no-break
              spaces, so it wraps only after a comma. */}
          <p className="text-small hero-two-col:text-right hero-side-narrow:pt-0 hero-side-narrow:pb-[18px] min-w-0 pt-[16.5px] pb-[13.5px] leading-[18px] text-balance wrap-break-word">
            [Footage:{" "}rocket, event, year]
          </p>
          <button
            className={`group/toggle btn-icon supports-[anchor-name:--a]:[anchor-name:--hero-toggle]`}
            type="button"
            aria-label="Play background video"
            data-state="paused"
            hidden
            data-hero-toggle
          >
            <PauseIcon
              className="[grid-area:1/1] group-data-[state=paused]/toggle:hidden"
              width="12"
              height="12"
            />
            <PlayIcon
              className="[grid-area:1/1] group-data-[state=playing]/toggle:hidden"
              width="12"
              height="12"
            />
          </button>
        </div>
      </div>
    </section>
  );
}

/*
  The clip ends in the sky and restarts on the pad. Its last DISSOLVE seconds fade out over the
  still behind it (the poster, graded to match frame 0), so the loop point is a dissolve
  into the picture the film restarts on, not a jump cut.

  Shade strengths: the hero draws three shades over the film (head, low, corner) with fixed shapes;
  their opacity follows the film, so the copy keeps its contrast on the brightest frames while the
  rest of the loop stays as clear as the footage allows.
  The table starts from a measurement of the film every 0.1s, and every 0.05s while the rocket
  crosses the copy (4-5.3s), at 13 viewport sizes: for each frame, the lowest opacities at which the
  p99 luminance behind every text line gives 3.5:1 on the headline and 5:1 on smaller text, plus
  0.01, also covering the frames on either side. The first value covers the still (frame 0, graded)
  and the first 0.3s.
  What is stored is that measurement made calm, so the shaded copy area never breathes against the
  footage:
    pad shot     a value changes by 0.2 per second at most, so a rise before ignition starts about a
                 second early instead of in three frames;
    flight shot  a value never rises: it is the largest one still needed from that moment to the end
                 of the shot (the rocket crosses the copy more than once), and it lets go no faster
                 than the sky itself darkens.
  Per size: crop (the --hero-pos value of the viewport shape that applies, see HERO_VARS), width, height, then one entry per
  time: head, low, corner, and head while the recruitment line shows, in hundredths. A viewport uses
  the nearest measured size with the same crop. The film has one cut, from the pad to the flight, at
  frame 76 (24 fps): values are only interpolated within a shot, so they change at the cut and drift
  slowly within each shot.
*/
const CUT = 76 / 24;
const SHADES = {
  times: [
    0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5,
    1.6, 1.7, 1.8, 1.9, 2, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 3, 3.1,
    3.15, 3.17, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 4, 4.05, 4.1, 4.15, 4.2,
    4.25, 4.3, 4.35, 4.4, 4.45, 4.5, 4.55, 4.6, 4.65, 4.7, 4.75, 4.8, 4.85, 4.9,
    4.95, 5, 5.05, 5.1, 5.15, 5.2, 5.25, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8,
  ],
  sizes: [
    [
      "phone",
      320,
      568,
      "41 32 0 41,41 32 0 41,41 32 0 41,41 32 0 41,41 34 0 41,41 34 0 41,40 34 0 40,40 33 0 40,40 34 0 40,40 36 0 40,40 36 0 40,40 36 0 40,40 36 0 40,40 36 0 40,40 37 0 40,40 37 0 40,40 37 0 40,40 36 0 40,40 36 0 40,40 36 0 40,40 37 0 40,41 37 0 41,41 37 0 41,41 37 0 41,40 37 0 40,40 37 0 40,40 38 0 40,40 38 0 40,40 39 0 40,40 39 0 40,39 39 0 39,39 39 0 39,38 38 0 38,35 28 0 35,35 28 0 35,35 28 0 35,35 28 0 35,34 28 0 34,33 28 0 33,31 28 0 31,28 28 0 28,26 28 0 26,20 28 0 20,19 28 0 19,18 28 0 18,12 28 0 12,10 28 0 10,8 28 0 8,2 28 0 2,0 28 0 0,0 27 0 0,0 26 0 0,0 23 0 0,0 23 0 0,0 22 0 0,0 19 0 0,0 18 0 0,0 17 0 0,0 15 0 0,0 14 0 0,0 14 0 0,0 12 0 0,0 10 0 0,0 9 0 0,0 8 0 0,0 7 0 0,0 6 0 0,0 6 0 0,0 4 0 0,0 2 0 0,0 0 0 0,0 0 0 0,0 0 0 0,0 0 0 0",
    ],
    [
      "phone",
      360,
      640,
      "42 32 0 51,42 32 0 51,42 31 0 51,42 32 0 51,42 34 0 51,42 34 0 51,41 34 0 51,41 33 0 50,41 34 0 50,40 35 0 49,40 35 0 49,40 36 0 49,41 36 0 49,41 36 0 49,41 36 0 49,40 36 0 49,40 36 0 50,40 36 0 50,40 36 0 50,40 36 0 49,40 36 0 48,40 36 0 48,40 36 0 49,40 36 0 49,40 36 0 49,40 36 0 49,41 37 0 49,41 37 0 49,41 38 0 49,41 38 0 49,40 38 0 49,39 38 0 48,39 38 0 47,35 29 0 48,35 29 0 48,35 29 0 48,35 29 0 48,33 29 0 47,33 29 0 46,31 29 0 44,28 29 0 42,26 29 0 40,20 29 0 35,19 29 0 35,18 29 0 34,12 29 0 29,10 29 0 28,8 29 0 26,2 29 0 21,0 29 0 21,0 29 0 20,0 29 0 18,0 29 0 15,0 29 0 14,0 29 0 13,0 29 0 10,0 29 0 10,0 29 0 8,0 29 0 6,0 29 0 5,0 29 0 5,0 29 0 3,0 28 0 0,0 27 0 0,0 27 0 0,0 24 0 0,0 24 0 0,0 23 0 0,0 20 0 0,0 18 0 0,0 14 0 0,0 12 0 0,0 9 0 0,0 9 0 0",
    ],
    [
      "tall",
      375,
      812,
      "20 48 0 56,20 47 0 55,20 48 0 56,20 48 0 56,19 48 0 56,18 48 0 56,17 49 0 56,17 49 0 56,16 49 0 56,16 48 0 55,15 47 0 54,16 47 0 54,17 47 0 54,17 47 0 55,17 47 0 55,17 47 0 55,18 47 0 54,19 48 0 53,20 49 0 52,22 49 0 52,23 49 0 51,24 49 0 50,25 49 0 49,26 49 0 50,28 49 0 51,29 50 0 51,30 51 0 51,31 52 0 51,32 52 0 50,34 52 0 51,35 52 0 51,36 52 0 51,36 51 0 51,35 26 0 49,35 26 0 49,35 26 0 49,35 26 0 48,33 26 0 48,33 26 0 47,31 26 0 45,28 26 0 43,26 26 0 42,20 26 0 37,20 26 0 36,19 26 0 35,13 26 0 31,11 26 0 29,8 26 0 27,3 26 0 23,2 26 0 22,0 26 0 21,0 26 0 20,0 26 0 17,0 26 0 16,0 26 0 15,0 26 0 12,0 26 0 12,0 26 0 10,0 26 0 8,0 26 0 7,0 26 0 7,0 26 0 5,0 26 0 3,0 26 0 2,0 25 0 0,0 23 0 0,0 22 0 0,0 22 0 0,0 18 0 0,0 16 0 0,0 12 0 0,0 10 0 0,0 8 0 0,0 7 0 0",
    ],
    [
      "tall",
      390,
      844,
      "19 49 0 54,19 48 0 52,18 49 0 53,18 49 0 54,17 49 0 56,17 49 0 57,16 49 0 58,16 49 0 58,16 49 0 58,16 50 0 57,15 50 0 56,16 50 0 56,17 49 0 55,17 48 0 54,18 48 0 53,19 48 0 52,21 48 0 52,22 50 0 51,23 50 0 50,24 50 0 50,25 50 0 51,27 50 0 51,28 50 0 51,29 50 0 50,30 50 0 52,31 50 0 53,33 50 0 53,34 50 0 53,35 50 0 52,36 50 0 52,37 49 0 52,39 49 0 52,39 48 0 52,35 26 0 49,35 26 0 49,35 26 0 49,35 26 0 48,33 26 0 48,33 26 0 47,31 26 0 45,28 26 0 43,26 26 0 42,20 26 0 37,20 26 0 36,19 26 0 35,13 26 0 31,11 26 0 29,8 26 0 27,3 26 0 23,2 26 0 22,0 26 0 21,0 26 0 20,0 26 0 17,0 26 0 16,0 26 0 15,0 26 0 12,0 26 0 12,0 26 0 10,0 26 0 8,0 26 0 7,0 26 0 7,0 26 0 5,0 25 0 3,0 25 0 2,0 25 0 0,0 22 0 0,0 22 0 0,0 21 0 0,0 18 0 0,0 16 0 0,0 11 0 0,0 10 0 0,0 7 0 0,0 6 0 0",
    ],
    [
      "side",
      667,
      375,
      "35 47 55 47,33 47 55 46,34 47 55 46,35 47 55 47,37 46 55 47,38 46 55 47,39 47 54 47,39 48 53 47,39 48 53 47,38 50 52 47,37 50 52 47,37 50 52 47,36 49 52 47,35 49 52 47,34 48 52 47,33 48 52 47,33 49 52 47,32 49 52 47,31 49 52 47,30 50 52 47,29 50 52 47,29 50 52 46,29 49 52 46,30 49 52 46,32 49 51 46,33 50 51 46,34 51 51 46,35 51 51 46,36 51 51 46,38 51 51 46,39 50 51 46,39 49 51 45,39 49 51 45,35 28 60 45,35 28 60 45,35 28 60 45,35 28 60 45,34 28 59 44,33 28 59 43,31 28 57 42,28 28 54 39,26 28 51 37,21 27 46 32,21 27 45 32,20 27 44 31,14 27 36 26,12 27 34 25,10 27 30 22,10 27 26 18,10 27 25 17,10 27 23 16,10 27 21 14,10 27 18 11,10 27 17 11,10 26 16 10,10 23 12 10,10 23 12 10,10 22 9 10,10 20 9 10,10 19 8 10,10 19 7 10,10 17 6 10,10 15 5 10,9 15 3 9,8 15 2 8,5 15 0 5,4 15 0 4,4 15 0 4,0 13 0 0,0 11 0 0,0 6 0 0,0 4 0 0,0 2 0 0,0 0 0 0",
    ],
    [
      "side",
      812,
      375,
      "37 43 76 45,36 43 76 45,37 42 76 45,37 41 76 45,37 41 75 45,37 42 74 45,38 42 73 46,38 43 73 46,38 44 72 46,37 44 71 46,36 44 70 46,36 45 69 45,36 45 69 45,36 45 68 45,36 45 67 45,36 44 66 45,35 45 65 45,34 45 65 45,33 45 64 44,33 45 63 45,32 45 64 45,31 45 64 45,32 44 64 44,32 44 63 44,32 44 64 44,32 44 65 45,32 46 66 45,32 46 67 45,33 46 67 45,34 45 67 44,36 44 67 44,37 43 66 44,37 43 66 43,35 41 68 44,35 41 68 44,35 41 68 44,35 41 68 44,34 41 68 43,33 41 66 42,31 41 64 41,28 41 55 38,26 41 52 36,21 40 46 31,21 40 45 30,20 40 44 30,14 40 36 25,12 40 34 23,9 40 30 21,4 40 27 16,3 40 26 15,2 40 24 14,0 40 22 13,0 40 19 9,0 40 18 9,0 40 17 8,0 40 13 4,0 40 12 4,0 40 10 2,0 38 8 0,0 38 8 0,0 38 7 0,0 37 7 0,0 35 5 0,0 34 3 0,0 33 2 0,0 31 0 0,0 30 0 0,0 30 0 0,0 27 0 0,0 25 0 0,0 21 0 0,0 19 0 0,0 17 0 0,0 17 0 0",
    ],
    [
      "tablet",
      768,
      1024,
      "41 29 56 59,41 28 56 59,41 29 56 59,41 29 56 59,40 29 56 58,40 29 56 57,40 28 56 57,39 29 56 57,39 29 56 57,39 30 56 57,38 30 55 56,38 30 55 57,38 30 55 57,38 30 55 57,38 30 55 56,38 30 55 56,38 30 55 56,38 30 55 56,38 30 55 56,38 31 55 56,38 31 55 56,38 31 55 56,38 31 55 56,39 31 55 55,41 31 55 55,42 31 55 55,43 31 55 55,44 31 55 55,44 31 55 55,44 30 55 54,44 29 55 54,44 28 55 54,44 28 55 54,35 24 51 49,35 24 51 49,35 24 51 49,34 24 51 49,34 24 51 48,33 24 50 47,32 24 48 46,29 24 47 44,27 24 44 42,22 24 40 38,21 24 39 37,20 24 38 37,14 24 32 32,13 24 29 31,10 24 27 29,5 24 24 24,4 24 24 24,3 24 22 23,0 24 20 22,0 24 18 19,0 24 18 18,0 24 16 17,0 24 14 14,0 24 13 13,0 24 12 12,0 24 12 10,0 24 11 9,0 24 10 9,0 24 9 7,0 22 9 7,0 22 8 5,0 22 8 4,0 22 8 0,0 21 7 0,0 21 6 0,0 17 3 0,0 15 0 0,0 11 0 0,0 9 0 0,0 7 0 0,0 6 0 0",
    ],
    [
      "desktop",
      1024,
      768,
      "23 50 72 27,23 50 72 25,23 50 71 26,23 50 71 27,22 50 71 28,22 51 70 30,22 51 70 30,21 51 70 30,21 52 70 30,20 53 70 31,19 53 69 31,20 53 69 31,22 53 70 30,23 52 71 30,24 53 71 32,25 53 71 32,26 53 70 32,28 52 70 31,29 52 70 30,30 51 70 30,31 51 70 31,32 51 70 32,34 52 70 34,35 53 69 35,36 53 69 36,37 54 69 37,38 54 69 38,40 55 69 40,41 55 69 41,42 55 69 42,43 54 69 43,43 53 68 43,43 53 68 43,35 42 74 49,35 42 74 49,35 42 74 49,35 42 74 49,34 42 74 48,33 42 73 47,31 42 71 46,28 42 67 43,27 42 65 42,21 40 57 37,21 40 56 36,20 40 55 35,14 40 48 31,12 40 46 29,10 40 43 27,4 40 36 24,4 40 35 23,2 40 34 22,0 40 32 21,0 40 27 18,0 40 26 17,0 40 25 16,0 40 20 13,0 40 19 13,0 40 17 11,0 40 13 9,0 40 12 8,0 40 12 8,0 40 9 6,0 40 8 4,0 40 6 3,0 40 4 2,0 38 4 0,0 37 2 0,0 37 2 0,0 34 0 0,0 33 0 0,0 29 0 0,0 28 0 0,0 26 0 0,0 25 0 0",
    ],
    [
      "desktop",
      1280,
      720,
      "28 47 74 28,28 47 73 28,28 47 73 28,28 47 74 28,28 46 74 28,28 46 74 28,28 46 74 28,28 46 74 28,28 47 74 28,27 47 73 27,27 47 73 28,27 47 72 29,27 47 72 31,27 47 72 32,27 47 73 33,27 47 73 34,27 47 73 35,27 47 73 37,27 47 73 38,27 46 73 39,27 46 73 40,29 46 73 41,30 46 72 43,31 46 72 44,32 46 72 45,33 46 72 46,35 46 73 46,36 46 73 46,37 46 73 46,38 46 72 45,39 45 71 45,40 44 70 45,40 44 70 45,35 25 73 48,35 25 73 48,35 25 73 48,35 25 73 48,34 25 73 48,33 25 72 47,31 25 70 46,28 25 67 43,26 25 64 42,21 25 58 37,21 25 57 36,20 25 56 35,14 25 49 31,12 25 47 29,9 25 44 27,4 25 37 23,3 25 37 22,2 25 35 21,0 25 33 20,0 25 28 17,0 25 28 16,0 25 26 15,0 25 21 12,0 25 21 12,0 25 18 10,0 25 15 8,0 25 14 7,0 25 13 7,0 25 11 5,0 25 9 2,0 24 7 0,0 24 6 0,0 21 4 0,0 20 3 0,0 20 2 0,0 16 0 0,0 14 0 0,0 10 0 0,0 8 0 0,0 6 0 0,0 5 0 0",
    ],
    [
      "desktop",
      1366,
      768,
      "15 54 74 52,15 54 74 52,15 54 74 52,15 54 74 52,15 54 74 52,14 53 74 52,14 52 74 52,14 53 73 52,14 54 73 52,15 54 73 52,16 54 72 51,17 54 73 51,18 53 73 51,20 54 73 51,21 54 73 51,22 54 74 51,23 54 75 51,24 54 75 51,26 54 75 50,27 54 75 51,28 53 74 51,29 53 74 51,30 54 74 50,32 54 74 50,33 54 73 50,34 54 73 50,35 54 73 50,36 54 73 50,38 54 73 50,39 54 73 50,40 53 72 50,41 52 71 50,41 52 71 50,35 24 71 49,35 24 71 49,35 24 71 49,35 24 71 49,34 24 71 48,33 24 70 47,31 24 68 46,28 24 65 43,26 24 63 42,21 24 57 37,21 24 56 36,20 24 55 35,14 24 48 31,12 24 46 29,9 24 43 27,4 24 36 23,3 24 35 22,2 24 33 21,0 24 31 20,0 24 27 17,0 24 26 16,0 24 24 15,0 24 19 12,0 24 19 12,0 24 16 10,0 24 13 8,0 24 12 7,0 24 11 7,0 24 9 5,0 23 9 3,0 23 7 2,0 23 5 0,0 20 3 0,0 20 0 0,0 19 0 0,0 15 0 0,0 13 0 0,0 9 0 0,0 7 0 0,0 5 0 0,0 4 0 0",
    ],
    [
      "desktop",
      1440,
      900,
      "27 49 76 34,27 48 76 34,27 48 76 34,26 49 76 34,25 49 75 35,25 49 75 36,24 49 75 36,24 50 76 38,24 51 76 38,23 51 76 38,22 51 75 37,22 51 75 36,22 51 75 36,23 51 74 36,24 52 74 37,26 53 74 38,27 53 74 38,28 53 74 38,29 52 73 37,30 52 74 36,32 52 74 36,33 52 74 35,34 52 74 34,35 52 74 35,36 52 74 36,38 52 74 38,39 52 75 39,40 52 75 40,41 52 75 41,42 52 74 42,43 51 73 43,43 50 73 43,43 50 72 43,35 24 70 49,35 24 70 49,35 24 70 49,35 24 70 49,34 24 70 48,33 24 69 47,31 24 67 46,28 24 64 43,27 24 62 42,21 24 56 37,21 24 55 36,20 24 54 35,14 24 47 31,12 24 44 29,10 24 41 27,4 24 34 24,4 24 34 23,2 24 32 22,0 24 30 21,0 24 25 18,0 24 24 17,0 24 23 16,0 24 18 13,0 24 17 13,0 24 15 11,0 24 12 9,0 24 12 8,0 24 11 8,0 24 9 6,0 23 9 4,0 23 7 3,0 23 6 2,0 21 4 0,0 20 3 0,0 20 2 0,0 16 0 0,0 14 0 0,0 10 0 0,0 8 0 0,0 5 0 0,0 4 0 0",
    ],
    [
      "desktop",
      1920,
      1080,
      "40 30 75 40,40 28 75 40,40 30 75 40,40 30 75 40,39 30 75 39,39 30 74 39,39 30 75 39,39 32 75 39,38 32 75 38,37 32 74 38,37 32 74 40,38 31 74 40,38 31 73 40,38 32 72 39,38 32 72 38,38 33 72 38,37 33 73 38,37 33 73 37,37 32 73 37,37 32 74 37,37 32 74 37,37 33 74 37,37 34 74 37,37 34 74 37,38 34 73 38,40 33 73 40,41 32 73 41,42 32 73 42,43 32 73 43,44 31 73 44,44 30 72 44,44 29 72 44,44 29 72 44,35 34 69 49,35 34 69 49,35 34 69 49,35 34 69 49,34 34 69 48,33 34 68 47,31 34 66 46,28 34 63 43,27 34 61 42,22 32 55 37,21 32 54 37,20 32 53 36,14 32 46 31,13 32 44 30,10 32 41 28,5 32 34 24,4 32 33 23,3 32 31 22,0 32 29 21,0 32 24 18,0 32 24 17,0 32 22 16,0 32 18 13,0 32 18 13,0 32 15 11,0 32 13 9,0 32 12 8,0 32 12 8,0 32 10 6,0 32 9 4,0 32 6 3,0 32 5 2,0 30 4 0,0 29 3 0,0 29 2 0,0 26 0 0,0 24 0 0,0 20 0 0,0 18 0 0,0 16 0 0,0 15 0 0",
    ],
    [
      "wide",
      2560,
      1080,
      "39 39 68 43,39 38 68 43,39 38 68 43,39 39 68 43,38 39 68 43,37 39 68 43,37 39 68 43,37 39 68 43,37 39 67 43,36 39 66 43,36 39 65 43,37 39 66 42,37 38 66 42,37 39 66 42,36 41 66 42,36 41 66 43,36 41 66 43,36 40 66 43,36 40 66 43,36 40 65 43,36 39 64 42,36 39 64 43,36 40 64 43,37 40 63 43,38 40 63 42,39 39 63 43,40 39 63 43,41 39 63 43,43 39 63 43,44 39 62 44,44 38 62 44,44 37 62 44,43 37 61 43,40 56 69 49,40 56 69 49,40 56 69 49,40 56 69 48,40 56 69 48,40 56 68 47,40 56 66 46,40 56 63 43,38 56 60 42,32 56 55 37,31 56 54 36,30 56 52 35,25 56 45 31,24 56 43 29,22 56 40 27,17 56 33 23,16 56 32 22,15 56 31 21,14 56 28 20,10 56 24 17,10 56 23 16,9 56 22 15,5 56 18 12,5 56 17 12,3 56 14 10,0 56 14 8,0 56 13 7,0 56 12 7,0 56 10 5,0 55 8 4,0 55 6 3,0 55 5 2,0 54 4 0,0 53 2 0,0 53 2 0,0 51 0 0,0 49 0 0,0 47 0 0,0 46 0 0,0 44 0 0,0 44 0 0",
    ],
  ] as [string, number, number, string][],
};
const CROPS: [string, string][] = [
  ["side", "(min-width: 560px) and (max-height: 479.98px)"],
  ["wide", "(min-aspect-ratio: 2 / 1)"],
  ["desktop", "(min-width: 1024px)"],
  ["tablet", "(min-width: 600px)"],
  ["tall", "(max-aspect-ratio: 1 / 2)"],
  ["phone", "all"],
];

/** Background video: play/pause control, loop dissolve, shades and crop per shot (js/hero.js). */
function wireVideo(root: HTMLElement): () => void {
  const scope = createScope();
  const { on } = scope;
  const video = root.querySelector<HTMLVideoElement>("[data-hero-video]");
  const toggle = root.querySelector<HTMLButtonElement>("[data-hero-toggle]");
  if (video === null || toggle === null) {
    return noop;
  }

  // The markup has no autoplay attribute: with reduced motion the poster stays.
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  let wanted = !mq.matches; // what the user wants; off-screen and hidden-tab pauses do not change it
  let inView = true;
  let broken = false;
  let started = false;

  // The control names what it will do: "Pause" while the film runs, and also during the short wait
  // before it starts on its own (a click then cancels the start), so the icon never changes by
  // itself; "Play" whenever the film is stopped and will not start without the visitor.
  const pending = () => wanted && !started && !broken;
  function paint() {
    if (toggle === null || video === null) {
      return;
    }
    const running = !video.paused || pending();
    toggle.dataset.state = running ? "playing" : "paused";
    toggle.setAttribute(
      "aria-label",
      running ? "Pause background video" : "Play background video",
    );
  }
  on(video, "play", paint);
  on(video, "playing", paint);
  on(video, "pause", paint);

  const DISSOLVE = 0.5;
  let raf = 0;
  let shown = 1;

  function show(o: number) {
    if (video === null || o === shown) {
      return;
    }
    shown = o;
    video.style.opacity = o === 1 ? "" : o.toFixed(3);
  }

  let shadeKey = "";
  let rows: number[][] | null = null;
  let rowsFor = "";

  // The rows for this viewport: [time, head, low, corner, head with the recruitment line].
  function table() {
    let name = "phone";
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (const [cropName, query] of CROPS) {
      if (window.matchMedia(query).matches) {
        name = cropName;
        break;
      }
    }
    let best: [string, number, number, string] | null = null;
    let bestD = Infinity;
    for (const s of SHADES.sizes) {
      if (s[0] !== name) {
        continue;
      }
      const d = Math.abs(Math.log(s[1] / w)) + Math.abs(Math.log(s[2] / h));
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    if (best === null) {
      return null;
    }
    if (rowsFor !== best[3]) {
      rowsFor = best[3];
      rows = best[3]
        .split(",")
        .map((entry, index) => [
          SHADES.times[index],
          ...entry.split(" ").map((n) => Number(n) / 100),
        ]);
    }
    return rows;
  }

  function shadeAt(t: number) {
    const r = table();
    if (r === null) {
      return null;
    }
    const after = t >= CUT;
    let a: number[] | null = null;
    let b: number[] | null = null;
    for (const row of r) {
      if (row[0] >= CUT !== after) {
        continue;
      }
      if (row[0] <= t) {
        a = row;
      } else {
        b = row;
        break;
      }
    }
    a ??= b;
    b ??= a;
    if (a === null || b === null) {
      return null;
    }
    const k = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0;
    const out: number[] = [];
    for (let index = 1; index < 5; index++) {
      out.push(a[index] + (b[index] - a[index]) * k);
    }
    return out;
  }

  // ---------- Crop per shot ----------
  // The flight has its own crop where its viewport shape gives one (--hero-pos-flight), so the rocket climbs
  // beside the copy. It changes on the cut and nowhere else. While the film plays, the frame about
  // to be shown says which shot it is (requestVideoFrameCallback), so the crop and the cut land on
  // the same frame; currentTime is used when paused, and where that is missing.
  let flight = false;
  const byFrame = typeof video.requestVideoFrameCallback === "function";
  function crop(isFlight: boolean) {
    if (isFlight === flight) {
      return;
    }
    flight = isFlight;
    root.classList.toggle("hero--flight", flight);
  }

  function shade() {
    if (video === null) {
      return;
    }
    let t = video.currentTime || 0;
    const playing = !video.paused;
    // While the film plays, currentTime can lead or trail the frame on screen by a frame. Where the
    // frame itself says which shot it is (see Crop per shot), take the values of that shot.
    if (playing && byFrame && Math.abs(t - CUT) < 0.1) {
      t = flight ? Math.max(t, CUT) : Math.min(t, CUT - 0.001);
    }
    const v = shadeAt(t);
    if (v === null) {
      return;
    }
    // Where it cannot: around the cut, cover both shots.
    if (playing && !byFrame && Math.abs(t - CUT) < 0.05) {
      const w = shadeAt(t < CUT ? CUT : CUT - 0.01);
      if (w !== null) {
        for (let index = 0; index < 4; index++) {
          v[index] = Math.max(v[index], w[index]);
        }
      }
    }
    // During the loop's dissolve the still (frame 0) shows through: move to its values, so the
    // restart is not a step. Up runs ahead of the picture (the still is the brighter one), down
    // keeps pace with it.
    if (shown < 1) {
      const w = shadeAt(0);
      if (w !== null) {
        for (let index = 0; index < 4; index++) {
          v[index] +=
            (w[index] - v[index]) *
            (w[index] > v[index] ? Math.min(1, (1 - shown) * 1.5) : 1 - shown);
        }
      }
    }
    v[0] = root.classList.contains("hero--status") ? v[3] : v[0];
    const key = `${v[0].toFixed(2)} ${v[1].toFixed(2)} ${v[2].toFixed(2)}`;
    if (key === shadeKey) {
      return;
    }
    shadeKey = key;
    root.style.setProperty("--hero-o-head", v[0].toFixed(2));
    root.style.setProperty("--hero-o-low", v[1].toFixed(2));
    root.style.setProperty("--hero-o-corner", v[2].toFixed(2));
  }

  function unshade() {
    shadeKey = "";
    root.style.removeProperty("--hero-o-head");
    root.style.removeProperty("--hero-o-low");
    root.style.removeProperty("--hero-o-corner");
  }
  // The recruitment line can appear or go, or the viewport change, while the film is paused.
  function reshade() {
    if (shadeKey) {
      shadeKey = "";
      shade();
    }
  }
  on(window, "resize", reshade);
  const statusObserver = new MutationObserver(reshade);
  statusObserver.observe(root, {
    attributes: true,
    attributeFilter: ["class"],
  });
  scope.add(() => {
    statusObserver.disconnect();
  });

  let frameHandle = 0;
  function onVideoFrame(_now: number, meta: VideoFrameCallbackMetadata) {
    if (video === null || !scope.alive) {
      return;
    }
    if (!broken) {
      crop(meta.mediaTime >= CUT - 0.02);
    } // frame times are rounded: half a frame of slack
    frameHandle = video.requestVideoFrameCallback(onVideoFrame);
  }
  if (byFrame) {
    frameHandle = video.requestVideoFrameCallback(onVideoFrame);
    scope.add(() => {
      video.cancelVideoFrameCallback(frameHandle);
    });
  }

  function fade() {
    if (broken || video === null) {
      return;
    }
    const left = video.duration - video.currentTime; // NaN until metadata is in: stays fully shown
    show(left < DISSOLVE ? Math.max(0, left / DISSOLVE) : 1);
    if (!byFrame || video.paused) {
      crop(video.currentTime >= CUT);
    }
    shade();
  }

  // rAF for a smooth ramp; timeupdate and seeked as a backstop when rAF is throttled, so the video
  // never stays faded after the loop restarts.
  function frame() {
    raf = 0;
    if (broken || video === null || video.paused) {
      return;
    }
    fade();
    raf = scope.frame(frame);
  }
  on(video, "timeupdate", fade);
  on(video, "seeked", fade);

  function watch() {
    if (!raf) {
      raf = scope.frame(frame);
    }
  }

  // The film starts once the load sequence (the CSS load sequence, done by 1.5s) has settled over the still of
  // its first frame, so the entrance and the footage never move at the same time.
  const START_AFTER = 1600;

  function sync() {
    if (broken || video === null) {
      return;
    }
    if (wanted && inView && !document.hidden && started) {
      video.play().catch((error: unknown) => {
        // Autoplay refused: keep the poster and offer Play. Interrupted play() calls are not errors.
        if (error instanceof DOMException && error.name === "NotAllowedError") {
          wanted = false;
          paint();
        }
      });
    } else if (!video.paused) {
      video.pause();
    }
  }

  function fail() {
    if (broken || toggle === null) {
      return;
    }
    broken = true;
    show(1);
    unshade(); // the still stays: back to frame 0's shades from HERO_VARS
    // Nothing left to control, so the button goes; the poster stays. Keep keyboard focus in the hero.
    if (document.activeElement === toggle) {
      const links = root.querySelectorAll<HTMLElement>("[data-hero-actions] a");
      [...links].at(-1)?.focus();
    }
    toggle.hidden = true;
  }

  video.muted = true;
  on(video, "playing", watch);

  if (video.error === null) {
    on(video, "error", fail);
    toggle.hidden = false;
    paint();
    shade(); // frame 0's values for this exact size (HERO_VARS covers every size of the crop)
  } else {
    fail();
  }

  // The click does what the label said: Pause if the film is running or about to start (the start
  // is then cancelled), otherwise Play, at once.
  on(toggle, "click", () => {
    wanted = pending() ? false : video.paused;
    started = true;
    sync();
    paint();
  });

  on(document, "visibilitychange", sync);

  scope.timeout(
    () => {
      started = true;
      sync();
    },
    wanted ? START_AFTER : 0,
  );
  // The observer pauses the film whenever the hero is off screen.
  const io = new IntersectionObserver((entries) => {
    inView = entries.at(-1)?.isIntersecting ?? inView;
    sync();
  });
  io.observe(root);
  scope.add(() => {
    io.disconnect();
  });

  on(mq, "change", () => {
    if (mq.matches && wanted) {
      wanted = false;
      sync();
      paint();
    }
  });

  return () => {
    scope.dispose();
    video.pause();
    video.style.opacity = "";
    unshade();
    root.classList.remove("hero--flight");
    toggle.hidden = true;
  };
}
