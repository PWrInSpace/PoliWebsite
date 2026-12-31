import { useTranslations } from "next-intl";

/** Stands in for the content of a page that isn't built yet. Page tickets replace it. */
export function PagePlaceholder({ id }: { id?: string }) {
  const t = useTranslations("common");
  return (
    <section className="px-[max(5vw,16px)] py-[clamp(40px,6vw,80px)]" id={id}>
      <div className="mx-auto max-w-[1240px]">
        <p className="border-line-dark bg-hull text-soft rounded-lg border p-6">
          {t("placeholder")}
        </p>
      </div>
    </section>
  );
}
