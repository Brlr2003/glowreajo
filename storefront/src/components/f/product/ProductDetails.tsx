import { useLocale, useTranslations } from "next-intl"
import { Accordion, type AccItem } from "@/components/f/ui/Accordion"
import { StoreText } from "./text"

type Lang = "ar" | "en"
const str = (v: unknown): string => (typeof v === "string" ? v.trim() : "")

/** The product's texts in both languages, from the store's fields (product-translation widget in the admin). */
function textsOf(product: any): Record<"desc" | "how" | "ing", Record<Lang, string>> {
  const m = product?.metadata || {}
  return {
    desc: { ar: str(m.description_html_ar) || str(m.description_ar), en: str(m.description_html) || str(product?.description) },
    how: { ar: str(m.how_to_use_html_ar) || str(m.how_to_use_ar), en: str(m.how_to_use_html) || str(m.how_to_use) },
    ing: { ar: str(m.ingredients_html_ar) || str(m.ingredients_ar), en: str(m.ingredients_html) || str(m.ingredients) },
  }
}

/**
 * The details accordion: description (open), how to use and ingredients in the page's language. A section empty in
 * the page's language shows the other language under a short note; one empty in both is left out. Rendered on the
 * server; closed panels stay in the HTML.
 */
export function ProductDetails({ product }: { product: any }) {
  const t = useTranslations("f.pd")
  const locale: Lang = useLocale() === "ar" ? "ar" : "en"
  const other: Lang = locale === "ar" ? "en" : "ar"
  const texts = textsOf(product)
  const titles = { desc: t("details"), how: t("how"), ing: t("ing") }
  const items: AccItem[] = []
  for (const id of ["desc", "how", "ing"] as const) {
    const mine = texts[id][locale]
    const text = mine || texts[id][other]
    if (!text) continue
    items.push({
      id,
      title: titles[id],
      body: (
        <>
          {mine ? null : <p className="pd-fb">{t(other === "en" ? "onlyEn" : "onlyAr")}</p>}
          <StoreText text={text} lang={mine ? undefined : other} />
        </>
      ),
    })
  }
  if (!items.length) return null
  return <Accordion items={items} defaultOpen={["desc"]} level={2} className="pd-acc" />
}
