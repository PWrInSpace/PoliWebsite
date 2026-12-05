"use client";

import { Fragment } from "react";
import type { CSSProperties, ReactElement, ReactNode } from "react";

import {
  contact,
  partnerBenefits,
  recruitment,
  social,
  team,
} from "@/data/home";
import type { Recruitment, TeamGroup } from "@/data/home";
import { useToday } from "@/lib/home/use-today";
import type { Day } from "@/lib/home/use-today";

import { ButtonLink } from "./primitives";

/*
  Work with us (js/work.js): partner benefits, the departments and project-team rows, the contact
  email, the live recruitment state ("open" | "upcoming" | "closed") and the students' actions.
  The state never claims more than the data supports: an "open" whose closing date has passed shows
  as closed, and an "upcoming" without a valid future date shows "date to be announced".
*/

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const NBSP = " ";
const JOIN_PAGE = "/join";

// ---------- Dates ----------
interface PartialDate {
  y: number;
  m: number;
  d: number | null;
}

// "2027-03-12" -> {y, m, d}; "2027-03" -> {y, m, d: null}. Invalid -> null.
function parseDate(value: string | null): PartialDate | null {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec((value ?? "").trim());
  if (m === null) {
    return null;
  }
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const dayPart = m.at(3);
  const d = dayPart === undefined ? null : Number(dayPart);
  if (mo < 0 || mo > 11) {
    return null;
  }
  if (d !== null) {
    const t = new Date(y, mo, d);
    if (t.getMonth() !== mo || t.getDate() !== d) {
      return null;
    }
  }
  return { y, m: mo, d };
}

const pad = (n: number) => String(n).padStart(2, "0");

// A full date is past after its day; a month is past after its last day. Before the client knows
// today's date nothing counts as past.
function isPast(p: PartialDate, now: Day | null) {
  if (now === null) {
    return false;
  }
  if (p.d !== null) {
    return (
      p.y * 10_000 + p.m * 100 + p.d < now.y * 10_000 + now.m * 100 + now.d
    );
  }
  return p.y * 12 + p.m < now.y * 12 + now.m;
}

// "15 December", "15 December 2027", "March", "March 2027". Never splits across lines.
function DateLabel({ p, now }: { p: PartialDate; now: Day | null }) {
  let label = MONTHS[p.m];
  if (p.d !== null) {
    label = `${String(p.d)}${NBSP}${label}`;
  }
  if (now !== null && p.y !== now.y) {
    label += `${NBSP}${String(p.y)}`;
  }
  const dateTime = [
    String(p.y),
    pad(p.m + 1),
    ...(p.d === null ? [] : [pad(p.d)]),
  ].join("-");
  return <time dateTime={dateTime}>{label}</time>;
}

// ---------- Recruitment ----------
const instagram = social.find((s) => /instagram/i.test(s.name))?.url ?? null;

interface Action {
  label: string;
  href: string;
  primary: boolean;
}

function recruitmentView(r: Recruitment, now: Day | null) {
  let state = r.status;
  let text: ReactNode;
  let note: string | null = null;
  const actions: Action[] = [];
  let p: PartialDate | null = null;

  if (state === "open") {
    p = parseDate(r.closes);
    // An "open" that closed already must not invite anyone to apply.
    if (p !== null && isPast(p, now)) {
      state = "closed";
    }
  }

  if (state === "open") {
    text =
      p === null ? (
        "Recruitment is open."
      ) : (
        <>
          {p.d === null
            ? "Recruitment is open until the end of "
            : "Recruitment is open until "}
          <DateLabel p={p} now={now} />.
        </>
      );
    const form = r.formUrl ?? JOIN_PAGE;
    actions.push({ label: "Join the team", href: form, primary: true });
    // The roles page is a second action only when the form lives elsewhere.
    if (form !== JOIN_PAGE) {
      actions.push({
        label: "See open roles",
        href: JOIN_PAGE,
        primary: false,
      });
    }
  } else {
    if (state === "upcoming") {
      p = parseDate(r.opens);
      text =
        p !== null && !isPast(p, now) ? (
          <>
            Next recruitment: <DateLabel p={p} now={now} />.
          </>
        ) : (
          `Next recruitment: date to be${NBSP}announced.`
        );
      if (instagram !== null) {
        note = `Follow us to hear when it${NBSP}opens.`;
      }
    } else {
      text = "Recruitment is closed.";
      if (instagram !== null) {
        note = `Follow us to hear when the next one${NBSP}opens.`;
      }
    }
    // Nothing is open, so the roles page shows the last campaign's roles: say so in the label.
    if (instagram !== null) {
      actions.push({
        label: "Follow on Instagram",
        href: instagram,
        primary: true,
      });
    }
    actions.push({
      label: "See past roles",
      href: JOIN_PAGE,
      primary: instagram === null,
    });
  }
  return { state, text, note, actions };
}

// ---------- Rows from data ----------
// Sentence case for names inside a sentence; acronyms (ACS, PR) keep their caps.
function lower(name: string) {
  return name
    .split(" ")
    .map((w) => (/^[A-Z0-9&.+-]{2,}$/.test(w) ? w : w.toLowerCase()))
    .join(" ");
}

// Department names: "&" stays with the word before it, so no line starts with "&". Otherwise they
// break like any words: gluing them left too few break points for the long sentence to balance.
// From 480px up a multi-word name also stays whole (.work-name), as team names do.
function deptName(s: string): string | ReactElement {
  const t = lower(s).replaceAll(" & ", `${NBSP}& `);
  return /\s/.test(t) ? <span className="work-name">{t}</span> : t;
}
// Team names are proper names: from 480px up each stays on one line ("Astrum Deluge", .work-name);
// on a phone they may break, so the three-line sentence can balance.
function teamName(s: string): string | ReactElement {
  return s.includes(" ") ? <span className="work-name">{s}</span> : s;
}

