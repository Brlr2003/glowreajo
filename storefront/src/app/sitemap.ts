import type { MetadataRoute } from "next"
import { medusaFetch } from "@/lib/medusa-fetch"
import { getAllBlogPosts } from "@/lib/blog"
import { LOCALES, localeAlternates } from "@/lib/seo/metadata"

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    return await medusaFetch<T>(path, { revalidate: 3600 })
  } catch {
    return null
  }
}

// Next writes these URLs into the XML as they are, and handles like "masks-&-treatments" contain "&".
// One raw "&" makes the whole sitemap invalid XML, so escape them here.
function xmlEscape(url: string): string {
  return url.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;")
}

// Same alternates as the pages' hreflang tags; x-default is the unprefixed URL next-intl redirects by language.
// Static pages get no lastModified: a date that changes on every request tells crawlers nothing.
function localeEntries(path: string, opts: Partial<MetadataRoute.Sitemap[0]> = {}): MetadataRoute.Sitemap {
  return LOCALES.map((locale: string) => {
    const alternates = localeAlternates(locale, path) as { canonical: string; languages: Record<string, string> }
    const languages = Object.fromEntries(
      Object.entries(alternates.languages).map(([lang, url]: [string, string]) => [lang, xmlEscape(url)])
    )
    return { url: xmlEscape(alternates.canonical), alternates: { languages }, ...opts }
  })
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    ...localeEntries("", { changeFrequency: "daily", priority: 1 }),
    ...localeEntries("/shop", { changeFrequency: "daily", priority: 0.9 }),
    ...localeEntries("/blog", { changeFrequency: "weekly", priority: 0.7 }),
    ...localeEntries("/routine", { changeFrequency: "monthly", priority: 0.7 }),
    ...localeEntries("/faq", { changeFrequency: "weekly", priority: 0.6 }),
    ...localeEntries("/about", { changeFrequency: "monthly", priority: 0.5 }),
    ...localeEntries("/contact", { changeFrequency: "monthly", priority: 0.5 }),
  ]

  try {
    let offset = 0
    const limit = 100
    while (true) {
      const data = await fetchJson<{ products: any[]; count: number }>(
        `/store/products?limit=${limit}&offset=${offset}`
      )
      if (!data) break
      for (const p of data.products) {
        entries.push(...localeEntries(`/product/${p.handle}`, {
          lastModified: new Date(p.updated_at),
          changeFrequency: "weekly",
          priority: 0.8,
        }))
      }
      offset += limit
      if (offset >= data.count) break
    }
  } catch {}

  try {
    const data = await fetchJson<{ product_categories: any[] }>("/store/product-categories")
    if (data) {
      for (const cat of data.product_categories) {
        entries.push(...localeEntries(`/shop/${cat.handle}`, { changeFrequency: "weekly", priority: 0.8 }))
      }
    }
  } catch {}

  for (const post of await getAllBlogPosts("en", 3600)) {
    entries.push(...localeEntries(`/blog/${post.slug}`, {
      lastModified: new Date(post.updated_at || post.published_at),
      changeFrequency: "monthly",
      priority: 0.6,
    }))
  }

  return entries
}
