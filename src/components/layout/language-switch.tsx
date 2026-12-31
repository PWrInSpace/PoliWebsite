"use client";

import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";

/** Links to the same page in the other language. */
export function LanguageSwitch({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("common.language.switchTo");
  const pathname = usePathname();
  const other = useLocale() === "pl" ? "en" : "pl";

  return (
    <Button asChild variant="outline" size="icon" className="font-mono text-sm">
      <Link
        href={pathname}
        locale={other}
        hrefLang={other}
        aria-label={t(other)}
        onClick={onNavigate}
      >
        {other.toUpperCase()}
      </Link>
    </Button>
  );
}
