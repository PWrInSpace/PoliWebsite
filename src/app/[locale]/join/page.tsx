import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/layout/page-header";
import { PagePlaceholder } from "@/components/layout/page-placeholder";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("join");
  return { title: t("title") };
}

export default function JoinPage() {
  const t = useTranslations("join");
  return (
    <main id="main">
      <PageHeader title={t("title")} label={t("label")} />
      <PagePlaceholder id="how-it-works" />
    </main>
  );
}
