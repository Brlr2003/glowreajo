import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { Icon } from "@/components/f/ui/Icon"
import { fDate } from "@/lib/f/format"
import type { FPost } from "./data"
import { TOPIC } from "./topics"

interface BlogCardProps {
  post: FPost
  level?: 2 | 3
  /** Kept in the HTML (crawlers follow every post) but not shown: another page of the list, or filtered out. */
  hidden?: boolean
}

/**
 * F's guide card grown up: a band tinted by the post's topic (topic and reading time), then the title in Lemonada,
 * the excerpt, two tags and the date. The title link covers the whole card. No cover photo, on purpose.
 */
export function BlogCard({ post, level = 3, hidden }: BlogCardProps) {
  const t = useTranslations("f.bl")
  const locale = useLocale()
  const tp = TOPIC[post.main]
  const Hn = `h${level}` as "h2" | "h3"
  const tags = post.tags.slice(0, 2)
  return (
    <li className={"bl-card bl-t-" + post.main} hidden={hidden}>
      <div className="bl-band">
        <span className="bl-topic"><Icon name={tp.icon} size={18} />{t(`topic.${post.main}`)}</span>
        <span className="bl-mins"><Icon name="clock" size={16} />{t("minutes", { n: post.minutes })}</span>
      </div>
      <div className="bl-body">
        <Hn className="bl-ct"><Link href={`/blog/${post.slug}`}>{post.title}</Link></Hn>
        {post.excerpt ? <p className="bl-ex">{post.excerpt}</p> : null}
        {tags.length ? (
          <ul className="bl-tags" role="list">
            {tags.map((tg: string) => <li key={tg} className="bl-tag">{tg}</li>)}
          </ul>
        ) : null}
        {post.date ? <p className="bl-meta"><time dateTime={post.date}>{fDate(post.date, locale)}</time></p> : null}
      </div>
    </li>
  )
}
