"use client";

import { clsx } from "clsx";
import { Fragment, useEffect, useRef } from "react";
import type { CSSProperties } from "react";

import { facts, team } from "@/data/home";
import type { Fact, TeamGroup } from "@/data/home";
import {
  countUp,
  createScope,
  onFrame,
  onReducedChange,
  reduced,
} from "@/lib/home/motion";

import { ArrowLink } from "./primitives";

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/* Reveal: the lines are drawn at once, the text of a tier follows (40ms stagger). The hidden state
   needs about--motion on the section, which the script adds once it can reveal. */
const REVEAL = clsx(
  "motion-safe:in-[.about--motion]:transition-[opacity,translate] motion-safe:in-[.about--motion]:duration-(--t-reveal) motion-safe:in-[.about--motion]:ease-out motion-safe:in-[.about--motion]:delay-[calc(var(--i,0)*40ms)]",
  "motion-safe:in-[.about--motion_[data-about-tier]:not(.is-in)]:translate-y-2 motion-safe:in-[.about--motion_[data-about-tier]:not(.is-in)]:opacity-0",
);

/* Small grey chart text (roles, counts, leads). */
const CHART_SMALL = "text-small leading-[18px] font-normal text-mute";
const CHART_NAME = "text-[15px] leading-5 font-medium tracking-[-0.005em]";

/* A fact: the item holds the lines and stays put; only its body reveals. 2 x 2 below 768px (a
   divider in the middle of the column gap, a continuous rule between the rows), one row from 768px.
   The figure is pulled left by the side bearing of its first digit (more for a 1). */
function FactItem({ fact }: { fact: Fact }) {
  const value = String(fact.value);
  const counts = fact.countUp !== false;
  return (
    <li
      className={clsx(
        "relative py-[clamp(16px,2.4vw,32px)]",
        "before:absolute before:inset-y-0 before:left-[calc(var(--gap)/-2)] before:w-px before:bg-(--about-rule) before:content-none",
        "max-[767.98px]:even:before:content-[''] min-[768px]:not-first:before:content-['']",
        "after:absolute after:top-0 after:right-[calc(var(--gap)/-2)] after:left-0 after:h-px after:bg-(--about-rule) after:content-none",
        "even:after:right-0 even:after:left-[calc(var(--gap)/-2)] max-[767.98px]:nth-[n+3]:after:content-['']",
      )}
    >
      <span
        className="flex flex-col gap-2 min-[768px]:gap-3"
        data-reveal
        {...(counts ? { "data-about-count": value } : {})}
      >
        <span
          className={clsx(
            "text-figure block tabular-nums",
            value.startsWith("1") ? "ml-[-0.08em]" : "ml-[-0.04em]",
          )}
          aria-hidden="true"
          data-about-num
        >
          {value}
        </span>
        <span className="sr-only">{value}</span>{" "}
        <span className="text-small text-mute block">
          {sentence(fact.label)}
        </span>
      </span>
    </li>
  );
}

function TierHead({
  name,
  count,
  hang,
}: {
  name: string;
  count: number;
  hang: boolean;
}) {
  return (
    <h3
      className={clsx(
        "text-fg relative pb-3 pl-(--about-pad) text-base leading-6 font-semibold tracking-[-0.01em] min-[1440px]:text-[17px]",
        // the spine beside the name of every hanging tier
        hang &&
          "pt-(--about-lead) before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-(--about-rule) before:content-['']",
      )}
    >
      <span className={clsx("inline-block", REVEAL)} data-about-reveal>
        {name}
        <span className="text-mute font-medium tabular-nums"> · {count}</span>
      </span>
    </h3>
  );
}

