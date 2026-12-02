import { useLocale, useTranslations } from "next-intl"
import { L, money } from "@/lib/f/format"
import type { FProduct, FVariant } from "@/lib/f/types"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildFaqJsonLd } from "@/lib/seo/schemas"
import { Accordion, type AccItem } from "@/components/f/ui/Accordion"
import { Section } from "@/components/f/ui/Page"
import { CONCERNS, SKINS } from "@/components/f/shop/state"
import type { FaqPair } from "@/components/f/shop/CategoryFaq"
import { STEPS, stepOf } from "./routine"
import { joinList, variantLabel } from "./text"
import { WaPill } from "./WaPill"

interface FaqProps {
  p: FProduct
  /** The FAQ written for this product in the admin (metadata.faq). */
  store: FaqPair[]
  url: string
}

/**
 * Questions about this product: the admin's own FAQ first (with its FAQPage markup, as before), then the ones the
 * product data answers (skin types, concerns, the routine step, the sizes). Shown with any admin question, or two
 * or more from the data.
 */
export function ProductFaq({ p, store, url }: FaqProps) {
  const t = useTranslations("f")
  const locale = useLocale()
  const items: AccItem[] = store.map((x: FaqPair, i: number) => ({ id: `s${i}`, title: x.q, body: <p>{x.a}</p> }))
  const say = (id: string, title: string, answer: string) => items.push({ id, title, body: <p>{answer}</p> })

  const skins = p.skin.filter((k: string) => SKINS.includes(k))
  if (p.skin.includes("all")) say("skin", t("pd.q.skin"), t("pd.a.skinAll"))
  else if (skins.length) say("skin", t("pd.q.skin"), t("pd.a.skin", { list: joinList(skins.map((k: string) => t(`pd.sk.${k}`)), locale) }))
  const cons = p.concerns.filter((k: string) => CONCERNS.includes(k))
  if (cons.length) say("con", t("pd.q.con"), t("pd.a.con", { list: joinList(cons.map((k: string) => t(`pd.cn.${k}`)), locale) }))
  const si = stepOf(p)
  if (si != null) {
    let a = si === 0 && /\b(oil|balm)\b/i.test(p.name.en) ? t("pd.a.oil") : t(`pd.a.${STEPS[si]}`)
    if (/retin/i.test(p.name.en)) a += ` ${t("pd.a.retinal")}`
    say("step", t("pd.q.step"), a)
  }
  if (p.variants.length > 1) {
    const list = joinList(p.variants.map((x: FVariant) => t("pd.sizeAt", { size: variantLabel(x, locale), price: money(x.price, locale) })), locale)
    say("sizes", t("pd.q.sizes"), t("pd.a.sizes", { n: p.variants.length, list }))
  }
  if (!store.length && items.length < 2) return null

  const name = `${p.brand} ${L(p.name, locale)}`
  return (
    <Section panel tone="lilac" labelledby="pd-faq-t" className="pd-faq">
      {store.length ? <JsonLd data={buildFaqJsonLd(store)} /> : null}
      <div className="pd-faq-in">
        <div className="pd-faq-h">
          <h2 className="disp h2 pd-faq-t" id="pd-faq-t">{t("pd.faqT")}</h2>
          <p className="sub">{t("pd.faqSub")}</p>
          <WaPill kind="ink" size="s" msg={`${t("pd.waMsg", { name, price: money(p.price, locale) })}\n\n${url}`}>{t("pd.ask")}</WaPill>
        </div>
        <Accordion items={items} />
      </div>
    </Section>
  )
}
