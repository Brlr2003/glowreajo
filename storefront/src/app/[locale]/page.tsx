import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildStoreJsonLd, buildWebSiteJsonLd } from "@/lib/seo/schemas"
import { localeUrl, pageMetadata } from "@/lib/seo/metadata"
import { getSiteSettings } from "@/lib/site-settings"
import { getTestimonials } from "@/lib/testimonials"
import { getFCatalog } from "@/lib/f/data"
import { homePicks } from "@/components/f/home/data"
import { getGuides } from "@/components/f/home/guides-data"
import { HomeHero } from "@/components/f/home/HomeHero"
import { Marquee } from "@/components/f/home/Marquee"
import { Textures } from "@/components/f/home/Textures"
import { Best, Help, Why } from "@/components/f/home/Sections"
import { Routine } from "@/components/f/home/Routine"
import { QuizSection } from "@/components/f/home/QuizSection"
import { Msgs } from "@/components/f/home/Msgs"
import { Guides } from "@/components/f/home/Guides"
import { quizData } from "@/components/f/quiz/data"

const DEFAULT_WHATSAPP = "962782045415"
const DEFAULT_INSTAGRAM = "https://www.instagram.com/glowreajo/"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "metadata" })
  return pageMetadata({
    locale,
    path: "",
    title: t("title"),
    description: t("description"),
    siteName: t("siteName"),
    absoluteTitle: true,
  })
}

/**
 * Direction F's home, section by section in F's order: the benefit hero, the facts marquee, the textures bento,
 * most loved, the routine on pedestals, the routine quiz, why Glowrea, the customers' messages, the reading guides
 * and the WhatsApp help panel. Everything is fetched here on the server, so the products, quotes and guides are in
 * the HTML that crawlers and AI answer engines read.
 */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  // The catalog is the same cached request as the layout's (lib/f/data.ts), so it is fetched once.
  const [catalog, testimonials, settings, guides] = await Promise.all([
    getFCatalog(locale),
    getTestimonials(locale),
    getSiteSettings(locale),
    getGuides(locale),
  ])
  const picks = homePicks(catalog)
  const whatsapp = (settings?.whatsapp || DEFAULT_WHATSAPP).replace(/\D/g, "")

  return (
    <>
      <JsonLd data={[buildStoreJsonLd(locale, settings), buildWebSiteJsonLd()]} />
      <div className={`hm-root hm-${locale}`}>
        <HomeHero items={picks.hero} />
        <Marquee />
        <Textures tiles={picks.tiles} />
        <Best products={picks.best} />
        <Routine steps={picks.steps} />
        <QuizSection data={quizData(catalog.products)} shareUrl={localeUrl(locale, "/routine")} />
        <Why images={picks.why} />
        <Msgs quotes={testimonials} instagram={settings?.instagram_url || DEFAULT_INSTAGRAM} />
        <Guides guides={guides} />
        <Help images={picks.help} whatsapp={whatsapp} />
      </div>
    </>
  )
}
