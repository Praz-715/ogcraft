import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";

export default function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations("Landing");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <span className="text-sm font-medium tracking-widest text-neutral-500 uppercase">
        OGCraft
      </span>
      <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-6xl">
        {t("tagline")}
      </h1>
      <p className="max-w-xl text-lg text-neutral-600 dark:text-neutral-400">
        {t("subtitle")}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/editor" className={buttonVariants({ size: "lg" })}>
          {t("ctaPrimary")}
        </Link>
        <Link
          href="/templates"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          {t("ctaSecondary")}
        </Link>
      </div>
      <p className="text-xs text-neutral-500">{t("noLoginNeeded")}</p>

      {/* Locale switcher sederhana — bukti i18n jalan */}
      <div className="mt-8 flex gap-3 text-xs text-neutral-500">
        <Link href="/" locale="en" className="hover:underline">
          English
        </Link>
        <span>·</span>
        <Link href="/" locale="id" className="hover:underline">
          Bahasa Indonesia
        </Link>
      </div>
    </main>
  );
}
