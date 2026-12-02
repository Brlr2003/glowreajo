"use client"

import { useTranslations } from "next-intl"
import { PageHead } from "@/components/f/ui/Page"
import { Pill } from "@/components/f/ui/Pill"

/**
 * A page that failed to render, in F's look (the prototype's crash state): the lilac head says so, the header and
 * footer keep working around it, and she can try again (reset re-renders the page) or go home.
 */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("f")
  return (
    <PageHead tone="lilac" title={t("app.crashTitle")} sub={t("app.crashLine")}>
      <Pill kind="ink" href="/" icon="home">{t("nav.home")}</Pill>
      <Pill kind="line" icon="refresh" onClick={() => reset()}>{t("app.retry")}</Pill>
    </PageHead>
  )
}
