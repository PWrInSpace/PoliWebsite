/*
  PWr in Space: landing content (single source for every section).
  Facts: docs/04-content-inventory.md. Values with confirm: true still need the club's OK.
*/

export interface Fact {
  value: number;
  label: string;
  countUp?: boolean;
  note?: string;
  confirm?: boolean;
}

export type RecruitmentStatus = "upcoming" | "open" | "closed";

export interface Recruitment {
  status: RecruitmentStatus;
  /** YYYY-MM or YYYY-MM-DD */
  opens: string | null;
  /** YYYY-MM or YYYY-MM-DD */
  closes: string | null;
  formUrl: string | null;
}

export interface Rocket {
  id: string;
  name: string;
  year: number | null;
  lengthMm: number | null;
  thrustN: number | null;
  massKg: number | null;
  velocityMs: number | null;
  /** Display labels that keep the inventory's qualifiers ("3,600 N max", "~52 kg wet"). */
  thrustLabel?: string;
  massLabel?: string;
  image: string | null;
  imagePlaceholder?: boolean;
  featured?: boolean;
  confirm?: boolean;
  summary: string;
  result: string | null;
}

export interface Project {
  id: string;
  name: string;
  kind: string;
  specs: [string, string][];
  summary: string;
  result?: string | null;
  image: string;
  note?: string;
}

export interface Achievement {
  year: number;
  event: string;
  place: string;
  detail: string;
  rocket: string;
}

export interface TeamGroup {
  name: string;
  members?: number;
  leads?: string[];
  kind?: string;
}

export interface SocialLink {
  name: string;
  url: string;
}

export const club = {
  name: "PWr in Space",
  description:
    "Student research club at the Faculty of Mechanical Engineering, Wrocław University of Science and Technology",
  founded: 2017,
  programs: ["PoliWRocket", "PoliFloater"],
};

export const facts: Fact[] = [
  { value: 115, label: "members", confirm: true },
  { value: 2017, label: "founded", countUp: false },
  { value: 18, label: "flights", confirm: true },
  {
    value: 10,
    label: "rockets built",
    note: "R1–R8 incl. test variants; original site says 9",
    confirm: true,
  },
];

/** Live recruitment state drives the hero line and the Join card. */
export const recruitment: Recruitment = {
  status: "closed",
  opens: null,
  closes: null,
  formUrl: null,
};

/** Lengths in mm drive the to-scale lineup. */
export const rockets: Rocket[] = [
  {
    id: "R1",
    name: "Micro",
    year: null,
    lengthMm: 750,
    thrustN: 210,
    massKg: 0.8,
    velocityMs: 120,
    image: "/assets/rockets/r1.png",
    summary:
      "The first rocket: cardboard and fibreglass body, carbon fins, 3D-printed nose.",
    result: null,
  },
  {
    id: "R2",
    name: "Setka",
    year: null,
    lengthMm: 1900,
    thrustN: 450,
    massKg: 5.5,
    velocityMs: 160,
    image: "/assets/rockets/r2.png",
    summary: "Test rocket that flew our first in-house motor, Engine A.",
    result: null,
  },
  {
    id: "R3",
    name: "Dziewięćdziesiątka Dziewiątka",
    year: 2019,
    lengthMm: 3000,
    thrustN: 1600,
    massKg: 20,
    velocityMs: 260,
    image: "/assets/rockets/r3.png",
    summary:
      "Hybrid Engine B (nitrous oxide and polypropylene) with two-stage recovery.",
    result: "5th place, Spaceport America Cup 2019 · apogee 4,200 m",
  },
  {
    id: "R2S",
    name: "Blue Dragon",
    year: null,
    lengthMm: 2500,
    thrustN: 1500,
    massKg: 10,
    velocityMs: 300,
    image: "/assets/rockets/r2s.png",
    summary: "Training rocket for new members, built from spare R3 tubes.",
    result: null,
  },
  {
    id: "R4S",
    name: "Lynx (test)",
    year: null,
    lengthMm: 2600,
    thrustN: 1500,
    massKg: 15,
    velocityMs: 130,
    image: "/assets/rockets/r4.png",
    imagePlaceholder: true,
    summary:
      "Test bed for active flight control, new electronics and recovery.",
    result: null,
  },
  {
    id: "R4",
    name: "Lynx",
    year: 2021,
    lengthMm: 4000,
    thrustN: 2500,
    massKg: 35,
    velocityMs: 272,
    image: "/assets/rockets/r4.png",
    summary: "Hybrid Engine C, nitrous oxide and aluminium epoxy.",
    result: "2nd place 3k Hybrid SRAD + Best Design, EuRoC 2021",
  },
  {
    id: "R4V2",
    name: "Pink Panther",
    year: 2022,
    lengthMm: 4007,
    thrustN: 2550,
    massKg: 36,
    velocityMs: 240,
    image: "/assets/rockets/r4v2.png",
    summary: "Refined Lynx with the same hybrid engine.",
    result: "2nd place in category, Spaceport America Cup 2022",
  },
  {
    id: "R5",
    name: "Aurora",
    year: 2023,
    lengthMm: 4110,
    thrustN: 1241,
    massKg: 31.21,
    velocityMs: 152.3,
    image: "/assets/rockets/r5.png",
    summary:
      "Hybrid rocket for 10,000 ft with a 4 kg payload and a new 12 m launcher.",
    result: "2nd place 10k SRAD Hybrid, Spaceport America Cup 2023",
  },
  {
    id: "R6",
    name: "Aether",
    year: 2024,
    lengthMm: 3840,
    thrustN: 2400,
    massKg: 29.5,
    velocityMs: 224,
    image: "/assets/rockets/r6.png",
    summary:
      "New recovery and electronics, launched from our Celestia platform.",
    result: "2nd place 10k SRAD Hybrid/Liquid, Spaceport America Cup 2024",
  },
  {
    id: "R7",
    name: "Together",
    year: 2025,
    lengthMm: 4580,
    thrustN: 3600,
    massKg: 57.16,
    velocityMs: 258,
    image: "/assets/rockets/r7.png",
    featured: true,
    summary:
      "Our first bi-liquid rocket, powered by the NOVA engine (ethanol and nitrous oxide).",
    result: "3rd place Payload, EuRoC 2025 · 2nd place 3k–15k ft, FAR-OUT 2026",
  },
  {
    id: "R8",
    name: "Alcyone",
    year: 2026,
    lengthMm: null,
    thrustN: 3600,
    massKg: 52,
    thrustLabel: "3,600 N max",
    massLabel: "~52 kg wet",
    velocityMs: null,
    image: null,
    featured: true,
    confirm: true,
    summary:
      "Modular bi-liquid rocket with the NOVA engine and two-stage parachute recovery.",
    result: null,
  },
];

