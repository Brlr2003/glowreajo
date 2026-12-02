import { getTranslations } from "next-intl/server"
import { getCategories, getCategoryName } from "@/lib/categories"
import { getSiteSettings } from "@/lib/site-settings"
import { getStoreProducts } from "@/lib/store-products"
import { getFCatalog } from "@/lib/f/data"
import { L, plateCls } from "@/lib/f/format"
import { catIcon } from "@/lib/f/icons"
import type { FProduct } from "@/lib/f/types"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo/schemas"
import { localeUrl } from "@/lib/seo/metadata"
import { parseFaq, type FaqPair } from "@/components/f/shop/CategoryFaq"
import { Section } from "@/components/f/ui/Page"
import { Pill } from "@/components/f/ui/Pill"
import { FaqView } from "@/components/f/info/FaqView"
import { idPart, topicGroups, type FaqEntry, type FaqGroup } from "@/components/f/info/faq-topics"

const DEFAULT_WHATSAPP = "962782045415"

const entries = (list: FaqPair[]): FaqEntry[] => list.map((x: FaqPair, i: number) => ({ id: "q" + i, q: x.q, a: x.a }))

/**
 * F's FAQ page. Everything is read here on the server: the general questions from Site Settings (sorted into F's
 * topics), then each category's questions (Category Settings) and each product's (its FAQ widget), as the old page
 * showed them. All the answers are in the HTML, with the FAQPage and breadcrumb markup.
 */
export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  // The same cached requests as the layout's catalog (lib/f/data.ts), so nothing is fetched twice.
  const [settings, categories, products, catalog, t, tn] = await Promise.all([
    getSiteSettings(locale),
    getCategories(locale),
    getStoreProducts("limit=200", locale),
    getFCatalog(locale),
    getTranslations({ locale, namespace: "f.fq" }),
    getTranslations({ locale, namespace: "f.nav" }),
  ])

  const groups: FaqGroup[] = topicGroups(parseFaq(settings?.general_faq)).map((g: Omit<FaqGroup, "title">) => ({
    ...g,
    title: t(`g.${g.id}`),
  }))

  // The tints go on in turn after the topics (pl1 to pl4).
  let tint = groups.length
  // A category's questions in the page's language (faq_ar for Arabic, else the English list).
  categories.forEach((cat: any) => {
    const meta = cat.metadata || {}
    const own = locale === "ar" ? parseFaq(meta.faq_ar) : []
    const items = own.length ? own : parseFaq(meta.faq)
    if (!items.length) return
    groups.push({
      id: "c-" + idPart(cat.handle),
      kind: "cat",
      title: getCategoryName(cat, locale),
      icon: catIcon({ icon: meta.icon, h: cat.handle }),
      tone: plateCls(tint++),
      href: `/shop/${cat.handle}`,
      items: entries(items),
    })
  })

  const byHandle = new Map<string, FProduct>(catalog.products.map((p: FProduct) => [p.h, p] as [string, FProduct]))
  products.forEach((product: any) => {
    const items = parseFaq(product.metadata?.faq)
    if (!items.length) return
    const p = byHandle.get(product.handle)
    groups.push({
      id: "p-" + idPart(product.handle),
      kind: "prod",
      title: p ? `${p.brand} ${L(p.name, locale)}` : product.title,
      icon: "jar",
      tone: plateCls(tint++),
      href: `/product/${product.handle}`,
      items: entries(items),
    })
  })

  const all = groups.flatMap((g: FaqGroup) => g.items.map((it: FaqEntry) => ({ q: it.q, a: it.a })))
  const wa = "https://wa.me/" + (settings?.whatsapp || DEFAULT_WHATSAPP).replace(/\D/g, "")
  const crumbs = [{ label: tn("home"), href: "/" }, { label: tn("faq") }]

  return (
    <>
      <JsonLd
        data={[
          ...(all.length ? [buildFaqJsonLd(all)] : []),
          buildBreadcrumbJsonLd([
            { name: tn("home"), url: localeUrl(locale) },
            { name: tn("faq"), url: localeUrl(locale, "/faq") },
          ]),
        ]}
      />
      <FaqView groups={groups} crumbs={crumbs} wa={wa} />
      <Section tone="bubble" panel labelledby="fq-help-h" className="fq-help-p">
        <div className="fq-help">
          <div className="fq-help-txt">
            <h2 className="disp h2" id="fq-help-h">{t("helpTitle")}</h2>
            <p className="sub">{t("helpSub")}</p>
          </div>
          <div className="fq-help-acts">
            <Pill kind="ink" href={wa} icon="whatsapp">{t("wa")}</Pill>
            <Pill kind="line" href="/contact" iconEnd="arrow">{t("contact")}</Pill>
          </div>
        </div>
      </Section>
    </>
  )
}
