import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { Pill } from "@/components/f/ui/Pill"
import type { Guide } from "./guides-data"

/** Read before you buy: three short guides from the blog (on the home page and the quiz page). */
export function Guides({ guides }: { guides: Guide[] }) {
  const locale = useLocale()
  const t = useTranslations("f.hm")
  if (!guides.length) return null
  return (
    <section className={`wrap sec hm-guides-sec hm-${locale}`} data-tone="milk" aria-labelledby="hm-guides-t">
      <div className="sec-head">
        <div>
          <h2 id="hm-guides-t" className="disp h2">{t("guidesTitle")}</h2>
          <p className="sub">{t("guidesSub")}</p>
        </div>
        <Pill kind="ink" size="s" href="/blog">{t("allGuides")}</Pill>
      </div>
      <ul className="hm-guides" role="list">
        {guides.map((g: Guide) => {
          const href = `/blog/${g.slug}`
          return (
            <li key={g.slug} className="hm-gd">
              <span className={`hm-gd-band ${g.band}`} aria-hidden="true" />
              <div className="hm-gd-body">
                <h3 className="disp hm-gd-t"><Link href={href}>{g.title}</Link></h3>
                <p className="hm-gd-d">{t(`guide${g.n}d`)}</p>
                <Link className="lnk hm-gd-more" href={href}>{t("read")}<span className="sr">: {g.title}</span></Link>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
