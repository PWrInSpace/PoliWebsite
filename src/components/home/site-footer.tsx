"use client";

import { clsx } from "clsx";
import { Fragment, useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

import { contact, projects, rockets, sitemap, social } from "@/data/home";
import { createScope, noop } from "@/lib/home/motion";
import { useToday } from "@/lib/home/use-today";

import { ArrowIcon, LogoMark } from "./primitives";

const NEW_TAB = " (opens in a new tab)";
const STAGGER = 12; // ms between letters in the hover roll
const ROLL = 300; // ms per letter on entry (see LETTER)
const ROLL_MAX = 400; // ms for the whole roll, however long the label

const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
/** The letters of a label as the reader sees them (grapheme clusters). */
const letters = (s: string) => [...segmenter.segment(s)].map((g) => g.segment);

interface FooterLinkData {
  label: string;
  href: string;
  external?: boolean;
}

/* Footer text styles. "small" is the 13px / 500 caption style (headings, labels, legal lines). */
const CAPTION = "text-small text-mute";

/* A footer link: 44px tall for touch (30px rows for a mouse, with a 44px hit box), the focus ring
   hugging the text; on touch it dims at once on press and recovers in 150ms. */
const LINK = clsx(
  "group/link relative -mx-2.5 inline-flex min-h-11 items-center px-2.5",
  "text-base leading-(--footer-link-lh) font-medium tracking-[-0.005em] text-fg",
  "[-webkit-tap-highlight-color:transparent] focus-visible:outline-offset-[-5px]",
  "pointer-fine:min-h-[30px] pointer-fine:focus-visible:outline-offset-[-2px]",
  "pointer-fine:before:absolute pointer-fine:before:inset-x-0 pointer-fine:before:-inset-y-[7px] pointer-fine:before:content-['']",
  "touch:transition-opacity touch:duration-150 touch:ease-out touch:active:opacity-55 touch:active:duration-0",
);

/* The label: an accent underline grows from the left on hover and keyboard focus (fine pointers). */
const LABEL = clsx(
  "relative inline-block",
  "pointer-fine:after:absolute pointer-fine:after:inset-x-0 pointer-fine:after:-bottom-[3px] pointer-fine:after:h-px pointer-fine:after:content-['']",
  "pointer-fine:after:origin-left pointer-fine:after:scale-x-0 pointer-fine:after:bg-focus",
  "pointer-fine:after:transition-transform pointer-fine:after:duration-(--t-ui) pointer-fine:after:ease-out",
  "pointer-fine:group-hover/link:after:scale-x-100 pointer-fine:group-focus-visible/link:after:scale-x-100",
  "motion-reduce:after:transition-none",
);

/* Each word is a clip box with 0.2em of room above and below, so diacritics and descenders are
   never cut; the negative margins give that room back. */
const WORD = "-my-[0.2em] inline-block overflow-hidden py-[0.2em] align-top";

/* Each letter rolls up one line (--footer-roll) to reveal its copy underneath (::after, real text,
   so it renders identically). Entry: 300ms per letter, staggered by --step; exit: all at once in
   200ms. Fine pointers and motion allowed only. */
const LETTER = clsx(
  "inline-block whitespace-pre",
  "pointer-fine:relative pointer-fine:transition-transform pointer-fine:duration-200 pointer-fine:ease-out",
  "motion-safe:pointer-fine:after:absolute motion-safe:pointer-fine:after:top-(--footer-roll) motion-safe:pointer-fine:after:left-0 motion-safe:pointer-fine:after:content-[attr(data-ch)]",
  "motion-safe:pointer-fine:group-hover/link:-translate-y-(--footer-roll) motion-safe:pointer-fine:group-focus-visible/link:-translate-y-(--footer-roll)",
  "motion-safe:pointer-fine:group-hover/link:duration-300 motion-safe:pointer-fine:group-focus-visible/link:duration-300",
  "motion-safe:pointer-fine:group-hover/link:delay-[calc(var(--i,0)*var(--step,12ms))] motion-safe:pointer-fine:group-focus-visible/link:delay-[calc(var(--i,0)*var(--step,12ms))]",
  "motion-reduce:transition-none",
);

/* ---------- Per-letter roll ----------
   The visible label is split into letters. The link's accessible name comes from aria-label, and
   the letters are the only copy of the text on the page, so selecting or copying gives the label
   once. Words are separate clip boxes so labels can still wrap between words, and an email may
   break after "@". */
function FooterLink({ label, href, external = false }: FooterLinkData) {
  const text = label.replaceAll(/\s+/g, " ").trim().normalize("NFC");
  const count = letters(text.replaceAll(" ", "")).length;
  // stagger 12ms, shortened on long labels so ROLL + stagger * (count - 1) <= ROLL_MAX
  const step =
    count > 1 ? Math.min(STAGGER, (ROLL_MAX - ROLL) / (count - 1)) : 0;
  let index_ = 0;
  const words: ReactNode[] = text.split(" ").map((word, w) => {
    // allow a line break after "@" in an email address
    const at = word.indexOf("@");
    const parts =
      at > 0 && at < word.length - 1
        ? [word.slice(0, at + 1), word.slice(at + 1)]
        : [word];
    return (
      <Fragment key={w}>
        {w > 0 ? " " : null}
        {parts.map((part, k) => (
          <Fragment key={k}>
            {k > 0 ? <wbr /> : null}
            <span className={WORD} data-footer-word>
              {letters(part).map((ch) => {
                const index = index_++;
                return (
                  <span
                    key={index}
                    className={LETTER}
                    data-ch={ch}
                    style={{ "--i": index } as CSSProperties}
                  >
                    {ch}
                  </span>
                );
              })}
            </span>
          </Fragment>
        ))}
      </Fragment>
    );
  });
  return (
    <a
      className={LINK}
      href={href}
      aria-label={text + (external ? NEW_TAB : "")}
      style={{ "--step": `${step.toFixed(2)}ms` } as CSSProperties}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
    >
      <span className={LABEL} aria-hidden="true">
        {words}
      </span>
      {/* New-tab cue: the same up-and-out arrow as the "Follow on Instagram" button, outside the
          copied text and the accessible name. */}
      {external ? (
        <span
          className="text-mute ml-1.5 inline-flex select-none"
          aria-hidden="true"
        >
          <ArrowIcon direction="out" hidden={false} />
        </span>
      ) : null}
    </a>
  );
}

/* Link lists. On laptop screens (footer-laptop) the three site lists run in two columns of three;
   between 360 and 479px the social list does the same, so no half row stands empty. */
const LIST_TWO_COLUMNS =
  "footer-laptop:grid footer-laptop:grid-flow-col footer-laptop:grid-rows-3 footer-laptop:justify-start footer-laptop:gap-x-4";

function FooterList({
  items,
  className,
  ...rest
}: {
  items: FooterLinkData[];
  className?: string;
  "aria-labelledby"?: string;
}) {
  return (
    <ul className={className} {...rest}>
      {items.map((item) => (
        <li key={item.href} className="block">
          <FooterLink {...item} />
        </li>
      ))}
    </ul>
  );
}

const EXPLORE: FooterLinkData[] = sitemap.map((s) => ({
  label: s.label,
  href: s.href,
}));

const PROJECT_LINKS: FooterLinkData[] = [
  ...["R8", "R7"].flatMap((id) => {
    const r = rockets.find((x) => x.id === id);
    return r === undefined
      ? []
      : [{ label: `${r.id} ${r.name}`, href: `/projects#${id.toLowerCase()}` }];
  }),
  ...["nova", "celestia"].flatMap((id) => {
    const p = projects.find((x) => x.id === id);
    return p === undefined ? [] : [{ label: p.name, href: `/projects#${id}` }];
  }),
  { label: "All rockets", href: "/projects" },
];

const SOCIAL: FooterLinkData[] = social.map((s) => ({
  label: s.name,
  href: s.url,
  external: true,
}));

// "ul. Łukasiewicza 5/7, 50-370 Wrocław" -> street on line one, postcode and city on line two
function TwoLines({ text }: { text: string }) {
  const cut = text.indexOf(", ");
  if (cut === -1) {
    return text;
  }
  return (
    <>
      {text.slice(0, cut + 1)}
      <br /> {text.slice(cut + 2)}
    </>
  );
}

/* A link column: a quarter of the row, half below 900px, the full row below 360px; one sixth when
   the columns and the legal block share a row (footer-row). */
const COLUMN =
  "col-span-3 min-w-0 max-[899px]:col-span-6 max-[359px]:col-span-full footer-row:col-span-2 footer-laptop:flex-none";
const COLUMN_TITLE = clsx(CAPTION, "mb-0.5 pointer-fine:mb-1.5");

/*
  Scene geometry, in logo units (u). The logo's painted bounds are x 0..115.762, y 0..41.1907; the
  viewBox stops at x 115.51, so at width 100% the letters touch both page edges. Landmarks:
    "PWR"            x 0..36.5,      y 23.52..32.22
    tower            x 37.75..55.18, y 0..40.97
    "IN SPACE" caps  x 37.75..115.5, y 32.34..41.0 (8.66u tall); the E's bottom bar is y 39.44..41.01
  The crop is set by letter height: --footer-cut-u of the stage hangs below the page edge. 1.19u
  puts the edge at y 40.0, so 88.5% of every "IN SPACE" letter shows and the E keeps 0.56u of its
  bottom bar (it would read as an F if that bar went). Objects are placed by their centre:
  left = x / 115.51, top = y / 41.1907 of the stage, width = w / 115.51, so they keep their place on
  the letters at every width. Each cut-out box (--ar) is the PNG's painted area; --iw, --il and --it
  place the full PNG in it, dropping the transparent margin.
*/
const FLOATERS = [
  {
    // R4 Lynx, far back on the right: 14u long at -24deg, centre (101u, 12.4u), above the C, so the
    // depth cues bracket the wordmark. Softened by blur and haze. On phones: 30.7u long, rising 16px
    // above the logo top at the left, fins cropped by the left edge.
    key: "far",
    depth: "0.3",
    src: "/assets/rockets/r4.png",
    w: 200,
    h: 1656,
    object: clsx(
      "z-0 opacity-85",
      "[--x:87.4%] [--y:30%] [--w:1.065%] [--r:-24deg] [--ar:135/1536] [--iw:148.148%] [--il:-24.444%] [--it:-3.906%]",
      "[--bob:clamp(2px,0.35vw,5px)] [--bob-t:5s] [--bob-d:-2s] [--tilt:1.2deg] [--tilt-t:6.5s] [--tilt-d:-4s]",
      "max-[599px]:[--x:6%] max-[599px]:[--y:-16px] max-[599px]:[--w:2.3%] max-[599px]:[--r:43deg]",
    ),
    float: "blur-[1px] max-[599px]:blur-none",
    image: "",
  },
  {
    // R7 Together, the levitating hero: 37u long at 38deg, centre (81.9u, 13.58u). Nose at y -1u,
    // lowest fin 3u above the P and A of "space". Phones: 50u at 34deg, nose at y -14u. Laptops
    // below 1520px: 12% smaller with its lowest fin kept in place.
    key: "r7",
    depth: "0.65",
    src: "/assets/rockets/r7.png",
    w: 274,
    h: 2023,
    object: clsx(
      "z-2",
      "[--x:70.9%] [--y:32.97%] [--w:3.296%] [--r:38deg] [--ar:203/1973] [--iw:134.975%] [--il:-17.241%] [--it:-1.47%]",
      "[--bob:clamp(4px,0.7vw,10px)] [--bob-t:3.5s] [--bob-d:-1.1s] [--tilt:1.5deg] [--tilt-t:4.65s] [--tilt-d:-3.3s]",
      "max-[599px]:[--x:74.45%] max-[599px]:[--y:16.3%] max-[599px]:[--w:4.453%] max-[599px]:[--r:34deg]",
      "footer-laptop-narrow:[--y:37.56%] footer-laptop-narrow:[--w:2.9%]",
    ),
    float:
      "drop-shadow-[0_18px_16px_color-mix(in_srgb,var(--ink)_18%,transparent)] max-[599px]:drop-shadow-[0_10px_10px_color-mix(in_srgb,var(--ink)_18%,transparent)]",
    image: "",
  },
  {
    // NOVA engine, in front: 4.6u wide at -22deg. Its lower flange crosses the top of the W's right
    // arm only. The CAD render's chamber is pulled down to brushed metal and its green edges muted.
    key: "nova",
    depth: "1",
    src: "/assets/img/nova-engine-model.png",
    w: 381,
    h: 756,
    object: clsx(
      "z-3",
      "[--x:18.27%] [--y:47.85%] [--w:3.982%] [--r:-22deg] [--ar:302/664] [--iw:126.159%] [--il:-12.583%] [--it:-7.229%]",
      "[--bob:clamp(3px,0.5vw,7px)] [--bob-t:4.2s] [--bob-d:-2.6s] [--tilt:2.5deg] [--tilt-t:5.6s] [--tilt-d:-0.7s]",
      "max-[599px]:[--x:16.4%] max-[599px]:[--y:42%] max-[599px]:[--w:7%]",
    ),
    float:
      "drop-shadow-[0_20px_18px_color-mix(in_srgb,var(--ink)_20%,transparent)] max-[599px]:drop-shadow-[0_10px_10px_color-mix(in_srgb,var(--ink)_20%,transparent)]",
    image: "brightness-80 contrast-110 saturate-30",
  },
];

/* University and faculty marks: the white web logos, inked with a filter (brightness 0, then
   lifted to #0b0b0b, within 1% of --ink). */
const MARK = "flex min-w-0 flex-none items-center gap-3";
const MARK_INK = "brightness-0 invert-[0.045]";

export function SiteFooter() {
  const rootRef = useRef<HTMLElement>(null);
  const today = useToday();

  useEffect(() => {
    const root = rootRef.current;
    if (root === null) {
      return;
    }
    return wireFooter(root);
  }, []);

  return (
    <footer
      ref={rootRef}
      id="contact"
      className={clsx(
        "bg-bg text-fg relative overflow-clip",
        "[--footer-cut-u:1.19] [--footer-link-lh:1.375] max-[599px]:[--footer-cut-u:0.95]",
        // the roll distance: line height + 0.4em of clip padding
        "[--footer-roll:1.775em] [--footer-sine:cubic-bezier(0.37,0,0.63,1)]",
      )}
      data-theme="light"
      aria-label="PWr in Space"
    >
      {/* The footer lands whole on the last screen: stacked (columns, legal row, scene) where the
          screen is tall enough, else one row with the legal block as a right-hand column
          (footer-row), else one row with two-column lists (footer-laptop). */}
      <div
        className={clsx(
          "page-wrap",
          "footer-row:grid footer-row:grid-cols-12 footer-row:items-start footer-row:gap-x-gap footer-row:pt-[clamp(32px,2.8vw,48px)] footer-row:pb-6",
          "footer-laptop:flex footer-laptop:items-start footer-laptop:justify-between footer-laptop:gap-x-gap footer-laptop:pt-8 footer-laptop:pb-[clamp(8px,calc(100vh-34.63vw-140px),48px)]",
        )}
      >
        <div className="gap-x-gap footer-row:contents grid grid-cols-12 gap-y-10 pt-[clamp(32px,2.8vw,48px)] pb-8">
          <nav className={COLUMN} aria-labelledby="footer-h-explore">
            <h2 id="footer-h-explore" className={COLUMN_TITLE}>
              Explore
            </h2>
            <FooterList items={EXPLORE} className={LIST_TWO_COLUMNS} />
          </nav>

          <nav className={COLUMN} aria-labelledby="footer-h-projects">
            <h2 id="footer-h-projects" className={COLUMN_TITLE}>
              Rockets and projects
            </h2>
            <FooterList items={PROJECT_LINKS} className={LIST_TWO_COLUMNS} />
          </nav>

          <div
            className={clsx(COLUMN, "min-[360px]:max-[479px]:col-span-full")}
          >
            <h2 id="footer-h-follow" className={COLUMN_TITLE}>
              Follow
            </h2>
            <FooterList
              items={SOCIAL}
              aria-labelledby="footer-h-follow"
              className={clsx(
                LIST_TWO_COLUMNS,
                "min-[360px]:max-[479px]:gap-x-gap min-[360px]:max-[479px]:grid min-[360px]:max-[479px]:grid-flow-col min-[360px]:max-[479px]:grid-cols-2 min-[360px]:max-[479px]:grid-rows-3",
              )}
            />
          </div>

          {/* Below 480px contact takes the full row, so the address never breaks at "@". */}
          <div
            className={clsx(
              COLUMN,
              "footer-row:col-span-3 max-[479px]:col-span-full",
            )}
          >
            <h2 id="footer-h-contact" className={COLUMN_TITLE}>
              Contact
            </h2>
            <div>
              <FooterList
                items={[
                  { label: contact.email, href: `mailto:${contact.email}` },
                ]}
              />
              <address
                className={clsx(
                  "mt-2 grid gap-3 text-[15px] leading-normal not-italic",
                  "max-[479px]:gap-x-gap max-[479px]:grid-cols-2 max-[359px]:grid-cols-1",
                  "footer-laptop:mt-1 footer-laptop:grid-cols-[auto_auto] footer-laptop:gap-x-gap footer-laptop:leading-[1.4]",
                )}
              >
                {(
                  [
                    ["Faculty", contact.location],
                    ["Workshop", contact.workshop],
                  ] as const
                ).map(([label, value]) => (
                  <p key={label}>
                    <span className={clsx(CAPTION, "mb-0.5 block")}>
                      {label}
                    </span>
                    <TwoLines text={value} />
                  </p>
                ))}
              </address>
            </div>
          </div>
        </div>

        {/* Legal: a ruled row (copyright, marks, privacy); a right-hand column when it shares the
            row with the links (marks first); on laptops two columns, one below 1520px. */}
        <div
          className={clsx(
            CAPTION,
            "gap-x-gap border-line grid grid-cols-12 items-center gap-y-4 border-t py-3",
            "max-[959px]:grid-cols-[minmax(0,1fr)_auto]",
            "footer-row:col-span-3 footer-row:flex footer-row:flex-col footer-row:items-end footer-row:gap-3 footer-row:border-t-0 footer-row:p-0 footer-row:text-right",
            "footer-laptop:grid footer-laptop:flex-none footer-laptop:grid-cols-[auto_auto] footer-laptop:items-start footer-laptop:gap-x-gap footer-laptop:gap-y-5 footer-laptop:text-left",
            "footer-laptop-narrow:flex footer-laptop-narrow:flex-col footer-laptop-narrow:items-start footer-laptop-narrow:gap-0.5",
          )}
        >
          <p className="footer-laptop:col-[1] footer-laptop:row-[2] col-[1/span_3] tabular-nums max-[959px]:col-[1] max-[959px]:row-[2]">
            © {today?.y ?? 2026} PWr in Space
          </p>
          <ul
            className={clsx(
              "col-[4/span_6] flex items-center gap-8",
              "max-[959px]:col-[1/-1] max-[959px]:row-[1]",
              "max-[599px]:gap-x-gap max-[599px]:grid max-[599px]:grid-cols-2 max-[399px]:grid-cols-1 max-[399px]:gap-y-3",
              "footer-row:-order-1 footer-row:flex footer-row:flex-col footer-row:items-end footer-row:gap-3",
              "footer-laptop:col-[1/-1] footer-laptop:row-[1] footer-laptop:flex-row footer-laptop:items-center footer-laptop:gap-6",
              "footer-laptop-narrow:mb-2 footer-laptop-narrow:flex-col footer-laptop-narrow:items-start footer-laptop-narrow:gap-2",
            )}
          >
            <li className={MARK}>
              {/* Phones: 173 x 36, so the lockup lettering stays readable. */}
              <img
                className={clsx(
                  MARK_INK,
                  "footer-laptop-narrow:h-8 h-9 w-auto min-[900px]:h-10",
                  "max-[599px]:aspect-[395/82] max-[599px]:h-auto max-[599px]:max-h-9 max-[599px]:max-w-full",
                  "max-[399px]:w-[173px] max-[399px]:max-w-none",
                )}
                src="/assets/partners/web/pwr.png"
                width="395"
                height="82"
                alt="Wrocław University of Science and Technology"
                loading="lazy"
                decoding="async"
              />
            </li>
            <li className={MARK}>
              <img
                className={clsx(
                  MARK_INK,
                  "footer-laptop-narrow:h-8 h-9 w-auto max-[599px]:h-8 min-[900px]:h-10",
                )}
                src="/assets/partners/web/w10-mechanical.png"
                width="108"
                height="108"
                alt=""
                loading="lazy"
                decoding="async"
              />
              <span className="text-mute max-w-[12em] text-[13px] leading-[1.3] font-medium text-balance max-[599px]:text-[12px]">
                Faculty of Mechanical Engineering
              </span>
            </li>
          </ul>
          <p className="footer-laptop:col-[2] footer-laptop:row-[2] col-[10/span_3] justify-self-end text-right whitespace-nowrap max-[959px]:col-[2] max-[959px]:row-[2]">
            [Privacy policy]
          </p>
        </div>
      </div>

      {/* Scene: haze, the giant logo planted at the page bottom, floating club hardware. The top
          padding is the room above the logo: the R7 nose sits 1u above it, plus its float and
          parallax travel (14u on phones, where the hardware grows relative to the logo). */}
      <div className="bg-footer-haze footer-row:pt-0 relative flow-root pt-[calc(100%/115.51+36px)] max-[599px]:pt-[calc(1400%/115.51+28px)]">
        <div className="relative isolate mb-[calc(-100%*var(--footer-cut-u)/115.51)]">
          <LogoMark
            className="text-ink relative z-1 block h-auto w-full max-w-none"
            viewBox="0 0 115.51 41.1907"
            width="115.51"
            height="41.1907"
            xmlns="http://www.w3.org/2000/svg"
          />

          {/* Real club hardware only. */}
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            {FLOATERS.map((f) => (
              <div
                key={f.key}
                className={clsx(
                  "absolute top-(--y) left-(--x) w-(--w) -translate-1/2",
                  f.object,
                )}
                data-depth={f.depth}
              >
                {/* Mouse parallax layer: promoted only while on screen with a fine pointer. */}
                <div
                  className="motion-safe:in-[.is-live]:will-change-transform"
                  data-footer-par
                >
                  <div
                    className={clsx(
                      "animate-footer-float in-[.is-offscreen]:[animation-play-state:paused] motion-reduce:animate-none",
                      f.float,
                    )}
                  >
                    <div className="relative aspect-(--ar) rotate-(--r) overflow-hidden">
                      <img
                        className={clsx(
                          "absolute top-(--it) left-(--il) h-auto w-(--iw) max-w-none",
                          f.image,
                        )}
                        src={f.src}
                        width={f.w}
                        height={f.h}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

const MAX = 12; // px of parallax at depth 1
const clamp = (v: number) => (v < -1 ? -1 : Math.min(v, 1));

/* Kerning for the split labels, and the light mouse parallax of the floating objects
   (js/footer.js). The float loop itself is a CSS animation (animate-footer-float). */
function wireFooter(root: HTMLElement): () => void {
  const scope = createScope();
  const { on } = scope;

  /* Letters in separate boxes lose the font's kerning. Measure the kerned advances on an unsplit
     copy of each word and give each letter the difference back as a margin. */
  function kern() {
    for (const box of root.querySelectorAll<HTMLElement>(
      "[data-footer-word]",
    )) {
      const chars = [...box.children] as HTMLElement[];
      if (chars.length < 2 || box.parentNode === null) {
        continue;
      }
      const probe = document.createElement("span");
      probe.style.cssText =
        "position:absolute;left:0;top:0;visibility:hidden;white-space:pre;pointer-events:none";
      let string_ = "";
      for (const c of chars) {
        c.style.marginRight = "";
        string_ += c.textContent;
      }
      const tn = document.createTextNode(string_);
      probe.append(tn);
      box.before(probe);
      const fs = Number.parseFloat(getComputedStyle(box).fontSize) || 16;
      const r = document.createRange();
      let off = 0;
      const lefts: number[] = [];
      for (const c of chars) {
        const length_ = c.textContent.length;
        r.setStart(tn, off);
        r.setEnd(tn, off + length_);
        lefts.push(r.getBoundingClientRect().left);
        off += length_;
      }
      for (let c = 0; c < chars.length - 1; c++) {
        const advance = lefts[c + 1] - lefts[c];
        const width = chars[c].getBoundingClientRect().width;
        const d = advance - width;
        if (Math.abs(d) > 0.05) {
          chars[c].style.marginRight = `${(d / fs).toFixed(4)}em`;
        }
      }
      probe.remove();
    }
  }

  // iOS Safari applies :active (the pressed state of the links) only under a touch listener
  on(root, "touchstart", noop, { passive: true });
  kern();
  void document.fonts.ready.then(() => {
    if (scope.alive) {
      kern();
    }
  });
  on(document.fonts, "loadingdone", kern);

  /* ---------- Mouse parallax (fine pointers only, eased in rAF) ---------- */
  const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mqFine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const layers: { el: HTMLElement; depth: number }[] = [];
  for (const object of root.querySelectorAll<HTMLElement>("[data-depth]")) {
    const par = object.querySelector<HTMLElement>("[data-footer-par]");
    if (par !== null) {
      layers.push({
        el: par,
        depth: Number.parseFloat(object.dataset.depth ?? "") || 0.5,
      });
    }
  }
  let visible = false;
  let running = false;
  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;
  let last = 0;

  const allowed = () => !mqReduce.matches && mqFine.matches;
  // layers are promoted (will-change) only while the parallax can run: on screen, fine pointer
  const live = () => root.classList.toggle("is-live", visible && allowed());
  function apply() {
    for (const layer of layers) {
      const k = -MAX * layer.depth;
      layer.el.style.transform = `translate3d(${(cx * k).toFixed(2)}px,${(cy * k).toFixed(2)}px,0)`;
    }
  }
  function reset() {
    tx = ty = cx = cy = 0;
    for (const layer of layers) {
      layer.el.style.transform = "";
    }
  }
  function step(t: number) {
    if (!visible || !allowed()) {
      running = false;
      return;
    }
    const dt = Math.min(64, t - last);
    last = t;
    const k = 1 - Math.exp(-dt / 160);
    cx += (tx - cx) * k;
    cy += (ty - cy) * k;
    if (Math.abs(tx - cx) < 0.0004 && Math.abs(ty - cy) < 0.0004) {
      cx = tx;
      cy = ty;
      apply();
      running = false;
      return;
    }
    apply();
    scope.frame(step);
  }
  function kick() {
    if (running || !visible || !allowed()) {
      return;
    }
    running = true;
    last = performance.now();
    scope.frame(step);
  }
  function onLeave() {
    tx = 0;
    ty = 0;
    kick();
  }
  function onPrefChange() {
    live();
    if (allowed()) {
      kick();
    } else {
      running = false;
      reset();
    }
  }

  if (layers.length > 0) {
    on(
      window,
      "pointermove",
      (event_) => {
        const pointer = event_ as PointerEvent;
        if (
          pointer.pointerType !== "" &&
          pointer.pointerType !== "mouse" &&
          pointer.pointerType !== "pen"
        ) {
          return;
        }
        tx = clamp((pointer.clientX / window.innerWidth) * 2 - 1);
        ty = clamp((pointer.clientY / window.innerHeight) * 2 - 1);
        kick();
      },
      { passive: true },
    );
    on(document.documentElement, "mouseleave", onLeave);
    on(window, "blur", onLeave);
    on(mqReduce, "change", onPrefChange);
    on(mqFine, "change", onPrefChange);
    const io = new IntersectionObserver((entries) => {
      visible = entries.at(-1)?.isIntersecting ?? visible;
      root.classList.toggle("is-offscreen", !visible);
      live();
      if (visible) {
        kick();
      }
    });
    io.observe(root);
    scope.add(() => {
      io.disconnect();
    });
  }

  return () => {
    scope.dispose();
    reset();
    root.classList.remove("is-live", "is-offscreen");
  };
}