export const projects: Project[] = [
  {
    id: "nova",
    name: "NOVA engine",
    kind: "Bi-liquid rocket engine",
    specs: [
      ["Fuel", "Ethanol"],
      ["Oxidizer", "Nitrous oxide"],
      ["Thrust", "3,000 N"],
    ],
    summary:
      "Funded by FAST 2024 (City of Wrocław and Wrocław Academic Centre).",
    image: "/assets/img/nova-engine-model.png",
    note: "CAD render; a real hot-fire photo is still needed (docs/06-assets.md)",
  },
  {
    id: "celestia",
    name: "Celestia platform",
    kind: "Integrated sounding-rocket launch platform",
    // Inventory wording only (docs/04-content-inventory.md); unconfirmed "Remote"/"Live" left out.
    specs: [
      ["Launch rail", "Integrated"],
      ["Camera system", "View of the platform"],
      ["Filling", "Line disconnector and filling-system mounts"],
    ],
    summary: "Used to launch R6 Aether at EuRoC 2024.",
    image: "/assets/img/celestia-rail.jpg",
  },
];

export const achievements: Achievement[] = [
  {
    year: 2019,
    event: "Spaceport America Cup",
    place: "5th place",
    detail: "Apogee 4,200 m",
    rocket: "R3",
  },
  {
    year: 2021,
    event: "European Rocketry Challenge",
    place: "2nd place + Best Design",
    detail: "3k Hybrid SRAD",
    rocket: "R4",
  },
  {
    year: 2022,
    event: "Spaceport America Cup",
    place: "2nd place",
    detail: "10k Hybrid, Liquid & Others",
    rocket: "R4V2",
  },
  {
    year: 2023,
    event: "Spaceport America Cup",
    place: "2nd place",
    detail: "10k SRAD Hybrid",
    rocket: "R5",
  },
  {
    year: 2024,
    event: "Spaceport America Cup",
    place: "2nd place",
    detail: "10k SRAD Hybrid/Liquid",
    rocket: "R6",
  },
  {
    year: 2025,
    event: "European Rocketry Challenge",
    place: "3rd place",
    detail: "Payload category",
    rocket: "R7",
  },
  {
    year: 2026,
    event: "FAR-OUT",
    place: "2nd place + awards",
    detail:
      "3k–15k ft · awards for liquid engine efficiency, launch operations and ground support",
    rocket: "R7",
  },
];