// "a, b, c and d" ("and" stays with the last name, so it never ends a line).
function Series({ names }: { names: (string | ReactElement)[] }) {
  return (
    <>
      {names.map((name, index) => (
        // The names are fixed for a render: their order is their identity.
        // eslint-disable-next-line react/no-array-index-key
        <Fragment key={index}>
          {index > 0
            ? index === names.length - 1
              ? ` and${NBSP}`
              : ", "
            : null}
          {name}
        </Fragment>
      ))}
    </>
  );
}

function CountRow({
  groups,
  noun,
  nameFn,
  ...rest
}: {
  groups: TeamGroup[];
  noun: [string, string];
  nameFn: (s: string) => string | ReactElement;
  style?: CSSProperties;
  "data-work-depts"?: boolean;
  "data-work-teams"?: boolean;
}) {
  // An empty list hides its row instead of leaving stale copy.
  if (groups.length === 0) {
    return null;
  }
  return (
    <p className="work-row" {...rest}>
      {groups.length}
      {NBSP}
      {noun[groups.length === 1 ? 0 : 1]}:{" "}
      <Series names={groups.map((g) => nameFn(g.name))} />.
    </p>
  );
}

export function Work() {
  const now = useToday();
  const { state, text, note, actions } = recruitmentView(recruitment, now);
  const benefits = partnerBenefits.filter(Boolean);
  const email = /^[^\s@]+@[^\s@]+$/.test(contact.email) ? contact.email : null;
  const at = email === null ? -1 : email.indexOf("@");

  // The side-by-side cards give each list row one shared track (work.css): as many tracks as the
  // longer list has rows. The shorter list's last row takes the spare tracks, so no list ends on an
  // empty ruled band.
  const studentRows =
    1 +
    (team.departments.length > 0 ? 1 : 0) +
    (team.projectTeams.length > 0 ? 1 : 0);
  const most = Math.max(1, benefits.length, studentRows);
  const spanLast = (count: number, index: number): CSSProperties | undefined =>
    count < most && index === count - 1
      ? { gridRow: `span ${String(most - count + 1)}` }
      : undefined;
  const lastStudent = studentRows - 1;

  return (
    <section
      id="work"
      className="work"
      data-theme="light"
      aria-labelledby="work-title"
    >
      <div className="wrap">
        <h2 id="work-title" className="work-title t-h2">
          Let’s build the next{NBSP}one together.
        </h2>

        <div
          className="work-cards"
          data-reveal-group
          style={{ "--work-rows": String(most) } as CSSProperties}
        >
          <section
            id="partner"
            className="work-card"
            aria-labelledby="work-partner-title"
            data-reveal
          >
            <h3 id="work-partner-title" className="work-card__title t-h3">
              For companies
            </h3>
            {benefits.length > 0 ? (
              <>
                <ul className="work-rows" data-work-benefits>
                  {benefits.map((b, index) => (
                    // Glue the last two words so no benefit ends on a lone word.
                    <li
                      key={b}
                      className="work-row"
                      style={spanLast(benefits.length, index)}
                    >
                      {b.replace(/ (\S+)$/, `${NBSP}$1`)}
                    </li>
                  ))}
                </ul>
                <p
                  className="work-benefits-note t-small t-mute"
                  data-work-benefits-note
                >
                  [Benefits to be confirmed by the club]
                </p>
              </>
            ) : null}
            <div className="work-actions-box">
              <div className="work-actions work-actions--noted">
                <ButtonLink
                  variant="primary"
                  href={`mailto:${email ?? contact.email}?subject=${encodeURIComponent("Partnership")}`}
                  data-work-mailto
                >
                  Become a partner
                </ButtonLink>
                <div className="work-notes t-small">
                  <p>[Partnership deck: PDF to be provided]</p>
                </div>
              </div>
            </div>
          </section>

          <section
            id="join"
            className="work-card"
            aria-labelledby="work-join-title"
            data-reveal
          >
            <h3 id="work-join-title" className="work-card__title t-h3">
              For students
            </h3>
            <div className="work-rows">
              <p
                className="work-row work-status"
                data-state={state}
                data-work-status
                style={spanLast(studentRows, 0)}
              >
                <span className="work-status__text">
                  <span className="work-status__mark" aria-hidden="true" />
                  {text}
                </span>
                {note === null ? null : (
                  <span className="work-status__note">{note}</span>
                )}
              </p>
              <CountRow
                groups={team.departments}
                noun={["department", "departments"]}
                nameFn={deptName}
                data-work-depts
                style={spanLast(
                  studentRows,
                  team.projectTeams.length > 0 ? 1 : lastStudent,
                )}
              />
              <CountRow
                groups={team.projectTeams}
                noun={["project team", "project teams"]}
                nameFn={teamName}
                data-work-teams
                style={spanLast(studentRows, lastStudent)}
              />
            </div>
            <div className="work-actions-box">
              <div className="work-actions" data-work-join>
                {actions.map((a) => (
                  <ButtonLink
                    key={a.href}
                    variant={a.primary ? "primary" : "secondary"}
                    href={a.href}
                    external={/^https?:\/\//i.test(a.href)}
                    className={
                      /^https?:\/\//i.test(a.href) ? "work-ext" : undefined
                    }
                  >
                    {a.label}
                  </ButtonLink>
                ))}
              </div>
            </div>
          </section>
        </div>

        {email === null ? null : (
          <p className="work-contact" data-work-contact>
            Or write to{" "}
            <a
              className="link link--underlined"
              href={`mailto:${email}`}
              data-work-email
            >
              {email.slice(0, at + 1)}
              <wbr />
              {email.slice(at + 1)}
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
