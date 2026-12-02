import { getTranslations } from "next-intl/server"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildBreadcrumbJsonLd } from "@/lib/seo/schemas"
import { localeUrl } from "@/lib/seo/metadata"
import { getFCatalog } from "@/lib/f/data"
import type { FProduct } from "@/lib/f/types"
import { PageHead } from "@/components/f/ui/Page"
import { BlogList } from "@/components/f/blog/BlogList"
import { loadBlog, textsOf, type PostRec } from "@/components/f/blog/data"
import type { FeatArt } from "@/components/f/blog/Featured"
import { mentioned } from "@/components/f/blog/mentions"

// F's blog list, rendered on the server with every published post (lib/blog.ts reads all pages of the store API),
// so crawlers see every post link; the browser gets card fields only. Metadata comes from ./layout.tsx.
export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const [recs, catalog, t, tn] = await Promise.all([
    loadBlog(locale),
    getFCatalog(locale),
    getTranslations({ locale, namespace: "f.bl" }),
    getTranslations({ locale, namespace: "f.nav" }),
  ])
  const posts = recs.map((r: PostRec) => r.card)
  // The newest post stands beside the cutouts of the products it talks about.
  const art: FeatArt[] = recs.length
    ? mentioned(textsOf(recs[0]), catalog.products)
        .filter((p: FProduct) => !!p.img)
        .slice(0, 3)
        .map((p: FProduct) => ({ h: p.h, img: p.img as string }))
    : []

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: tn("home"), url: localeUrl(locale) },
    { name: t("title"), url: localeUrl(locale, "/blog") },
  ])

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <PageHead tone="lilac" title={t("title")} sub={t("sub")} crumbs={[{ label: tn("home"), href: "/" }, { label: t("title") }]} />
      <BlogList posts={posts} art={art} />
    </>
  )
}
