import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { JsonLd } from "@/components/seo/JsonLd"
import { Breadcrumb } from "@/components/f/ui/Page"
import { Guides } from "@/components/f/home/Guides"
import { getGuides } from "@/components/f/home/guides-data"
import { QuizCard } from "@/components/f/quiz/QuizCard"
import { QuizFacts, QuizShare } from "@/components/f/quiz/QuizBits"
import { quizData } from "@/components/f/quiz/data"
import { getFCatalog } from "@/lib/f/data"
import { buildBreadcrumbJsonLd } from "@/lib/seo/schemas"
import { localeUrl, pageMetadata } from "@/lib/seo/metadata"

const PATH = "/routine"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const [t, tm] = await Promise.all([
    getTranslations({ locale, namespace: "f.qz" }),
    getTranslations({ locale, namespace: "metadata" }),
  ])
  return pageMetadata({ locale, path: PATH, title: t("title"), description: t("metaDescription"), siteName: tm("siteName") })
}

/**
 * "روتينك مع غلوريا" / "Your routine with Glowrea", the page behind the link people share: a butter band with the
 * title and F's short intro, the quiz card, F's facts and the share block; then the reading guides. The quiz only
 * recommends products in stock, sent from here.
 */
export default async function RoutinePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const [catalog, guides, t, tn] = await Promise.all([
    getFCatalog(locale),
    getGuides(locale),
    getTranslations({ locale, namespace: "f.qz" }),
    getTranslations({ locale, namespace: "f.nav" }),
  ])
  const url = localeUrl(locale, PATH)
  const crumbs = [{ label: tn("home"), href: "/" }, { label: t("title") }]

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: tn("home"), url: localeUrl(locale) },
          { name: t("title"), url },
        ])}
      />
      <div className={`qz-page qz-${locale}`}>
        <section className="qz-band" data-tone="butter" aria-labelledby="qz-title">
          <div className="wrap qz-grid">
            <div className="qz-head">
              <Breadcrumb items={crumbs} />
              <h1 className="disp qz-h1" id="qz-title">{t("title")}</h1>
              <p className="qz-lead">{t("sub")}</p>
            </div>
            <div className="qz-slot">
              <QuizCard level={2} data={quizData(catalog.products)} shareUrl={url} />
            </div>
            <div className="qz-aside">
              <QuizFacts />
              <QuizShare url={url} />
            </div>
          </div>
        </section>
        <Guides guides={guides} />
      </div>
    </>
  )
}
