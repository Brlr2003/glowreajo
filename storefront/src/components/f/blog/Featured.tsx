import Image from "next/image"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { Icon } from "@/components/f/ui/Icon"
import { fDate } from "@/lib/f/format"
import type { FPost } from "./data"

/** A product cutout standing beside the featured post. */
export interface FeatArt {
  h: string
  img: string
}

/** The newest post, large on cherry, with the cutouts of the products it talks about standing beside it. */
export function Featured({ post, art }: { post: FPost; art: FeatArt[] }) {
  const t = useTranslations("f.bl")
  const locale = useLocale()
  const href = `/blog/${post.slug}`
  const tags = post.tags.slice(0, 3)
  return (
    <article className={"bl-feat" + (art.length ? "" : " bl-feat-solo")} data-tone="cherry" aria-labelledby="bl-feat-t">
      <div className="bl-feat-main">
        <p className="bl-feat-k">
          <span className="bl-feat-new">{t("newest")}</span>
          {post.date ? <span><time dateTime={post.date}>{fDate(post.date, locale)}</time></span> : null}
          <span className="bl-feat-min"><Icon name="clock" size={16} />{t("minutes", { n: post.minutes })}</span>
        </p>
        <h2 className="bl-feat-t" id="bl-feat-t"><Link href={href}>{post.title}</Link></h2>
        {post.excerpt ? <p className="bl-feat-ex">{post.excerpt}</p> : null}
        {tags.length ? (
          <ul className="bl-feat-tags" role="list">
            {tags.map((tg: string) => <li key={tg}>{tg}</li>)}
          </ul>
        ) : null}
        <Link className="pill pill-cta bl-feat-go" href={href} tabIndex={-1} aria-hidden="true">
          {t("read")}
          <Icon name="arrow" size={20} />
        </Link>
      </div>
      {art.length ? (
        <div className="bl-feat-art" aria-hidden="true">
          {art.map((a: FeatArt) => (
            <Image unoptimized key={a.h} src={a.img} alt="" width={560} height={560} sizes="(max-width: 720px) 96px, (max-width: 980px) 120px, 200px" />
          ))}
        </div>
      ) : null}
    </article>
  )
}
