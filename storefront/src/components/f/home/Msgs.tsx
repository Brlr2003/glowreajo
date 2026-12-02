import { useLocale, useTranslations } from "next-intl"
import { Pill } from "@/components/f/ui/Pill"
import { INSTAGRAM_HIGHLIGHT_URL } from "@/lib/instagram-testimonials"
import type { Testimonial } from "@/lib/testimonials"

const QUOTE_D = "M8 34c0-9 4-16 13-20l2 4c-5 3-7 6-7 10h6v12H8zM28 34c0-9 4-16 13-20l2 4c-5 3-7 6-7 10h6v12H28z"

/**
 * From your messages: the store's real customer quotes (replies to its Instagram stories, managed in the admin's
 * testimonials), on F's cherry cards. Each card links to the story highlight it came from. Nothing when there are none.
 */
export function Msgs({ quotes, instagram }: { quotes: Testimonial[]; instagram: string }) {
  const locale = useLocale()
  const t = useTranslations("f.hm")
  const list = quotes.filter((q: Testimonial) => !!q.text?.trim())
  if (!list.length) return null
  return (
    <section className={`panel cherryp hm-msgs-band hm-${locale}`} data-tone="cherry" aria-labelledby="hm-msgs-t">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <h2 id="hm-msgs-t" className="disp h2">{t("msgsTitle")}</h2>
            <p className="sub">{t("msgsSub")}</p>
          </div>
          <Pill kind="line" size="s" href={instagram}>{t("follow")}</Pill>
        </div>
        <ul className="hm-msgs" role="list">
          {list.map((q: Testimonial) => (
            <li key={q.id} className="hm-qt">
              <svg className="hm-qt-mark" viewBox="0 0 48 48" width="42" height="42" aria-hidden="true"><path d={QUOTE_D} /></svg>
              <blockquote dir="auto">{q.text}</blockquote>
              <p className="hm-who">
                <a href={q.instagram_url || INSTAGRAM_HIGHLIGHT_URL} target="_blank" rel="noopener noreferrer">
                  {t("who")}
                  <span className="sr"> {t("whoOpen")}</span>
                </a>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