/*
  A department, project team or program, in two modes:
  - below 1280px, a tree of compact rows (one column, two from 600px): the count follows the name,
    leads or the kind on the next line; a rail per column made of row-high pieces that touch, a tick
    level with the name, and each rail ends on the tick of its column's last row;
  - from 1280px, an outlined box hanging from the bus, five columns for every tier: a rail down to
    the tick from the node above (or from the bus in the first row), and on to the node below (none
    under a column's last node); each lead gets a line of their own.
*/
const NODE = clsx(
  "relative min-w-0",
  "before:pointer-events-none before:absolute before:content-[''] after:pointer-events-none after:absolute after:content-['']",
  "max-[1279.98px]:py-(--about-row) max-[1279.98px]:pr-3 max-[1279.98px]:pl-(--about-pad)",
  "max-[1279.98px]:before:inset-y-0 max-[1279.98px]:before:left-0 max-[1279.98px]:before:w-px max-[1279.98px]:before:bg-(--about-rule)",
  "max-[1279.98px]:last:before:bottom-auto max-[1279.98px]:last:before:h-[calc(var(--about-tick)+1px)]",
  "min-[600px]:max-[1279.98px]:nth-last-[-n+2]:before:bottom-auto min-[600px]:max-[1279.98px]:nth-last-[-n+2]:before:h-[calc(var(--about-tick)+1px)]",
  "max-[1279.98px]:after:top-(--about-tick) max-[1279.98px]:after:left-0 max-[1279.98px]:after:h-px max-[1279.98px]:after:w-2 max-[1279.98px]:after:bg-(--about-rule)",
  "min-[1280px]:ml-(--about-ind) min-[1280px]:border min-[1280px]:border-(--about-rule) min-[1280px]:px-(--about-pad) min-[1280px]:pt-3 min-[1280px]:pb-(--about-pad)",
  "min-[1280px]:before:top-[-1px] min-[1280px]:before:left-[calc(-1*var(--about-ind)-1px)] min-[1280px]:before:h-[calc(var(--about-tick)+1px)] min-[1280px]:before:w-(--about-ind)",
  "min-[1280px]:before:border-b min-[1280px]:before:border-l min-[1280px]:before:border-(--about-rule)",
  "min-[1280px]:nth-[-n+5]:before:top-[calc(-1*var(--about-drop)-1px)] min-[1280px]:nth-[-n+5]:before:h-[calc(var(--about-drop)+var(--about-tick)+1px)]",
  "min-[1280px]:after:top-[calc(var(--about-tick)-1px)] min-[1280px]:after:bottom-[calc(-1*var(--about-rg)-1px)] min-[1280px]:after:left-[calc(-1*var(--about-ind)-1px)] min-[1280px]:after:w-px min-[1280px]:after:bg-(--about-rule)",
  "min-[1280px]:nth-last-[-n+5]:after:content-none",
);

/** A department or project team (members, optional leads) or a program (kind). */
function Node({ group }: { group: TeamGroup }) {
  const leads = group.leads ?? [];
  return (
    <li className={NODE}>
      <div
        className={clsx(
          "max-[1279.98px]:flex max-[1279.98px]:flex-wrap max-[1279.98px]:items-baseline max-[1279.98px]:gap-x-2",
          REVEAL,
        )}
        data-about-reveal
      >
        <p className={CHART_NAME}>{group.name}</p>
        {typeof group.members === "number" ? (
          <p
            className={clsx(
              CHART_SMALL,
              "whitespace-nowrap tabular-nums min-[1280px]:mt-1",
            )}
          >
            <span className="text-fg font-medium">{group.members}</span>{" "}
            {group.members === 1 ? "member" : "members"}
          </p>
        ) : group.kind === undefined ? null : (
          <p
            className={clsx(
              CHART_SMALL,
              "max-[1279.98px]:basis-full min-[1280px]:mt-1",
            )}
          >
            {group.kind}
          </p>
        )}
        {/* Each person is one unbreakable unit; the separators are hidden in the boxed layout,
            where every lead gets a line of their own. */}
        {leads.length > 0 ? (
          <p
            className={clsx(
              CHART_SMALL,
              "max-[1279.98px]:basis-full min-[1280px]:mt-3",
            )}
          >
            <span className="min-[1280px]:block">
              {leads.length > 1 ? "Leads" : "Lead"}
            </span>
            <span className="min-[1280px]:sr-only">: </span>
            {leads.map((name, index) => (
              <Fragment key={name}>
                {index > 0 ? (
                  <span className="min-[1280px]:sr-only">, </span>
                ) : null}
                <span className="min-[1280px]:text-fg whitespace-nowrap min-[1280px]:block">
                  {name}
                </span>
              </Fragment>
            ))}
          </p>
        ) : null}
      </div>
    </li>
  );
}