export const team = {
  board: [
    { role: "President", name: "Oliwia Opoń" },
    { role: "Vice President, Business & HR", name: "Radosław Pogodziński" },
    { role: "Vice President, Projects", name: "Stanisław Posacki" },
    { role: "Vice President, Logistics", name: "Tadeusz Zięba" },
  ],
  departments: [
    {
      name: "Propulsion",
      members: 23,
      leads: ["Jędrzej Szczepankiewicz", "Mikołaj Kubik"],
    },
    {
      name: "Ground support",
      members: 22,
      leads: ["Tadeusz Zięba", "Tymoteusz Pytko"],
    },
    {
      name: "Electronics & software",
      members: 21,
      leads: ["Igor Szuniewicz", "Bartosz Kamieniarz"],
    },
    { name: "Structure", members: 13, leads: ["Maja Grygierczyk"] },
    { name: "Recovery", members: 11, leads: ["Aleksandra Olszewska"] },
    { name: "PR & marketing", members: 10, leads: ["Julia Łuczak"] },
    { name: "ACS", members: 9, leads: ["Mateusz Pilecki"] },
    { name: "Aerodynamics", members: 8, leads: ["Zofia Peter"] },
    { name: "Payload", members: 5, leads: ["Arkadiusz Wilczyński"] },
    { name: "Business", members: 4, leads: ["Szymon Rzewuski"] },
  ] satisfies TeamGroup[],
  programs: [
    { name: "PoliWRocket", kind: "Experimental sounding rockets" },
    { name: "PoliFloater", kind: "Stratospheric balloons" },
  ] satisfies TeamGroup[],
  projectTeams: [
    { name: "Hybrids", members: 13, leads: ["Dominik Jaszczyk"] },
    { name: "RamJet", members: 14 },
    { name: "M.A.C.K.I", members: 8 },
    { name: "Astrum Deluge", members: 7 },
    { name: "ASTRA", members: 7 },
  ] satisfies TeamGroup[],
};

export const partners = {
  institutional: [
    "Wrocław University of Science and Technology",
    "Faculty of Mechanical Engineering",
    "Faculty of Electronics, Photonics and Microsystems",
    "Fundacja Manus",
    // The logo artwork reads "Ministerstwo Nauki i Szkolnictwa Wyższego". Confirm with the club.
    "Ministry of Science and Higher Education",
  ],
  industry: [
    "Tarczyński",
    "Air Products",
    "Computer Controls",
    "Łukasiewicz – Institute of Aviation",
    "Symkom",
    "Ansys",
    "Solid Expert",
    "PMI Outsourcing",
    "Scanway Space",
    "Mitutoyo",
    "Wilhelm",
    "Würth Elektronik",
    "Wena Project",
    "PPK Precision Engineering",
    "Endress+Hauser",
    "Swagelok",
    "Green Cell",
    "Drukarnia Edytor",
    "Overleaf",
    "Wena Group",
    "TKM Projekt",
    "Alux Profile",
    "Polska Światu",
    "Fiberlogy",
    "Dewesoft",
    "JUMO",
    "MiW Group",
    "GLM",
    "White Electronics",
  ],
};

/**
 * Benefits must be confirmed by the club before going live. Order matters on the Work card: the
 * long benefit shares a row with the tallest students row.
 */
export const partnerBenefits = [
  "Direct access to 115 engineering students",
  "Your brand on our rockets and at international competitions in the USA and Portugal",
  "Your components tested in real flight",
];

export const contact = {
  email: "pwrinspace@pwr.edu.pl",
  location: "ul. Łukasiewicza 5/7, 50-370 Wrocław",
  workshop: "pl. Grunwaldzki 61, 50-366 Wrocław",
};

export const social: SocialLink[] = [
  { name: "Facebook", url: "https://www.facebook.com/pwrinspace" },
  { name: "Instagram", url: "https://www.instagram.com/pwrinspace/" },
  { name: "LinkedIn", url: "https://www.linkedin.com/company/pwr-in-space/" },
  { name: "TikTok", url: "https://www.tiktok.com/@pwrinspace" },
  { name: "YouTube", url: "https://www.youtube.com/@poliwrocket1294" },
];

/** Sub-pages the landing links to (not built yet). */
export const sitemap = [
  { label: "About", href: "/about" },
  { label: "Team", href: "/team" },
  { label: "Projects", href: "/projects" },
  { label: "Partners", href: "/partners" },
  { label: "Join us", href: "/join" },
  { label: "Contact", href: "/contact" },
];

/** The value of a fact by its label, or null. */
export function factValue(label: string): number | null {
  return facts.find((f) => f.label === label)?.value ?? null;
}
