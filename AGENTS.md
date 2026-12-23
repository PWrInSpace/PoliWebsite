# Working on the PWr in Space website

Rules for every ticket in this repo, for people and coding agents. A ticket adds details; if a ticket and this file disagree, follow the ticket.

- Pages epic: [#148](https://github.com/PWrInSpace/PoliWebsite/issues/148)
- CMS epic: [#162](https://github.com/PWrInSpace/PoliWebsite/issues/162)

When sources disagree, use this order:

1. The club's feedback document (December 2026). Its requests are already written into the tickets.
2. The official site, https://pwrinspace.pwr.edu.pl (code on `main`), for facts such as numbers, names and partners.
3. The Bold design, then Formal.

Open questions for the club (Q1, Q2 and so on) are listed in the epics. Use the "Answer for now" given there; the club confirms it later.

## Before you start

- Check that every ticket under "Depends on" is merged to `dev`. If one isn't, stop and say so.
- CMS tickets need Docker running. If it isn't available, stop and say so. Don't skip those checks.
- If something in the ticket is impossible or contradicts the code, write it in the PR instead of guessing.

## Branches

- `dev` is the new Next.js website. **Branch from `dev` and open the PR to `dev`.**
- `main` is the old website that is live today. Never branch from it or merge into it. Use it only to read content: `git show origin/main:src/common/data/TeamList.ts`.
- Branch name: `feat/<issue number>_<short_name>`, for example `feat/150_team`.

## Setup

Needs Node 22 or newer and the pnpm version from `packageManager` in `package.json`.

```bash
git fetch origin
git switch -c feat/150_team origin/dev
pnpm install
pnpm dev   # http://localhost:3000
```

## Checks

CI runs these on every PR. Run them before you push:

```bash
pnpm run format:check   # fix with: pnpm run format
pnpm run lint
pnpm run types:check
pnpm run build
```

`lint` must have no errors. Don't turn off lint rules to make it pass.

## Commits

CI checks every commit message with commitlint: `type(scope): description`, in lower case, without a full stop.

- Types: `feat`, `fix`, `refactor`, `chore`, `docs`, `ci`, `test`, `build`, `release`.
- Example: `feat(team): add person card`

## Designs

| Design                         | Preview                                           | Source                                                       |
| ------------------------------ | ------------------------------------------------- | ------------------------------------------------------------ |
| Bold, the base                 | https://solvro.github.io/web-pwr-in-space-bold/   | `designs/pis-bold.zip` → `pwrinspace/index.html`             |
| Formal, selected sections only | https://solvro.github.io/web-pwr-in-space-formal/ | `designs/pis-formal.zip` → `pwr-in-space-prototype-2/*.html` |

Unzip them outside the repo:

```bash
unzip -q designs/pis-bold.zip -d /tmp/pis-bold
unzip -q designs/pis-formal.zip -d /tmp/pis-formal
```

Bold is one HTML file. Each page is a `<div class="view" data-view="...">`, and its texts are in the script below. Bold's texts are in Polish and English; Formal's are in English only.

## Rules for pages

- "Port" means the same layout, content and behaviour as the design, rebuilt as React components. Don't paste the prototype's HTML or scripts.
- Everything looks like Bold. Sections taken from Formal keep their layout but use Bold's colours, fonts and buttons.
- Content lives in typed files in `src/data/`, not in components. Shared data (site, projects, achievements, partners, people) already has a file there; don't create a second copy.
- Short interface texts, such as button labels, live in `src/messages/pl/<page>.json` and `src/messages/en/<page>.json`.
- Every text exists in Polish and English. If a translation is missing, use the Polish text and list it in the PR, unless the ticket says to hide it.
- Don't invent facts: no made-up numbers, dates, results, names or quotes. If the ticket asks for a draft text, use only what the designs and the official site say, and list it in the PR.
- Never generate photos of people, rockets or places. If a photo is missing, use the replacement named in the ticket, or leave it out.
- Hide optional fields that are empty.
- Numbers: use the live site (`main`) when it disagrees with a design.
- The word "Sponsorzy" / "Sponsors" isn't used. Write "Partnerzy" / "Partners".
- On every subpage at 1440 × 900, content below the title is visible without scrolling.
- Text contrast is at least 4.5:1. Button borders or fills are at least 3:1.
- Pages work by keyboard, and with reduced motion turned on.
- No sideways scrolling at 375 px.

### Shared links

Keep these addresses, because other pages link to them. Each one has a `/pl` and an `/en` version.

| Address              | Goes to                 |
| -------------------- | ----------------------- |
| `/partners#form`     | "Zostań partnerem" form |
| `/join#how-it-works` | Recruitment steps       |
| `/projects/<slug>`   | Project details         |
| `/news/<slug>`       | News post               |

## Rules for the CMS

- Start when the matching page is merged. Its file in `src/data/` defines the fields.
- Move the existing content into Directus as part of the ticket.
- The page looks the same before and after.
- Fields marked 🌐 are two fields, `<name>_pl` and `<name>_en`. If English is empty, show Polish.
- If Directus is down, visitors still see the last published content.
- After a change in Directus, the first visit may still show the old page while the new one is prepared. When you check a change, load the page twice.
- These stay in code: layout, menu items, button labels, the 3D model and its part descriptions, form fields and error messages.
- Tokens stay on the server. Never use the `NEXT_PUBLIC_` prefix for them.

## Pull requests

- Change only the files the ticket owns. If you must touch another file, say why in the PR. Every ticket may change `package.json` and `pnpm-lock.yaml` to add a package it needs.
- Before you open the PR, rebase on the newest `dev` and run the checks again.
- Start the description with `Closes #<issue number>`. GitHub closes issues automatically only from the default branch, so close the issue by hand after the merge.
- If the ticket changes a page, add screenshots at 375 px and 1440 px wide, in Polish and in English. If you can't upload images, push them to a branch named `screenshots/<issue number>`, link them from the PR, and never merge that branch.
- To take a screenshot, run the built site (`pnpm run build`, then `pnpm start`) and use Playwright. It doesn't need to be added to the project:

  ```bash
  pnpm dlx playwright@1.66.1 install chromium
  pnpm dlx playwright@1.66.1 screenshot --viewport-size=375,812 --full-page http://localhost:3000/pl/team team-pl-375.png
  ```

  For things that need a click, such as an open card, write a short Playwright script and don't commit it.

- List missing translations, missing files and placeholders.
- Tick the "Agent checks" in the ticket. Leave "Human approval" for people.
