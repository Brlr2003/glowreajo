import { useLocale, useTranslations } from "next-intl"

const FACTS = [1, 2, 3, 4, 5]

/** The ink band tucked under the hero: five facts, repeated so the loop never shows a gap, in reading direction. */
export function Marquee() {
  const locale = useLocale()
  const t = useTranslations("f.hm")
  const items = FACTS.map((n: number) => t(`mq${n}`))
  const loop = [...items, ...items, ...items, ...items]
  return (
    <section className="hm-mq" data-tone="ink" aria-label={t("factsAria")}>
      <p className="sr">{items.join(". ") + "."}</p>
      <div className={"hm-mq-track" + (locale === "ar" ? " hm-mq-rtl" : "")} aria-hidden="true">
        {loop.map((text: string, i: number) => (
          <span className="hm-mq-item" key={i}>
            {text}
            <svg className="hm-mq-dot" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <circle cx="12" cy="7" r="5" />
              <circle cx="6.5" cy="15" r="5" />
              <circle cx="17.5" cy="15" r="5" />
            </svg>
          </span>
        ))}
      </div>
    </section>
  )
}
