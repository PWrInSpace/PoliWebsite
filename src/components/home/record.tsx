"use client";

import { clsx } from "clsx";
import { Fragment, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import { achievements, club, factValue } from "@/data/home";
import type { Achievement } from "@/data/home";
import { createScope, noop, onFrame } from "@/lib/home/motion";

/*
  STAND-IN PHOTOS. The club has no captioned photo per competition yet (docs/06-assets.md, "Missing"
  item 3). These are real club photos used as atmosphere only; none shows the event on its card, so
  they are decorative (alt="") and the note after the scene says so.
  Order = card order. layer: far | mid | near (size, speed and depth go together).
  Files: <src>-640.jpg and <src>-<big>.jpg.
*/
const STANDINS: {
  layer: Layer;
  src: string;
  w: number;
  h: number;
  big: number;
  pos?: string;
}[] = [
  { layer: "mid", src: "/assets/img/team-airfield", w: 640, h: 480, big: 1280 },
  {
    layer: "near",
    src: "/assets/img/team-anechoic",
    w: 640,
    h: 480,
    big: 1280,
  },
  { layer: "far", src: "/assets/img/photo-09", w: 640, h: 480, big: 1280 },
  {
    layer: "near",
    src: "/assets/img/celestia-rail",
    w: 640,
    h: 952,
    big: 1170,
    pos: "50% 78%",
  },
  {
    layer: "mid",
    src: "/assets/img/photo-05",
    w: 640,
    h: 480,
    big: 1280,
    pos: "50% 70%",
  },
  {
    layer: "far",
    src: "/assets/img/team-rocket-outdoor",
    w: 640,
    h: 425,
    big: 1280,
  },
  {
    layer: "near",
    src: "/assets/img/photo-07",
    w: 640,
    h: 786,
    big: 1280,
    pos: "50% 38%",
  },
];
const SIZES = "(min-width: 900px) 30vw, (min-width: 600px) 46vw, 92vw";

type Layer = "far" | "mid" | "near";

function Nb({ children }: { children: ReactNode }) {
  return <span className="record-nb">{children}</span>;
}

// Text with its last word glued to `tail` (a year, a rocket designation); units ("m", "ft") and a
// lone "·" stay with the word before them. Glued runs never wrap.
function glue(text: string, tail: string): ReactNode[] {
  const chunks: string[] = [];
  for (const word of text.split(" ")) {
    if (chunks.length > 0 && /^(m|ft|·)$/.test(word)) {
      chunks[chunks.length - 1] += ` ${word}`;
    } else {
      chunks.push(word);
    }
  }
  if (tail) {
    chunks[chunks.length - 1] += ` ${tail}`;
  }
  return chunks.map((chunk, index) => (
    <Fragment key={index}>
      {index > 0 ? " " : null}
      {chunk.includes(" ") ? <Nb>{chunk}</Nb> : chunk}
    </Fragment>
  ));
}

// A detail line this short (with its rocket) stays on one line in the scene.
const detailLength = (it: Achievement) =>
  (it.detail + (it.rocket ? ` · ${it.rocket}` : "")).length;

function RecordCard({ it, index }: { it: Achievement; index: number }) {
  const ph = STANDINS[index % STANDINS.length];
  const small = `${ph.src}-640.jpg`;
  return (
    <li className={`record-card record-card--${ph.layer}`}>
      <div className="record-card__media">
        {/* Sources wait in data attributes, so nothing is fetched before the mode is known. */}
        <img
          className="record-card__img"
          data-src={small}
          data-srcset={`${small} 640w, ${ph.src}-${String(ph.big)}.jpg ${String(ph.big)}w`}
          sizes={SIZES}
          alt=""
          width={ph.w}
          height={ph.h}
          style={(ph.pos ?? "") ? { objectPosition: ph.pos } : undefined}
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="record-card__cap">
        <p className="record-card__event t-small t-num">
          {glue(it.event, String(it.year))}
        </p>
        <p className="record-card__place t-h3">{it.place}</p>
        <p
          className={clsx(
            "record-card__detail t-small t-num",
            detailLength(it) <= 20 && "record-card__detail--short",
          )}
        >
          {glue(it.detail, it.rocket ? `· ${it.rocket}` : "")}
        </p>
      </div>
    </li>
  );
}

const NOTE =
  "[Photos are stand-ins until the club supplies one per competition]";

export function Record() {
  const sectionRef = useRef<HTMLElement>(null);
  // In the pinned scene the stand-in note sits under the headline, inside the stage; otherwise
  // after the grid.
  const [pinned, setPinned] = useState(false);
  const invalidateRef = useRef<(() => void) | null>(null);
  const flights = factValue("flights");

  useEffect(() => {
    const section = sectionRef.current;
    if (section === null) {
      return;
    }
    return wireRecord(section, setPinned, invalidateRef);
  }, []);

  // The note moved: measure the scene again with it in its new place.
  useEffect(() => {
    invalidateRef.current?.();
  }, [pinned]);

  const note = <p className="record-note t-small">{NOTE}</p>;

  return (
    <section
      ref={sectionRef}
      id="record"
      className="record"
      data-theme="dark"
      aria-labelledby="record-title"
    >
      <div className="record-track">
        <div className="record-stage">
          <div className="record-bg" aria-hidden="true">
            <img
              className="record-bg__img"
              src="/assets/img/milky-way-1672.webp"
              alt=""
              width="1672"
              height="941"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="wrap record-wrap">
            <h2 id="record-title" className="record-title t-h2">
              <Nb>{flights} flights</Nb> <Nb>since {club.founded}</Nb>
            </h2>
            {/* Every photo is a stand-in: it carries no information about the event, so it is
                decorative (alt="") and the note says so. */}
            {/* role="list": Safari drops list semantics from lists styled with list-style: none. */}
            {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
            <ol className="record-list" role="list">
              {achievements.map((it, index) => (
                <RecordCard
                  key={`${String(it.year)}-${it.event}`}
                  it={it}
                  index={index}
                />
              ))}
            </ol>
            {pinned ? note : null}
          </div>
        </div>
      </div>
      <div className="wrap record-foot">{pinned ? null : note}</div>
    </section>
  );
}

/*
  Flight record: the one pinned scroll scene (js/record.js).
  - Picks a mode: "pinned" (>= 1200 x 640, motion allowed), "drift" (smaller screens, light photo
    parallax) or "static" (reduced motion).
  - Pinned layout, on resize only: crossing cards are placed so their edges fall between letters
    (fitEdges), photos grow where captions would dominate, then a small search picks the pace so at
    least two cards are on stage, the travel stays near 2.5 screens and every card is whole at a
    keyboard page stop (solve, caught).
  - Pinned: one frame subscriber reads the track's top, then writes one transform per card and one
    scale on the background. Nothing fades or disappears: captions stay on their photos, and the
    headline sits on the colour photos with plain "difference" blending. Everything is cached on
    resize and written only when it changes. Native scroll, no library.
  - Layout: four of the seven cards pass behind the headline, each over different words (left end,
    left of centre, right of centre, and the last, largest card off the right end); the other three
    run in the side lanes. See PLACE and record.css.
*/
const SPEED: Record<Layer, number> = { far: 0.8, mid: 0.9, near: 1 }; // multiples of the scroll distance
const ZOOM = 0.08; // background scale 1.00 -> 1.08 while the scene is pinned
const FIRST = 0.25; // the first card starts HEAD below the headline when the pin begins, or up to this many stage heights lower
const HEAD = 24; // air between the headline's ink and the first card at the pin's start
const STEP = [0.18, 0.36]; // stage heights of scroll between two cards crossing the centre (range)
const AIM = 2.5; // pinned travel aimed for, in stage heights...
const LONG = 2.7; // ...and never longer than about this
const GAP_X = 12; // cards closer than this horizontally count as the same column
const GAP_Y = 32; // minimum vertical air between two cards of one column
const PAGE = 0.875; // a keyboard page step: this share of the viewport minus scroll-padding-top
const ANCHOR = 2; // extra cost (stage heights) worth paying so page stops from #record also show every card
const CATCH = 10; // a card counts as caught by a page stop with this much scroll to spare
const DRIFT = 0.06; // photo parallax in drift mode, share of the frame height
const AIR = 12; // a card closer than this to the headline's ink passes behind it
const EDGE_M = 8; // air between a crossing card's edge and a letter's ink
const CAP_MAX = 0.44; // near captions stay under this share of the card, or the photo grows taller
const CAP_MAX_BACK = 0.42; // far and mid captions
const NOTE_GAP = 48; // the stand-in note sits this far under the headline's ink...
const NOTE_END = 96; // ...and the scene ends this far under the note
const NOTE_RAMP = 0.1; // the note fades in over this many stage heights, once the last card has cleared the headline
const AHEAD = 1.5; // a card's photo starts loading this many stage heights before it enters
// Where each crossing card sits, as a share of the headline's width.
const PLACE = [0, 0, 0.6, 0, 0.35, 0, 0.85];

interface Card {
  el: HTMLElement;
  media: HTMLElement;
  img: HTMLImageElement | null;
  cap: HTMLElement;
  layer: Layer;
  v: number;
  h: number;
  x0: number;
  x1: number;
  c: number;
  half: number;
  full: number;
  capH: number;
  cross: boolean;
  eager: boolean;
  y: number | null;
  shift: number | null;
}

type Mode = "" | "pinned" | "drift" | "static";

function wireRecord(
  section: HTMLElement,
  setPinned: (v: boolean) => void,
  invalidateRef: { current: (() => void) | null },
): () => void {
  const scope = createScope();
  const { on } = scope;
  const track = section.querySelector<HTMLElement>(".record-track");
  const stage = section.querySelector<HTMLElement>(".record-stage");
  const bgImg = section.querySelector<HTMLImageElement>(".record-bg__img");
  const title = section.querySelector<HTMLElement>(".record-title");
  const list = section.querySelector<HTMLElement>(".record-list");
  const wrap = section.querySelector<HTMLElement>(".record-wrap");
  if (
    track === null ||
    stage === null ||
    list === null ||
    title === null ||
    wrap === null
  ) {
    return noop;
  }
  const findNote = () => section.querySelector<HTMLElement>(".record-note");
  let note = findNote();

  const cards: Card[] = [];
  for (const element of list.querySelectorAll<HTMLElement>(".record-card")) {
    const media = element.querySelector<HTMLElement>(".record-card__media");
    const cap = element.querySelector<HTMLElement>(".record-card__cap");
    if (media == null || cap == null) {
      continue;
    }
    const layer: Layer = element.classList.contains("record-card--near")
      ? "near"
      : element.classList.contains("record-card--far")
        ? "far"
        : "mid";
    cards.push({
      el: element,
      media,
      img: element.querySelector<HTMLImageElement>(".record-card__img"),
      cap,
      layer,
      v: SPEED[layer],
      h: 0,
      x0: 0,
      x1: 0,
      c: 0,
      half: 0,
      full: 0, // pinned geometry
      capH: 0, // caption height (sizes its scrim)
      cross: false,
      eager: false,
      y: null,
      shift: null, // last written values
    });
  }
  const n = cards.length;
  if (n === 0) {
    return noop;
  }

  /* ---------- Mode ---------- */
  const mqPin = window.matchMedia(
    "(min-width: 1200px) and (min-height: 640px)",
  );
  const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let mode: Mode = "";
  let dirty = true; // sizes need re-reading
  let ioLive = false; // section within a screen of the viewport (observer)
  let documentTop = 0;
  let documentH = 0; // section position in the document, cached on resize and load
  let wasLive: boolean | null = null;
  let H = 0; // stage height
  let T = 0; // scroll distance of the pinned scene
  let dpr = 1;
  const ink = { top: 0, bottom: 0, left: 0, right: 0 }; // headline letters, stage coordinates
  const band = { top: 0, bottom: 0 }; // headline line box, stage coordinates
  let glyphs: [number, number, number, number, number][] = []; // each letter's ink [left, right, word], stage coordinates
  let wordGap = 0; // the widest space between two words of the headline
  let noteS = 0; // scroll at which the note starts to appear
  let noteOp: number | null = null;
  let lastScale: number | null = null;
  let lastLane: number | null = null;
  let allEager = false;
  let scheduled = false;
  let lastKeep: number | null = null; // reader's share of the track at the last frame, null when outside
  let context: CanvasRenderingContext2D | null = null;

  function pickMode(): Mode {
    if (mqReduced.matches) {
      return "static";
    }
    return mqPin.matches ? "pinned" : "drift";
  }

  function clearInline() {
    if (track == null) {
      return;
    }
    track.style.height = track.style.marginBottom = "";
    section.style.removeProperty("--record-note-top");
    if (note != null) {
      note.style.opacity = "";
    }
    noteOp = null;
    section.style.removeProperty("--record-lane");
    if (bgImg != null) {
      bgImg.style.transform = "";
    }
    for (const k of cards) {
      k.el.style.transform = "";
      k.el.style.left = k.el.style.right = k.el.style.width = "";
      k.el.style.removeProperty("--record-cap-h");
      k.media.style.aspectRatio = "";
      k.el.classList.remove("is-cross");
      if (k.img != null) {
        k.img.style.transform = "";
      }
      k.cross = false;
      k.y = k.shift = null;
    }
    lastScale = null;
    lastLane = null;
  }

  function applyMode() {
    if (track == null) {
      return;
    }
    const next = pickMode();
    if (next === mode) {
      return;
    }
    // When the switch happens with the reader inside the section (resize, rotation), keep them at
    // the same share of it (as of the last frame, in the old layout) instead of wherever the new
    // page height leaves them.
    const keep = mode ? lastKeep : null;
    mode = next;
    clearInline();
    section.classList.toggle("record--pinned", mode === "pinned");
    section.classList.toggle("record--drift", mode === "drift");
    setPinned(mode === "pinned");
    if (mode !== "pinned") {
      armAll();
    }
    dirty = true;
    update();
    if (keep !== null) {
      const top = track.getBoundingClientRect().top + window.scrollY;
      const span2 = Math.max(0, track.offsetHeight - window.innerHeight);
      window.scrollTo(0, Math.round(top + keep * span2));
    }
  }

  /* ---------- Pinned: choreography ---------- */
  // Does card i, crossing the centre at scroll ci, come too close to an earlier card of its column?
  function collides(index: number, ci: number) {
    const b = cards[index];
    for (let index_ = 0; index_ < index; index_++) {
      const a = cards[index_];
      // Two cards behind the headline may share a word space (their edges meet inside it): those
      // are neighbours, not one column.
      const gx = a.cross && b.cross ? -wordGap : GAP_X;
      if (b.x0 >= a.x1 + gx || a.x0 >= b.x1 + gx) {
        continue;
      }
      const from = Math.max(a.c - a.half, ci - b.half);
      const to = Math.min(a.c + a.half, ci + b.half);
      if (from > to) {
        continue;
      } // never on stage together
      const need = (a.h + b.h) / 2 + GAP_Y;
      // Distance between the two centres is linear in scroll: test both ends and the sign.
      const d0 = -a.v * (from - a.c) + b.v * (from - ci);
      const d1 = -a.v * (to - a.c) + b.v * (to - ci);
      if (d0 * d1 <= 0 || Math.abs(d0) < need || Math.abs(d1) < need) {
        return true;
      }
    }
    return false;
  }

  // Cards cross the centre in order, stp stage heights apart, pushed later only if they would
  // collide, or if no keyboard page stop would show them whole (see caught()). Returns the total
  // push.
  function solve(c1: number, stp: number, page: number, spt: number) {
    const step = H * stp;
    let pushed = 0;
    for (let index = 0; index < n; index++) {
      const q = cards[index];
      let ci = index === 0 ? c1 : cards[index - 1].c + step;
      const from = ci;
      let guard = 0;
      while (guard++ < 2000) {
        if (collides(index, ci)) {
          ci += 4;
          continue;
        }
        const cc = caught(q, ci, page, spt);
        if (cc > ci) {
          ci = cc;
          continue;
        }
        break;
      }
      q.c = Math.round(ci);
      pushed += q.c - from;
    }
    return pushed;
  }

  // Keyboard paging. From the top of the section, Page Down stops at s = k * page; from the #record
  // anchor (which lands scroll-padding-top above it) at s = k * page - spt. The earliest centre
  // crossing at or after c where the card is whole on stage at a stop of both series (or of the
  // first alone, when the card is too tall for both).
  function caught(q: Card, c: number, page: number, spt: number) {
    const lo = -q.full + CATCH;
    let hi = q.full - CATCH - spt;
    if (hi < lo) {
      hi = q.full - CATCH;
    }
    if (hi < lo || hi - lo >= page) {
      return c;
    }
    const k = Math.floor((c - lo) / page);
    if (c <= k * page + hi) {
      return c;
    }
    return (k + 1) * page + lo;
  }

  function textRect(element: HTMLElement) {
    const rg = document.createRange();
    rg.selectNodeContents(element);
    return rg.getBoundingClientRect();
  }

  // The headline's letters (ink) and line box, in stage coordinates.
  function measureInk(st: DOMRect) {
    if (title == null) {
      return;
    }
    const r = title.getBoundingClientRect();
    const t = textRect(title);
    const cs = window.getComputedStyle(title);
    const fs = Number.parseFloat(cs.fontSize) || 64;
    let top = t.top;
    let bottom = t.bottom; // fallback: the whole line box
    try {
      context ??= document.createElement("canvas").getContext("2d");
      if (context != null) {
        context.font = `${cs.fontWeight} ${String(fs)}px ${cs.fontFamily}`;
        const m = context.measureText(title.textContent);
        const baseLine = t.top + m.fontBoundingBoxAscent; // the text box starts at the font's ascent above the baseline
        top = baseLine - m.actualBoundingBoxAscent;
        bottom = baseLine + m.actualBoundingBoxDescent;
      }
    } catch {
      /* keep the line box */
    }
    ink.top = top - st.top;
    ink.bottom = bottom - st.top;
    ink.left = Math.min(r.left, t.left) - st.left;
    ink.right = Math.max(r.right, t.right) - st.left;
    band.top = Math.min(r.top, t.top, top) - st.top;
    band.bottom = Math.max(r.bottom, t.bottom, bottom) - st.top;
    measureGlyphs(st);
  }

  // Each letter's ink: its laid-out position (a range around the character, so kerning and tracking
  // count) plus the glyph's own ink extents from the canvas. Without canvas metrics the letter's
  // advance box stands in, which only makes the gaps look smaller.
  function measureGlyphs(st: DOMRect) {
    if (title == null) {
      return;
    }
    glyphs = [];
    const rg = document.createRange();
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    let word = 0;
    let space = false;
    for (
      let node = walker.nextNode();
      node !== null;
      node = walker.nextNode()
    ) {
      const txt = node.nodeValue ?? "";
      for (let index = 0; index < txt.length; index++) {
        const ch = txt.charAt(index);
        if (/\s/.test(ch)) {
          if (!space) {
            word++;
          }
          space = true;
          continue;
        }
        space = false;
        rg.setStart(node, index);
        rg.setEnd(node, index + 1);
        const b = rg.getBoundingClientRect();
        let l = b.left;
        let rr = b.right;
        if (context != null) {
          const m = context.measureText(ch);
          l = b.left - m.actualBoundingBoxLeft;
          rr = b.left + m.actualBoundingBoxRight;
        }
        glyphs.push([
          l - st.left,
          rr - st.left,
          word,
          b.left - st.left,
          b.right - st.left,
        ]);
      }
    }
    if (glyphs.length > 0) {
      ink.left = Math.min(ink.left, glyphs[0][0]);
      ink.right = Math.max(ink.right, glyphs.at(-1)?.[1] ?? ink.right);
    }
  }

  // Where a vertical card edge (a 1px line at x) may meet the headline: outside it or in a word
  // space, EDGE_M clear of the letters' ink. Never inside a word, so a crossing card covers whole
  // words only. A word space too narrow for that margin offers its centre.
  function edgeMap(W: number) {
    const words: [number, number, number][] = [];
    wordGap = 0;
    for (const g of glyphs) {
      const last = words.at(-1);
      if (last?.[2] === g[2]) {
        if (g[0] < last[0]) {
          last[0] = g[0];
        }
        if (g[1] > last[1]) {
          last[1] = g[1];
        }
      } else {
        words.push([g[0], g[1], g[2]]);
      }
    }
    const ok: boolean[] = [];
    for (let x = 0; x <= W; x++) {
      let free = true;
      for (let index = 0; index < words.length && free; index++) {
        free =
          x + 1 + EDGE_M <= words[index][0] || x - EDGE_M >= words[index][1];
      }
      ok.push(free);
    }
    for (let index = 0; index + 1 < words.length; index++) {
      const a = words[index][1];
      const b = words[index + 1][0];
      let any = false;
      if (b - a > wordGap) {
        wordGap = b - a;
      }
      for (let x = Math.ceil(a); x < b && !any; x++) {
        any = ok[x];
      }
      if (!any) {
        ok[Math.round((a + b - 1) / 2)] = true;
      }
    }
    return ok;
  }

  // Cards that pass behind the headline: place each one so both photo edges fall between words or
  // outside the headline (edgeMap), so it covers whole words only. This is a search over every left
  // edge and every width the depth ladder allows, not a small nudge: mid cards stay between near/1.45
  // and near/1.2 wide, far cards at most the narrowest mid / 1.2 (when no whole word fits those
  // widths, narrower ones are tried; nearer still reads bigger). Among clean placements the one
  // closest to the card's role (PLACE, a share of the headline's width) and to its layer's width
  // wins. A near card that crosses (the last one) keeps its width, or narrows by at most 6% to find
  // clean edges; it is placed first, so the mid and far cards around it keep out of its column.
  function fitEdges(stW: number) {
    let near = 0;
    for (const k of cards) {
      if (k.layer === "near") {
        near = Math.max(near, k.el.offsetWidth);
      }
    }
    if (!near || glyphs.length === 0) {
      return;
    }
    const W = Math.ceil(stW);
    const clean = edgeMap(W);
    const span = ink.right - ink.left;
    // Near cards within two places in the order share the stage with this one: keep out of their
    // column, so neither has to wait for the other.
    function lanes(index: number) {
      const out: [number, number][] = [];
      for (let q = 0; q < n; q++) {
        if (
          q === index ||
          cards[q].layer !== "near" ||
          Math.abs(q - index) > 2
        ) {
          continue;
        }
        const element = cards[q].el;
        out.push([
          element.offsetLeft - GAP_X,
          element.offsetLeft + element.offsetWidth + GAP_X,
        ]);
      }
      return out;
    }
    function placeCard(index: number, wLo: number, wHi: number, wGoal: number) {
      const goal = ink.left + PLACE[index] * span;
      const busy = lanes(index);
      let best: { cost: number; x: number; w: number } | null = null;
      for (let w = wLo; w <= wHi; w++) {
        const from = Math.max(0, Math.ceil(ink.left - w + 12));
        const to = Math.min(W - w, Math.floor(ink.right - 12));
        for (let L = from; L <= to; L++) {
          if (!clean[L] || !clean[L + w - 1]) {
            continue;
          }
          let cost = Math.abs(L + w / 2 - goal) + 2 * Math.abs(w - wGoal);
          for (const [b0, b1] of busy) {
            if (L < b1 && L + w > b0) {
              cost += 400;
            }
          }
          if (best == null || cost < best.cost) {
            best = { cost, x: L, w };
          }
        }
      }
      return best;
    }
    const picks: [Card, { x: number; w: number }][] = [];
    let minMid = Infinity;
    // Crossing near cards first, written at once, so the lanes() check of the others sees them.
    for (let index = 0; index < n; index++) {
      const kn = cards[index];
      if (kn.layer !== "near") {
        continue;
      }
      const nx0 = kn.el.offsetLeft;
      const nw0 = kn.el.offsetWidth;
      if (!(nx0 < ink.right + AIR && nx0 + nw0 > ink.left - AIR)) {
        continue;
      }
      const bn = placeCard(index, Math.ceil(nw0 * 0.94), nw0, nw0);
      if (bn != null) {
        kn.el.style.left = `${String(bn.x)}px`;
        kn.el.style.right = "auto";
        kn.el.style.width = `${String(bn.w)}px`;
      }
    }
    const order: Layer[] = ["mid", "far"];
    for (let o = 0; o < 2; o++) {
      for (let index = 0; index < n; index++) {
        const k = cards[index];
        if (k.layer !== order[o]) {
          continue;
        }
        const x0 = k.el.offsetLeft;
        const w0 = k.el.offsetWidth;
        if (!(x0 < ink.right + AIR && x0 + w0 > ink.left - AIR)) {
          continue;
        }
        // Far cards: a step of 1.2 under the narrowest mid card (1.16 on a stage under 1280px, where
        // a far card would otherwise be too narrow for its detail line).
        const farMax =
          Math.floor(Math.min(minMid, near / 1.2) / (stW < 1280 ? 1.16 : 1.2)) -
          1;
        const b =
          o === 0
            ? (placeCard(
                index,
                Math.ceil(near / 1.45),
                Math.floor(near / 1.2) - 1,
                Math.round(near / 1.24),
              ) ??
              placeCard(
                index,
                Math.ceil(near / 2),
                Math.floor(near / 1.2) - 1,
                Math.round(near / 1.24),
              ) ??
              placeCard(
                index,
                Math.ceil(near / 3),
                Math.floor(near / 1.2) - 1,
                Math.round(near / 1.24),
              ))
            : (placeCard(
                index,
                Math.ceil(near / 2.1),
                farMax,
                Math.min(Math.round(near / 1.55), farMax),
              ) ?? placeCard(index, Math.ceil(near / 3), farMax, farMax));
        if (b != null) {
          picks.push([k, b]);
          if (o === 0 && b.w < minMid) {
            minMid = b.w;
          }
        } else if (o === 0 && w0 < minMid) {
          minMid = w0;
        }
      }
    }
    for (const [k, q] of picks) {
      k.el.style.left = `${String(q.x)}px`;
      k.el.style.right = "auto";
      k.el.style.width = `${String(q.w)}px`;
    }
  }

  function cachePosition() {
    const r = section.getBoundingClientRect();
    documentTop = r.top + window.scrollY;
    documentH = r.height;
  }
  // Near the screen: the observer says so, or the cached position does (the observer can lag or
  // stall, e.g. in a background tab). Reads only scrollY, so it costs no layout.
  function isLive() {
    if (ioLive) {
      return true;
    }
    const y = window.scrollY;
    const vh = window.innerHeight;
    return y + 2 * vh > documentTop && y - vh < documentTop + documentH;
  }

  function measure() {
    if (track == null || stage == null || wrap == null) {
      return;
    }
    dirty = false;
    dpr = window.devicePixelRatio || 1;
    note = findNote();
    if (mode !== "pinned") {
      cachePosition();
      return;
    }
    const keep = lastKeep;
    const oldHeight = track.offsetHeight;
    // Start from the stylesheet's layout: no placements, no grown photos.
    for (const k of cards) {
      k.el.style.left = k.el.style.right = k.el.style.width = "";
      k.media.style.aspectRatio = "";
    }
    const st = stage.getBoundingClientRect();
    H = st.height; // unrounded, so track = travel + stage exactly (no seam at release)
    measureInk(st);
    // The near cards' lane: from the stage edge to the headline's letters.
    const lane = Math.floor(Math.min(ink.left, st.width - ink.right));
    if (lane !== lastLane) {
      lastLane = lane;
      section.style.setProperty("--record-lane", `${String(lane)}px`);
    }
    fitEdges(st.width);
    // A short detail line stays on one line, unless the card is too narrow for it.
    const shorts: (HTMLElement | null)[] = [];
    for (const k of cards) {
      const d = k.cap.querySelector<HTMLElement>(".record-card__detail--short");
      if (d != null) {
        d.style.whiteSpace = "";
        shorts.push(d);
      }
    }
    for (let index = 0; index < shorts.length; index++) {
      const d = shorts[index];
      shorts[index] =
        d != null && d.scrollWidth > d.clientWidth + 0.5 ? d : null;
    }
    for (const d of shorts) {
      if (d != null) {
        d.style.whiteSpace = "normal";
      }
    }
    // A photo grows taller where its caption would otherwise take more than CAP_MAX of the card
    // (near cards) or CAP_MAX_BACK of it (far and mid cards). Reads first, then writes.
    const grow = cards.map((g) => {
      const share = g.layer === "near" ? CAP_MAX : CAP_MAX_BACK;
      const need = Math.ceil(g.cap.offsetHeight / share);
      return g.media.offsetHeight < need
        ? `${String(g.media.offsetWidth)} / ${String(need)}`
        : "";
    });
    for (const [index, k] of cards.entries()) {
      k.media.style.aspectRatio = grow[index];
    }
    for (const k of cards) {
      k.h = k.el.offsetHeight;
      k.x0 = k.el.offsetLeft;
      k.x1 = k.x0 + k.el.offsetWidth;
      k.capH = k.cap.offsetHeight;
      k.cross = k.x0 < ink.right + AIR && k.x1 > ink.left - AIR;
    }
    for (const card of cards) {
      card.el.classList.toggle("is-cross", card.cross);
      // The caption's scrim lives in the photo, sized to the caption.
      card.el.style.setProperty("--record-cap-h", `${String(card.capH)}px`);
    }
    for (const q of cards) {
      q.half = (H + q.h + 8) / (2 * q.v); // scroll from entering the stage to its centre (+ marker overhang)
      q.full = (H - q.h - 2) / (2 * q.v); // scroll either side of the centre with the card whole on stage
      q.y = null;
    }
    // The pace (STEP) and the first card's crossing (it starts at least HEAD below the headline when
    // the pin begins) are free within a range: take the pair that keeps at least two cards and at
    // most five on stage for the longest stretch, needs the fewest pushes and keeps the travel near
    // AIM (never past LONG) stage heights. Page stops from the #record anchor are honoured too unless
    // that costs clearly more than honouring those from the section top alone.
    const spt =
      Number.parseFloat(
        window.getComputedStyle(document.documentElement).scrollPaddingTop,
      ) || 0;
    const page = Math.max(1, (window.innerHeight - spt) * PAGE);
    const probe = Math.max(8, Math.round(H / 60));
    const search = (pad: number) => {
      let best: {
        score: number;
        c1: number;
        step: number;
        pad: number;
      } | null = null;
      const lo = Math.ceil(
        (ink.bottom + HEAD - H / 2 + cards[0].h / 2) / cards[0].v,
      );
      const hi = lo + Math.round(FIRST * H);
      for (let st10 = 0; st10 <= 10; st10++) {
        const stp = STEP[0] + ((STEP[1] - STEP[0]) * st10) / 10;
        for (let c1 = lo; c1 <= hi; c1 += 6) {
          const pushed = solve(c1, stp, page, pad);
          let end1 = 0;
          for (const k of cards) {
            end1 = Math.max(end1, k.c + k.half);
          }
          let off = 0; // scroll with fewer than two or more than five cards on stage
          for (let s = 0; s < end1; s += probe) {
            let onStage = 0;
            for (const k of cards) {
              if (Math.abs(s - k.c) < k.half) {
                onStage++;
              }
            }
            if (onStage < 2 || onStage > 5) {
              off += probe;
            }
          }
          const score =
            off +
            0.5 * pushed +
            0.2 * (c1 - lo) +
            Math.abs(end1 - AIM * H) +
            20 * Math.max(0, end1 - LONG * H);
          if (best == null || score < best.score) {
            best = { score, c1, step: stp, pad };
          }
        }
      }
      return best;
    };
    const both = search(spt);
    const top = spt ? search(0) : both;
    const pick =
      both != null && top != null && both.score > top.score + ANCHOR * H
        ? top
        : both;
    if (pick != null) {
      solve(pick.c1, pick.step, page, pick.pad);
    }
    let end = 0;
    for (const k of cards) {
      if (k.c + k.half > end) {
        end = k.c + k.half;
      }
    }
    T = Math.ceil(end);
    track.style.height = `${String(T + H)}px`;
    // The note appears once the last card behind the headline has cleared it. The scene ends
    // NOTE_END under the note: the rest of the stage is cut off (the section clips it), so no empty
    // band scrolls past when the scene un-pins.
    noteS = 0;
    for (const k of cards) {
      if (!k.cross) {
        continue;
      }
      const clear = k.c + (H / 2 + k.h / 2 - band.top + 8) / k.v;
      if (clear > noteS) {
        noteS = clear;
      }
    }
    noteS = Math.min(noteS, T - NOTE_RAMP * H);
    let tail = 0;
    if (note?.parentElement === wrap) {
      const noteTop = Math.round(ink.bottom + NOTE_GAP);
      section.style.setProperty("--record-note-top", `${String(noteTop)}px`);
      tail = Math.max(
        0,
        Math.floor(H - (noteTop + note.offsetHeight + NOTE_END)),
      );
    }
    track.style.marginBottom = tail ? `${String(-tail)}px` : "";
    cachePosition();
    // A resize that changes the travel keeps the reader at the same share of the scene.
    if (keep !== null && Math.abs(track.offsetHeight - oldHeight) > 1) {
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(
        0,
        Math.round(trackTop + keep * (T + H - window.innerHeight)),
      );
    }
  }

  // The rendered photos carry their sources in data attributes, so nothing is fetched before the
  // mode is known. arm() hands them to the browser.
  function arm(img: HTMLImageElement | null) {
    const source = img?.dataset.src;
    if (img === null || source === undefined || source === "") {
      return;
    }
    img.setAttribute("srcset", img.dataset.srcset ?? "");
    img.setAttribute("src", source);
    delete img.dataset.srcset;
    delete img.dataset.src;
  }
  // Drift and static layouts: native lazy loading works there, so arm everything at once.
  function armAll() {
    for (const k of cards) {
      arm(k.img);
    }
  }

  // Scene: photos load a little ahead of their card (about 1.5 screens of scroll, so the next one or
  // two cards). The cards sit translated below a clipped stage, where native lazy loading cannot tell
  // when they are needed.
  function loadAhead(raw: number) {
    let all = true;
    for (const k of cards) {
      if (k.eager) {
        continue;
      }
      if (raw + AHEAD * H >= k.c - k.half) {
        k.eager = true;
        if (k.img != null) {
          k.img.loading = "eager";
        }
        arm(k.img);
      } else {
        all = false;
      }
    }
    if (bgImg != null && bgImg.loading !== "eager") {
      bgImg.loading = "eager";
    }
    allEager = all;
  }

  function renderPinned(top: number) {
    const raw = -top; // px scrolled past the track's top
    const s = raw < 0 ? 0 : Math.min(raw, T); // the pinned stretch
    if (!allEager) {
      loadAhead(raw);
    }
    for (const k of cards) {
      let y = H / 2 - k.h / 2 - k.v * (s - k.c);
      const lo = -k.h - 8;
      const hi = H + 8;
      if (y < lo) {
        y = lo;
      } else if (y > hi) {
        y = hi;
      }
      y = Math.round(y * dpr) / dpr; // whole device pixels keep markers and text crisp
      if (y !== k.y) {
        k.y = y;
        k.el.style.transform = `translate3d(0,${String(y)}px,0)`;
      }
    }
    if (note != null) {
      let nop = (s - noteS) / (NOTE_RAMP * H);
      nop = nop <= 0 ? 0 : nop >= 1 ? 1 : Math.round(nop * 20) / 20;
      if (nop !== noteOp) {
        noteOp = nop;
        note.style.opacity = String(nop);
      }
    }
    if (bgImg != null) {
      const scale = Math.round((1 + ZOOM * (T ? s / T : 0)) * 10_000) / 10_000;
      if (scale !== lastScale) {
        lastScale = scale;
        bgImg.style.transform = `scale3d(${String(scale)},${String(scale)},1)`;
      }
    }
  }

  /* ---------- Drift: light photo parallax ---------- */
  function renderDrift(vh: number) {
    const rects = cards.map((k) => k.media.getBoundingClientRect()); // reads first
    for (const [index, k] of cards.entries()) {
      // then writes
      const r = rects[index];
      if (r.bottom < -80 || r.top > vh + 80 || !r.height || k.img == null) {
        continue;
      }
      let p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2); // 1 below, -1 above
      p = p < -1 ? -1 : Math.min(p, 1);
      const shift = Math.round(-p * DRIFT * r.height * dpr) / dpr;
      if (shift !== k.shift) {
        k.shift = shift;
        k.img.style.transform = `translate3d(0,${String(shift)}px,0)`;
      }
    }
  }

  /* ---------- Frame ---------- */
  function update() {
    if (track == null) {
      return;
    }
    if (dirty) {
      // Re-check the mode on every resize too, not only on media query "change" events.
      if (pickMode() !== mode) {
        applyMode();
        return;
      }
      measure();
    }
    const live = isLive();
    if (live !== wasLive) {
      wasLive = live;
      section.classList.toggle("is-live", live);
    }
    if (!live) {
      lastKeep = null; // nothing to read or write while the section is far away
      return;
    }
    const vh = window.innerHeight;
    const rect = track.getBoundingClientRect();
    const top = rect.top;
    const span = rect.height - vh;
    lastKeep = top < 0 && rect.bottom > vh && span > 0 ? -top / span : null;
    if (mode === "pinned") {
      renderPinned(top);
    } else if (mode === "drift") {
      renderDrift(vh);
    }
  }
  function schedule() {
    if (scheduled) {
      return;
    }
    scheduled = true;
    scope.frame(() => {
      scheduled = false;
      update();
    });
  }
  function invalidate() {
    dirty = true;
    schedule();
  }
  invalidateRef.current = invalidate;

  /* ---------- Wiring ---------- */
  on(mqPin, "change", applyMode);
  on(mqReduced, "change", applyMode);
  on(window, "resize", invalidate, { passive: true });
  on(window, "orientationchange", invalidate, { passive: true });
  if (document.readyState !== "complete") {
    on(window, "load", invalidate);
  }
  void document.fonts.ready.then(() => {
    if (scope.alive) {
      invalidate();
    }
  });
  // Caption heights change when the font arrives or text re-wraps.
  const ro = new ResizeObserver(invalidate);
  for (const k of cards) {
    ro.observe(k.el);
  }

  // Frame work and will-change only while the section is within a screen of the viewport.
  const io = new IntersectionObserver(
    (entries) => {
      ioLive = entries.at(-1)?.isIntersecting ?? ioLive;
      schedule();
    },
    { rootMargin: "100% 0px" },
  );
  io.observe(section);
  scope.add(() => {
    ro.disconnect();
    io.disconnect();
  });

  applyMode();
  scope.add(onFrame(update));

  return () => {
    scope.dispose();
    invalidateRef.current = null;
    clearInline();
    section.classList.remove("record--pinned", "record--drift", "is-live");
  };
}
