import { useTranslations } from "next-intl"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildFaqJsonLd } from "@/lib/seo/schemas"
import { Accordion, type AccItem } from "@/components/f/ui/Accordion"
import { Section } from "@/components/f/ui/Page"

export interface FaqPair {
  q: string
  a: string
}

/** The FAQ written for a category or product in the admin (metadata.faq, a JSON list of { q, a }). */
export function parseFaq(raw: unknown): FaqPair[] {
  if (!raw || typeof raw !== "string") return []
  try {
    const list = JSON.parse(raw)
    return Array.isArray(list) ? list.filter((x: any) => x && x.q && x.a).map((x: any) => ({ q: String(x.q), a: String(x.a) })) : []
  } catch {
    return []
  }
}

/** The category's own FAQ (Category Settings) as F's accordion on a butter panel, with its FAQPage markup. */
export function CategoryFaq({ faq, name }: { faq: FaqPair[]; name: string }) {
  const t = useTranslations("f.sh")
  if (!faq.length) return null
  const items: AccItem[] = faq.map((x: FaqPair, i: number) => ({ id: `q${i}`, title: x.q, body: <p>{x.a}</p> }))
  return (
    <Section panel tone="butter" labelledby="sh-faq-t" className="sh-faq">
      <JsonLd data={buildFaqJsonLd(faq)} />
      <div className="sh-faq-in">
        <div>
          <h2 className="disp h2 sh-faq-t" id="sh-faq-t">{t("faqT", { cat: name })}</h2>
          <p className="sub">{t("faqSub")}</p>
        </div>
        <Accordion items={items} />
      </div>
    </Section>
  )
}
