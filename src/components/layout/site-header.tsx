"use client";

import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { LogoMark } from "@/components/home/primitives";
import { Button } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { LanguageSwitch } from "./language-switch";
import { NAV_ITEMS } from "./nav-items";
import { SocialIcon } from "./social-icon";

const MENU_ID = "site-menu";
/** From this width the links fit in the bar. The same value is in the min-[1080px] classes below. */
const DESKTOP = "(min-width: 1080px)";
const SOLID_AFTER_PX = 25;

function onScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => {
    window.removeEventListener("scroll", callback);
  };
}

function isScrolled() {
  return window.scrollY > SOLID_AFTER_PX;
}

interface SiteHeaderProps {
  social: { name: string; url: string }[];
  /** The id of the element with the rest of the page. It can't be focused while the menu is open. */
  contentId: string;
}

export function SiteHeader({ social, contentId }: SiteHeaderProps) {
  const t = useTranslations("common.nav");
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const scrolled = useSyncExternalStore(onScroll, isScrolled, () => false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Switching the language replaces <html>, and with it the class set by the script in the layout.
  useEffect(() => {
    document.documentElement.classList.add("js");
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }
    const close = () => {
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        toggleRef.current?.focus();
      }
    };
    const desktop = window.matchMedia(DESKTOP);
    const content = document.querySelector<HTMLElement>(`#${contentId}`);
    const root = document.documentElement;

    content?.setAttribute("inert", "");
    root.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", close);
    return () => {
      content?.removeAttribute("inert");
      root.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", close);
    };
  }, [open, contentId]);

  const closeMenu = () => {
    setOpen(false);
  };

  const links = NAV_ITEMS.map(({ key, href }) => ({
    href,
    label: t(key),
    current: pathname === href || pathname.startsWith(`${href}/`),
  }));

  return (
    <>
      <a
        className="bg-snow text-ink fixed top-2 left-4 z-70 inline-flex min-h-12 -translate-y-[200%] items-center rounded-full px-5 font-medium focus-visible:translate-y-0"
        href="#main"
        inert={open}
      >
        {t("skip")}
      </a>
      <header
        className={cn(
          "text-snow fixed inset-x-0 top-0 z-60 flex h-(--nav-h) items-center gap-3 border-b px-[max(3vw,16px)] transition-colors duration-(--t-ui) min-[1080px]:gap-5",
          isHome && !scrolled && !open
            ? "from-void/90 via-void/70 border-transparent bg-linear-to-b via-60% to-transparent bg-origin-border"
            : "border-line-dark bg-void/85 backdrop-blur-[14px]",
        )}
      >
        <Link
          className="rounded-sm transition-colors duration-(--t-hover) hover:text-white"
          href="/"
          aria-label={t("home")}
          onClick={closeMenu}
        >
          <LogoMark
            className="h-12 w-auto min-[900px]:h-14"
            width="116"
            height="42"
            viewBox="0 0 116 42"
          />
        </Link>
        <nav
          className="ml-auto hidden min-[1080px]:block"
          aria-label={t("label")}
        >
          <ul className="flex gap-5">
            {links.map(({ href, label, current }) => (
              <li key={href}>
                <Link
                  className="text-soft hover:text-snow aria-[current=page]:text-snow aria-[current=page]:after:bg-accent relative inline-flex min-h-11 items-center text-[15px] whitespace-nowrap transition-colors duration-(--t-hover) after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5"
                  href={href}
                  aria-current={current ? "page" : undefined}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 min-[1080px]:ml-0">
          <LanguageSwitch onNavigate={closeMenu} />
          <Button
            ref={toggleRef}
            className="min-[1080px]:hidden"
            variant="outline"
            size="icon"
            aria-expanded={open}
            aria-controls={MENU_ID}
            aria-label={open ? t("closeMenu") : t("openMenu")}
            onClick={() => {
              setOpen(!open);
            }}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </header>
      <div
        className="bg-void fixed inset-x-0 top-(--nav-h) bottom-0 z-59 flex flex-col gap-6 overflow-y-auto overscroll-contain px-[max(5vw,16px)] py-7 min-[1080px]:hidden"
        id={MENU_ID}
        hidden={!open}
      >
        <nav aria-label={t("label")}>
          <ul className="flex flex-col gap-1.5">
            {links.map(({ href, label, current }) => (
              <li key={href}>
                <Link
                  className="font-display hover:text-accent aria-[current=page]:text-accent inline-block py-1.5 text-[40px] leading-[1.1] font-extrabold uppercase font-stretch-[62%]"
                  href={href}
                  aria-current={current ? "page" : undefined}
                  onClick={closeMenu}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="flex gap-2.5" aria-label={t("social")}>
          {social.map(({ name, url }) => (
            <li key={name}>
              <Button asChild variant="outline" size="icon">
                <a href={url} aria-label={name}>
                  <SocialIcon name={name} />
                </a>
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
