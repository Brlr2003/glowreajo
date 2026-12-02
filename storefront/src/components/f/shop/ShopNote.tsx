"use client"

import { useTranslations } from "next-intl"
import { useSiteSettings } from "@/context/SiteSettingsContext"
import { Pill } from "@/components/f/ui/Pill"
import { Section } from "@/components/f/ui/Page"

// The "how to choose" note each main category shows (by the store's category handle); the others get the quiz prompt.
const NOTE: Record<string, string> = {
  cleansers: "cleansers",
  toners: "toners",
  serums: "serums",
  moisturizers: "moisturizers",
  cream: "moisturizers",
  sunscreens: "sunscreens",
  "masks-treatments": "masks",
  "eye-patches": "eyes",
}

/** Under the products: how to choose in this category, or "not sure where to start?" with the routine quiz. */
export function ShopNote({ cat }: { cat: string | null }) {
  const t = useTranslations("f")
  const wa = useSiteSettings()?.whatsapp
  const key = cat && NOTE[cat] ? NOTE[cat] : ""
  return (
    <Section panel tone={key ? "lilac" : "bubble"} labelledby="sh-note-t" className="sh-note">
      <div className="sh-note-in">
        <div>
          <h2 className="disp sh-note-h" id="sh-note-t">{key ? t(`sh.howT.${key}`) : t("sh.quizT")}</h2>
          <p className="sh-note-p">{key ? t(`sh.how.${key}`) : t("sh.quizL")}</p>
        </div>
        <div className="sh-note-acts">
          <Pill kind="ink" icon="heart" href="/routine">{t("nav.quiz")}</Pill>
          {wa ? <Pill kind="line" icon="whatsapp" href={`https://wa.me/${wa.replace(/\D/g, "")}`}>{t("wa.fab")}</Pill> : null}
        </div>
      </div>
    </Section>
  )
}