/* A hanging tier: the bus runs from the spine to the rail of the last column in use; the spine
   continues beside the list when another tier follows. */
function HangTier({
  name,
  items,
  last = false,
}: {
  name: string;
  items: TeamGroup[];
  last?: boolean;
}) {
  if (items.length === 0) {
    return null;
  }
  return (
    <div className="relative" data-about-tier>
      <TierHead name={name} count={items.length} hang />
      <ul
        className={clsx(
          "relative grid grid-cols-[repeat(var(--about-cols),minmax(0,1fr))]",
          "min-[1280px]:gap-x-(--about-g) min-[1280px]:gap-y-(--about-rg) min-[1280px]:pt-(--about-drop)",
          "before:absolute before:top-0 before:left-0 before:h-px before:bg-(--about-rule) before:content-['']",
          "before:w-[calc((100%-(var(--about-cols)-1)*var(--about-g,0px))/var(--about-cols)*(min(var(--about-n,1),var(--about-cols))-1)+var(--about-g,0px)*(min(var(--about-n,1),var(--about-cols))-1)+1px)]",
          !last &&
            "after:absolute after:inset-y-0 after:left-0 after:w-px after:bg-(--about-rule) after:content-['']",
        )}
        style={{ "--about-n": items.length } as CSSProperties}
      >
        {items.map((g) => (
          <Node key={g.name} group={g} />
        ))}
      </ul>
    </div>
  );
}

/* The board: an outlined block on the fact row's columns (one column, two from 600px, four from
   1024px), divided in the middle of each gap; text sits 16px from its line. */
const BOARD_CELL = clsx(
  "relative",
  "max-[599.98px]:px-(--about-pad) max-[599.98px]:py-3",
  "min-[600px]:py-4 min-[600px]:pr-3 min-[600px]:pl-[calc(var(--about-pad)-var(--gap)/2)]",
  "min-[600px]:max-[1023.98px]:odd:pl-(--about-pad) min-[600px]:max-[1023.98px]:even:pr-(--about-pad) min-[1024px]:first:pl-(--about-pad) min-[1024px]:last:pr-(--about-pad)",
  // dividers: a rule between stacked cells; a vertical line in the gap
  "before:absolute before:bg-(--about-rule) before:content-none",
  "max-[599.98px]:before:inset-x-0 max-[599.98px]:before:top-0 max-[599.98px]:before:h-px max-[599.98px]:not-first:before:content-['']",
  "min-[600px]:before:inset-y-0 min-[600px]:before:left-[calc(var(--gap)/-2)] min-[600px]:before:w-px",
  "min-[600px]:max-[1023.98px]:even:before:content-[''] min-[1024px]:not-first:before:content-['']",
  // 2 x 2: one continuous rule between the rows
  "after:absolute after:top-0 after:right-[calc(var(--gap)/-2)] after:left-0 after:h-px after:bg-(--about-rule) after:content-none",
  "min-[600px]:max-[1023.98px]:nth-[n+3]:after:content-[''] even:after:right-0 even:after:left-[calc(var(--gap)/-2)]",
);

