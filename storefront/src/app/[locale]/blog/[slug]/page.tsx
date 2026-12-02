import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { medusaFetch } from "@/lib/medusa-fetch"
import { BlogPostContent } from "@/components/blog/BlogPostContent"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildBlogPostJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo/schemas"
import { Breadcrumb } from "@/components/shared/Breadcrumb"
import { getTranslations } from "next-intl/server"
import { localeUrl, metaDescription, pageMetadata } from "@/lib/seo/metadata"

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

export default async function BlogPostPage(
  { params }: { params: Promise<{ slug: string; locale: string }> }
) {
  const { slug, locale } = await params
  const [post, t, tc] = await Promise.all([
    getPost(slug, locale),
    getTranslations("blog"),
    getTranslations("common"),
  ])

  if (!post) notFound()

  const breadcrumbItems = [
    { name: tc("home"), url: localeUrl(locale) },
    { name: t("title"), url: localeUrl(locale, "/blog") },
    { name: post.title, url: localeUrl(locale, `/blog/${post.slug}`) },
  ]

  return (
    <div className="container-app py-8">
      <JsonLd data={[buildBlogPostJsonLd(post, locale), buildBreadcrumbJsonLd(breadcrumbItems)]} />
      <Breadcrumb items={[
        { label: tc("home"), href: "/" },
        { label: t("title"), href: "/blog" },
        { label: post.title },
      ]} />
      <BlogPostContent post={post} locale={locale} />
    </div>
  )
}
