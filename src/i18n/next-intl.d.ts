import type about from "../messages/pl/about.json";
import type common from "../messages/pl/common.json";
import type contact from "../messages/pl/contact.json";
import type home from "../messages/pl/home.json";
import type join from "../messages/pl/join.json";
import type news from "../messages/pl/news.json";
import type newsletter from "../messages/pl/newsletter.json";
import type partners from "../messages/pl/partners.json";
import type projects from "../messages/pl/projects.json";
import type team from "../messages/pl/team.json";

import type { routing } from "./routing";

// Checks translation keys and languages at compile time. Polish is the reference language.
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: {
      common: typeof common;
      home: typeof home;
      about: typeof about;
      news: typeof news;
      team: typeof team;
      projects: typeof projects;
      join: typeof join;
      partners: typeof partners;
      contact: typeof contact;
      newsletter: typeof newsletter;
    };
  }
}