export function About() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (root === null) {
      return;
    }
    return wireAbout(root);
  }, []);

  return (
    <section
      ref={rootRef}
      id="about"
      className={clsx(
        "py-section [--bg:var(--hull)]",
        "[--about-rule:var(--line)] supports-[color:color-mix(in_srgb,red_50%,blue)]:[--about-rule:color-mix(in_srgb,var(--fg)_22%,var(--bg))]",
        // chart metrics: line to text, space above a tier name, tree row padding, the tick level with
        // the 20px name line; from 1280px the boxed layout's gaps, rail indent and bus drop
        "[--about-cols:1] [--about-lead:32px] [--about-pad:16px] [--about-row:8px] [--about-tick:calc(var(--about-row)+10px)]",
        "min-[600px]:[--about-cols:2] min-[1024px]:[--about-lead:48px]",
        "min-[1280px]:[--about-cols:5] min-[1280px]:[--about-drop:24px] min-[1280px]:[--about-g:24px] min-[1280px]:[--about-ind:16px] min-[1280px]:[--about-rg:16px] min-[1280px]:[--about-tick:23px]",
      )}
      data-theme="dark"
      aria-labelledby="about-title"
    >
      <div className="page-wrap">
        {/* Intro, revealed as one unit. Up to 1439px the paragraph is as tall as the headline or
            taller, so it is top-aligned; from 1440px it sits on the headline's last baseline. */}
        <div
          className={clsx(
            "gap-x-gap grid grid-cols-12 gap-y-6",
            "min-[1024px]:items-start min-[1440px]:not-supports-[align-items:last_baseline]:items-end min-[1440px]:supports-[align-items:last_baseline]:items-baseline-last",
          )}
          data-reveal
        >
          <h2
            id="about-title"
            className="text-h2 col-span-full text-balance min-[1024px]:col-[1/span_6]"
          >
            A student team that builds everything in-house
          </h2>
          <p className="text-body-l col-span-full max-w-[60ch] tracking-[-0.005em] max-[599.98px]:text-[17px] min-[1024px]:col-[7/-1] min-[1280px]:col-[8/span_5] min-[1440px]:not-supports-[align-items:last_baseline]:pb-[0.3em]">
            PWr in Space was founded in 2017 at the Faculty of Mechanical
            Engineering of Wrocław University of Science and Technology and
            brings together students from across the university. The team
            designs and makes its own engines, avionics, structures and recovery
            systems.
          </p>
        </div>

        <ul
          className="gap-x-gap mt-[clamp(48px,6vw,96px)] grid grid-cols-2 border-y border-(--about-rule) min-[768px]:grid-cols-4"
          data-about-facts
          data-reveal-group
        >
          {facts.map((fact) => (
            <FactItem key={fact.label} fact={fact} />
          ))}
        </ul>
      </div>

      {/*
        Team photo, full-bleed. Two crops, both anchored to the bottom of an image box taller than
        the frame by the parallax room (the script never moves the image further than that):
        phones, an 8:5 frame (room 1vw each way, banner inside, caption under the photo); from
        768px a 50:21 frame over a crop that ends above the banner (room 10% each way), with only as
        much scrim as one caption line needs.
      */}
      <figure className="relative my-[clamp(48px,8vw,128px)]">
        <div
          className={clsx(
            "bg-void relative aspect-[8/5] overflow-hidden min-[768px]:aspect-[50/21]",
            "min-[768px]:after:pointer-events-none min-[768px]:after:absolute min-[768px]:after:inset-x-0 min-[768px]:after:bottom-0 min-[768px]:after:h-32 min-[768px]:after:content-['']",
            "min-[768px]:after:bg-[linear-gradient(to_top,color-mix(in_srgb,var(--void)_80%,transparent),color-mix(in_srgb,var(--void)_62%,transparent)_48px,color-mix(in_srgb,var(--void)_0%,transparent))]",
          )}
          data-about-photo
        >
          <picture>
            <source
              media="(max-width: 767.98px)"
              width="1600"
              height="1052"
              sizes="100vw"
              srcSet="/assets/img/team-sac-flag-tall-720.jpg 720w, /assets/img/team-sac-flag-tall-1200.jpg 1200w, /assets/img/team-sac-flag-tall-1600.jpg 1600w"
            />
            {/* translate centres it, leaving transform to the parallax */}
            <img
              className="absolute top-1/2 left-0 h-[calc(100%+2vw)] w-full max-w-none -translate-y-1/2 object-cover object-bottom motion-reduce:transform-none! min-[768px]:h-[120%]"
              src="/assets/img/team-sac-flag-wide-1920.jpg"
              width="2235"
              height="1200"
              sizes="100vw"
              srcSet="/assets/img/team-sac-flag-wide-960.jpg 960w, /assets/img/team-sac-flag-wide-1920.jpg 1920w, /assets/img/team-sac-flag-wide-2235.jpg 2235w"
              loading="lazy"
              decoding="async"
              alt="About twenty team members in matching white T-shirts hold the R7 Together rocket and a Polish flag in front of a wall-sized United States flag. A PWr in Space banner lies on the floor in front of them."
              data-about-photo-img
            />
          </picture>
        </div>
        <figcaption className="text-mute min-[768px]:text-snow mt-3 min-[768px]:absolute min-[768px]:inset-x-0 min-[768px]:bottom-0 min-[768px]:mt-0 min-[768px]:pb-[clamp(16px,2vw,24px)]">
          <span className="page-wrap block">
            <span className="text-small block max-w-[44ch]">
              [Team with R7 Together: event, year]
            </span>
          </span>
        </figcaption>
      </figure>

      <div className="page-wrap">
        {/* Structure diagram. The board shares the fact row's columns and gap, so their dividers
            coincide; the diagram's spine is the board's left edge. */}
        <div role="group" aria-label="Team structure" data-about-chart>
          <div className="relative" data-about-tier>
            <TierHead name="Board" count={team.board.length} hang={false} />
            <ul
              className={clsx(
                "gap-x-gap relative grid grid-cols-1 min-[600px]:grid-cols-2 min-[1024px]:grid-cols-4",
                // the outline is drawn over the grid, so the columns are exactly the fact row's
                "after:pointer-events-none after:absolute after:inset-0 after:border after:border-(--about-rule) after:content-['']",
              )}
            >
              {team.board.map((person) => (
                <li key={person.name} className={BOARD_CELL}>
                  <div
                    className={clsx("flex flex-col gap-1", REVEAL)}
                    data-about-reveal
                  >
                    <p className={CHART_SMALL}>{person.role}</p>
                    <p className={clsx(CHART_NAME, "whitespace-nowrap")}>
                      {person.name}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <HangTier name="Departments" items={team.departments} />
          <HangTier name="Project teams" items={team.projectTeams} />
          <HangTier name="Programs" items={team.programs} last />
        </div>

        <div className="mt-[clamp(32px,4vw,48px)] flex flex-col items-start gap-4 min-[768px]:flex-row min-[768px]:items-baseline min-[768px]:justify-between min-[768px]:gap-8">
          <p className="text-small text-mute">
            People work in several teams, so the counts overlap.
          </p>
          <ArrowLink href="/team" sized>
            Meet the team
          </ArrowLink>
        </div>
      </div>
    </section>
  );
}

const PARALLAX = 0.15; // at most 15% slower than the page = 0.85x scroll speed

/* Count-up on reveal, the diagram reveal (lines are static, only text appears) and the photo
   parallax (js/about.js). */
function wireAbout(root: HTMLElement): () => void {
  const scope = createScope();

  /* ---------- Count-up, once, when a fact is revealed ---------- */
  function startCount(body: HTMLElement) {
    const number_ = body.querySelector<HTMLElement>("[data-about-num]");
    const to = Number.parseInt(body.dataset.aboutCount ?? "", 10);
    if (number_ === null || Number.isNaN(to) || reduced()) {
      return;
    }
    const delay =
      (Number.parseInt(body.style.getPropertyValue("--i"), 10) || 0) * 100;
    // Zeroed on the next frame, while the figure is still transparent. Where frames never run
    // (a throttled background tab, a headless capture) the final number simply stays.
    scope.frame(() => {
      number_.textContent = "0";
      scope.timeout(() => {
        scope.add(countUp(number_, to, 600));
      }, delay);
    });
    scope.add(() => {
      number_.textContent = String(to);
    });
  }
  for (const body of root.querySelectorAll<HTMLElement>("[data-about-count]")) {
    const mo = new MutationObserver(() => {
      if (body.classList.contains("is-in")) {
        mo.disconnect();
        startCount(body);
      }
    });
    mo.observe(body, { attributes: true, attributeFilter: ["class"] });
    scope.add(() => {
      mo.disconnect();
    });
  }

  /* ---------- Diagram: the lines are drawn at once, the text of each tier appears ---------- */
  // A tier is revealed as soon as its top edge is a little inside the viewport (the shared reveal
  // waits for 20% of an element, which leaves a long tier on a phone blank for a while).
  // The hidden state only exists under .about--motion, so if this fails nothing hides.
  const tiers = root.querySelectorAll<HTMLElement>("[data-about-tier]");
  if (tiers.length > 0) {
    for (const tier of tiers) {
      for (const [p, part] of tier
        .querySelectorAll<HTMLElement>("[data-about-reveal]")
        .entries()) {
        part.style.setProperty("--i", String(p));
      }
    }
    root.classList.add("about--motion");
    const tierIo = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }
          entry.target.classList.add("is-in");
          tierIo.unobserve(entry.target);
        }
      },
      { threshold: 0, rootMargin: "0px 0px -10% 0px" },
    );
    for (const tier of tiers) {
      tierIo.observe(tier);
    }
    scope.add(() => {
      tierIo.disconnect();
    });
  }

  /* ---------- Photo parallax ---------- */
  // The image box is taller than the frame by a set amount (the parallax room), and the crop is anchored
  // to the bottom of that box. The travel never exceeds that spare room, so no edge shows, the top
  // row's heads stay inside the frame at the lowest position and the club banner stays wholly out
  // (wide crop) or wholly in (phone crop) at every position.
  const frame = root.querySelector<HTMLElement>("[data-about-photo]");
  const img = frame?.querySelector<HTMLElement>("[data-about-photo-img]");
  if (frame !== null && img !== null && img !== undefined) {
    let stop: (() => void) | null = null;
    let last: number | null = null;
    let onScreen = false;

    const update = (_scrollY: number, viewportH: number) => {
      const rect = frame.getBoundingClientRect();
      const visible = rect.bottom > 0 && rect.top < viewportH;
      if (visible !== onScreen) {
        onScreen = visible;
        img.style.willChange = visible ? "transform" : ""; // a layer only while it is on screen
      }
      if (!visible) {
        return;
      }
      // Where the room is less than a 0.85x parallax needs, the speed is scaled down so the motion
      // stays linear and reaches the room's edge exactly when the frame leaves the screen.
      const room = Math.max(0, (img.offsetHeight - rect.height) / 2);
      const reach = (viewportH + rect.height) / 2;
      const speed = Math.min(PARALLAX, room / reach);
      const limit = Math.max(0, Math.floor((room - 0.5) * 10) / 10); // half a pixel spare for subpixel layout
      let shift =
        Math.round(
          (viewportH / 2 - (rect.top + rect.height / 2)) * speed * 10,
        ) / 10;
      shift = Math.max(-limit, Math.min(limit, shift)); // rounding never shows an edge
      if (shift === last) {
        return;
      }
      last = shift;
      img.style.transform = `translate3d(0,${String(shift)}px,0)`;
    };
    const sync = () => {
      if (reduced()) {
        if (stop !== null) {
          stop();
          stop = null;
        }
        last = null;
        onScreen = false;
        img.style.willChange = "";
        img.style.transform = "";
      } else {
        stop ??= onFrame(update);
      }
    };
    sync();
    scope.add(onReducedChange(sync));
    scope.add(() => {
      stop?.();
      img.style.willChange = "";
      img.style.transform = "";
    });
  }

  return () => {
    scope.dispose();
    root.classList.remove("about--motion");
  };
}
