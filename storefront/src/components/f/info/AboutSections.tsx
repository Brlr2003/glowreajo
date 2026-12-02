import Image from "next/image"
import { useTranslations } from "next-intl"
import { plateCls } from "@/lib/f/format"
import { Icon } from "@/components/f/ui/Icon"
import { Section, SectionHead } from "@/components/f/ui/Page"
import { Pill } from "@/components/f/ui/Pill"
import { Rich } from "@/components/f/ui/Rich"
import { DistLine } from "@/components/f/product/DistLine"

// The About page's sections in F's panels. The texts are the store's own (Site Settings, in the page's language);
// F adds its four promises and the calls to the quiz and the shop.

export interface ValueCard {
  icon: string
  title: string
  description?: string
}

/** One of F's promise cards (w1 to w4) with the in-stock product cutout it shows, if any. */
export interface WhyCard {
  k: "w1" | "w2" | "w3" | "w4"
  img: string | null
}

// The admin picks each value's icon from the store's list (Site Settings); these are F's. "sparkles" sits on the
// "100% authentic" value, so it gets the shield.
const VALUE_ICON: Record<string, string> = { heart: "heart", sparkles: "shield", globe: "globe", leaf: "leaf", shield: "shield", star: "heart", zap: "drop", sun: "sun" }

/** Our story: the heading (with the La Vie JAD line) stays in view while the store's text scrolls. */
export function AboutStory({ html }: { html: string }) {
  const t = useTranslations("f.ab")
  return (
    <Section labelledby="ab-story-h" className="ab-story">
      <div className="ab-story-grid">
        <div className="ab-story-head">
          <h2 className="disp h2" id="ab-story-h">{t("story")}</h2>
          <p className="sub">{t("storyLine")}</p>
          <p className="sub"><DistLine /></p>
        </div>
        <Rich html={html} className="ab-rich" />
      </div>
    </Section>
  )
}

export function AboutValues({ values }: { values: ValueCard[] }) {
  const t = useTranslations("f.ab")
  return (
    <Section tone="lilac" panel labelledby="ab-values-h" className="ab-values">
      <SectionHead id="ab-values-h" title={t("values")} />
      <ul className="ab-vals" role="list">
        {values.map((v: ValueCard, i: number) => (
          <li key={"v" + i} className="ab-val">
            <span className={"ab-val-ic " + plateCls(i)} aria-hidden="true"><Icon name={VALUE_ICON[v.icon] || "heart"} size={26} /></span>
            <h3 className="disp ab-val-t">{v.title}</h3>
            {v.description ? <p className="ab-val-d">{v.description}</p> : null}
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function AboutWhy({ cards, wa }: { cards: WhyCard[]; wa: string }) {
  const t = useTranslations("f.ab")
  return (
    <Section labelledby="ab-why-h" className="ab-whys">
      <SectionHead id="ab-why-h" title={t("whyTitle")} sub={t("whySub")} />
      <ul className="ab-why" role="list">
        {cards.map((w: WhyCard) => (
          <li key={w.k} className={"ab-why-c ab-" + w.k}>
            <div className="ab-why-txt">
              <p className="disp ab-why-big">{t(`${w.k}.big`)}</p>
              <h3 className="disp ab-why-t">{t(`${w.k}.t`)}</h3>
              <p className="ab-why-d">{t(`${w.k}.d`)}</p>
              {w.k === "w2" ? <Pill kind="line" size="s" href={wa} icon="whatsapp" className="ab-why-wa">{t("waLink")}</Pill> : null}
            </div>
            {w.img ? <Image unoptimized className="ab-why-img" src={w.img} alt="" width={300} height={300} sizes="(max-width: 720px) 96px, 150px" /> : null}
          </li>
        ))}
      </ul>
    </Section>
  )
}

/** Why Korean skincare, on the pink panel with two of F's textures. */
export function AboutKBeauty({ html }: { html: string }) {
  const t = useTranslations("f.ab")
  return (
    <Section tone="bubble" panel labelledby="ab-kb-h" className="ab-kb">
      <div className="ab-kb-grid">
        <div className="ab-kb-txt">
          <h2 className="disp h2" id="ab-kb-h">{t("kbeauty")}</h2>
          <Rich html={html} className="ab-rich" />
        </div>
        <div className="ab-kb-art" aria-hidden="true">
          <Image unoptimized className="ab-kb-a" src="/f/site/gen-serum-drops.webp" alt="" width={620} height={620} sizes="(max-width: 720px) 225px, 300px" />
          <Image unoptimized className="ab-kb-b" src="/f/site/gen-cream-swirl.webp" alt="" width={620} height={620} sizes="(max-width: 720px) 180px, 240px" />
        </div>
      </div>
    </Section>
  )
}

export function AboutCta({ wa }: { wa: string }) {
  const t = useTranslations("f.ab")
  return (
    <Section tone="cherry" panel labelledby="ab-cta-h" className="ab-cta-p">
      <div className="ab-cta">
        <div className="ab-cta-txt">
          <h2 className="disp h2" id="ab-cta-h">{t("ctaTitle")}</h2>
          <p className="sub">{t("ctaSub")}</p>
        </div>
        <div className="ab-cta-acts">
          <Pill kind="cta" href="/routine" icon="heart">{t("quiz")}</Pill>
          <Pill kind="line" href="/shop" icon="bag">{t("shop")}</Pill>
          <Pill kind="line" href={wa} icon="whatsapp">{t("waLink")}</Pill>
        </div>
      </div>
    </Section>
  )
}
