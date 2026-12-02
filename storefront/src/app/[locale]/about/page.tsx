import { getTranslations } from "next-intl/server"
import { getSiteSettings } from "@/lib/site-settings"
import { getFCatalog } from "@/lib/f/data"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildBreadcrumbJsonLd } from "@/lib/seo/schemas"
import { localeUrl } from "@/lib/seo/metadata"
import { makePicker } from "@/components/f/home/pick"
import { contactInfo } from "@/components/f/info/contact"
import { AboutHead } from "@/components/f/info/AboutHead"
import { AboutCta, AboutKBeauty, AboutStory, AboutValues, AboutWhy, type ValueCard, type WhyCard } from "@/components/f/info/AboutSections"

function parseValues(raw: string | null | undefined): ValueCard[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((v: any) => v && v.title) : []
  } catch {
    return []
  }
}

// F's promise cards and the product each one shows (F ids); a sold out one gives way to an in-stock product
// of the same kind with a cutout (components/f/home/pick.ts).
const WHY: [WhyCard["k"], string][] = [["w1", "p05"], ["w2", "p08"], ["w3", "p11"], ["w4", "p02"]]

/**
 * F's About page. Rendered on the server so the About texts (Site Settings, in the page's language) are in the HTML
 * that crawlers and AI answer engines read: the intro under the title, the story with the La Vie JAD line, the
 * values, F's four promises, why Korean skincare and the calls to the quiz and the shop.
 */
export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  // The catalog is the same cached request as the layout's (lib/f/data.ts).
  const [settings, catalog, tn] = await Promise.all([
    getSiteSettings(locale),
    getFCatalog(locale),
    getTranslations({ locale, namespace: "f.nav" }),
  ])
  const intro = settings?.about_intro || ""
  const story = settings?.about_story || ""
  const kbeauty = settings?.about_kbeauty || ""
  const values = parseValues(settings?.about_values)
  const wa = contactInfo(settings).waHref

  const { pick } = makePicker(catalog.products)
  const used = new Set<string>()
  const why: WhyCard[] = WHY.map(([k, ref]: [WhyCard["k"], string]) => {
    const r = pick(ref, { img: true }, used)
    if (r) used.add(r.p.h)
    return { k, img: r?.p.img ?? null }
  })

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: tn("home"), url: localeUrl(locale) },
          { name: tn("about"), url: localeUrl(locale, "/about") },
        ])}
      />
      <AboutHead intro={intro} withDist={!story} />
      {story ? <AboutStory html={story} /> : null}
      {values.length ? <AboutValues values={values} /> : null}
      <AboutWhy cards={why} wa={wa} />
      {kbeauty ? <AboutKBeauty html={kbeauty} /> : null}
      <AboutCta wa={wa} />
    </>
  )
}
