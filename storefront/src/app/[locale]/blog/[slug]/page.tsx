import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { medusaFetch } from "@/lib/medusa-fetch"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildBlogPostJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo/schemas"
import { localeUrl, metaDescription, pageMetadata } from "@/lib/seo/metadata"
import { getSiteSettings } from "@/lib/site-settings"
import { getFCatalog } from "@/lib/f/data"
import { fDate } from "@/lib/f/format"
import { Icon } from "@/components/f/ui/Icon"
import { Chip, Pill } from "@/components/f/ui/Pill"
import { PageHead, SectionHead } from "@/components/f/ui/Page"
import { Rich } from "@/components/f/ui/Rich"
import { BlogCard } from "@/components/f/blog/BlogCard"
import { BlogTrail } from "@/components/f/blog/BlogTrail"
import { loadBlog, relatedOf, textsOf, toRec, type FPost, type PostRec } from "@/components/f/blog/data"
import { mentioned } from "@/components/f/blog/mentions"
import { PostAside } from "@/components/f/blog/PostAside"
import { TOPIC, isArabic, isoHtml, stripTags } from "@/components/f/blog/topics"

async function getPost(slug: string, locale: string) {
  try {
    const data = await medusaFetch<{ blog_post: any }>(`/store/blog/${slug}?locale=${locale}`, { revalidate: 60 })
    return data.blog_post || null
  } catch {
    return null
  }
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string; locale: string }> }
): Promise<Metadata> {
  const { slug, locale } = await params
  const [post, t] = await Promise.all([
    getPost(slug, locale),
    getTranslations({ locale, namespace: "metadata" }),
  ])
  if (!post) return { title: "Post Not Found" }

  const title = post.seo_title || post.title
  return pageMetadata({
    locale,
    path: `/blog/${post.slug}`,
    title,
    description: metaDescription(post.seo_description || post.excerpt) || title,
    siteName: t("siteName"),
    type: "article",
    // Some SEO titles already end in the store name (Glowrea, or GlowReaJo before the rename); don't add it twice.
    absoluteTitle: /glowrea|غلوريا|غلو ريجو/i.test(title),
    image: post.cover_image ? { url: post.cover_image, width: 1200, height: 630, alt: title } : undefined,
  })
}

// F's article page: a page head tinted by the post's topic (topic, date, reading time), the article at a reading
// measure with its tags, the store products it mentions and a WhatsApp prompt beside it, then related posts.
// The article renders on the server. No cover photo, on purpose.
export default async function BlogPostPage(
  { params }: { params: Promise<{ slug: string; locale: string }> }
) {
  const { slug, locale } = await params
  const [post, recs, catalog, settings, t, tn] = await Promise.all([
    getPost(slug, locale),
    loadBlog(locale),
    getFCatalog(locale),
    getSiteSettings(locale),
    getTranslations({ locale, namespace: "f.bl" }),
    getTranslations({ locale, namespace: "f.nav" }),
  ])

  if (!post) notFound()

  // Topic, tags and the English version come from the list; a post missing from it still gets its own.
  const listed = recs.find((r: PostRec) => r.card.slug === post.slug)
  const rec: PostRec = listed ? { ...listed, raw: post } : toRec(post, null, locale)
  const card: FPost = { ...rec.card, title: post.title, excerpt: post.excerpt || "" }
  const tp = TOPIC[card.main]
  const products = mentioned(textsOf(rec), catalog.products)
  const related = relatedOf(rec, recs)
  const html = String(post.content || "")
  const cl = locale === "ar" && html && !isArabic(stripTags(html)) ? "en" : locale
  const wa = `https://wa.me/${settings?.whatsapp || "962782045415"}?text=${encodeURIComponent(t("waMsg", { title: post.title }))}`

  const breadcrumbItems = [
    { name: tn("home"), url: localeUrl(locale) },
    { name: t("title"), url: localeUrl(locale, "/blog") },
    { name: post.title, url: localeUrl(locale, `/blog/${post.slug}`) },
  ]

  return (
    <>
      <JsonLd data={[buildBlogPostJsonLd(post, locale), buildBreadcrumbJsonLd(breadcrumbItems)]} />
      <PageHead
        tone={tp.tone}
        title={post.title}
        sub={card.excerpt || undefined}
        crumbs={[{ label: tn("home"), href: "/" }, { label: t("title"), href: "/blog" }, { label: post.title }]}
        className="bl-phd"
      >
        <p className="bl-meta-row">
          <span><Icon name={tp.icon} size={18} /><span className="sr">{t("topicSr")}: </span>{t(`topic.${card.main}`)}</span>
          {card.date ? <span><Icon name="calendar" size={18} /><time dateTime={card.date}>{fDate(card.date, locale)}</time></span> : null}
          <span><Icon name="clock" size={18} />{t("minutes", { n: card.minutes })}</span>
        </p>
      </PageHead>
      <div className={`wrap bl-post bl-${locale}`}>
        <article className="bl-article" lang={cl} dir={cl === "ar" ? "rtl" : "ltr"} aria-labelledby="page-title">
          {html ? <Rich html={isoHtml(html, cl)} className="bl-prose" /> : null}
          {card.tags.length ? (
            <div className="bl-ptags" role="group" aria-label={t("tags")} lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
              {card.tags.map((tg: string) => <Chip key={tg} href={`/blog?q=${encodeURIComponent(tg)}`}>{tg}</Chip>)}
            </div>
          ) : null}
        </article>
        <PostAside products={products} waHref={wa} />
      </div>
      <section className={`wrap sec bl-related bl-${locale}`} aria-labelledby="bl-rel-t">
        <SectionHead id="bl-rel-t" title={t("relatedTitle")} action={<Pill kind="line" size="s" icon="back" href="/blog">{t("back")}</Pill>} />
        {related.length ? (
          <ul className="bl-grid" role="list">
            {related.map((p: FPost) => <BlogCard key={p.slug} post={p} />)}
          </ul>
        ) : null}
      </section>
      <BlogTrail />
    </>
  )
}
