import { getTranslations } from "next-intl/server"
import { getSiteSettings } from "@/lib/site-settings"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildBreadcrumbJsonLd } from "@/lib/seo/schemas"
import { localeUrl } from "@/lib/seo/metadata"
import { parseFaq } from "@/components/f/shop/CategoryFaq"
import { Accordion } from "@/components/f/ui/Accordion"
import { PageHead, Section, SectionHead } from "@/components/f/ui/Page"
import { Pill } from "@/components/f/ui/Pill"
import { contactInfo } from "@/components/f/info/contact"
import { ContactWays } from "@/components/f/info/ContactWays"
import { ContactForm } from "@/components/f/info/ContactForm"
import { faqTeaser, type FaqEntry } from "@/components/f/info/faq-topics"

/**
 * F's contact page: WhatsApp first, the phone and the email to copy, Instagram, a message form that opens WhatsApp
 * with the message written in it, and three common questions leading to the FAQ. Site Settings are read here on the
 * server (cached with the layout's request), so every contact detail is in the HTML.
 */
export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const [settings, t, tn] = await Promise.all([
    getSiteSettings(locale),
    getTranslations({ locale, namespace: "f.ct" }),
    getTranslations({ locale, namespace: "f.nav" }),
  ])
  const info = contactInfo(settings)
  const teaser = faqTeaser(parseFaq(settings?.general_faq))
  const crumbs = [{ label: tn("home"), href: "/" }, { label: t("title") }]

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: tn("home"), url: localeUrl(locale) },
          { name: tn("contact"), url: localeUrl(locale, "/contact") },
        ])}
      />
      <PageHead tone="bubble" title={t("title")} sub={t("sub")} crumbs={crumbs}>
        <Pill kind="ink" href={info.waHref} icon="whatsapp">{t("waBtn")}</Pill>
      </PageHead>

      <Section labelledby="ct-ways-h" className="ct-main">
        <div className="ct-grid">
          <ContactWays info={info} />
          <ContactForm wa={info.wa} />
        </div>
      </Section>

      {teaser.length ? (
        <Section labelledby="ct-faq-h" className="ct-faq">
          <SectionHead
            id="ct-faq-h"
            title={t("faqTitle")}
            sub={t("faqSub")}
            action={<Pill kind="ink" size="s" href="/faq" iconEnd="arrow">{t("faqAll")}</Pill>}
          />
          <Accordion single items={teaser.map((x: FaqEntry) => ({ id: x.id, title: x.q, body: <p>{x.a}</p> }))} />
        </Section>
      ) : null}
    </>
  )
}
