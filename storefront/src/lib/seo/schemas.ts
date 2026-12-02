import { SITE_URL, localeUrl, metaDescription } from "./metadata"
import { getCategoryName } from "@/lib/categories"
import { cleanBrand } from "@/lib/brand"
import { displayedVariant, localizedProduct } from "@/lib/product-display"
import type { SiteSettings } from "@/lib/site-settings"

const STORE_NAME = "Glowrea"
const STORE_NAME_AR = "غلوريا"
// The store was called GlowReaJo (غلو ريجو) until December 2026; naming it here helps search engines connect the two.
const ALTERNATE_NAMES = [STORE_NAME_AR, "GlowReaJo", "غلو ريجو"]
const LOGO = `${SITE_URL}/brand/f-portrait-512.png?v=2`
// Site-level entities (WebSite, the store) use the domain root: Google's site name feature
// only reads WebSite markup whose url is the root, even though the root redirects to /ar or /en.
const SITE_ROOT = `${SITE_URL}/`
const inLanguage = (locale: string) => (locale === "ar" ? "ar-JO" : "en")

export function buildProductJsonLd(product: any, locale: string) {
  const variant = displayedVariant(product)
  const price = variant?.calculated_price?.calculated_amount
    ?? variant?.prices?.find((p: any) => p.currency_code === "jod")?.amount
    ?? 0
  const images = [product.thumbnail, ...(product.images || []).map((img: { url: string }) => img.url)]
    .filter((url: string | undefined, i: number, all: (string | undefined)[]) => url && all.indexOf(url) === i)
    .slice(0, 6)
  const inStock = variant?.manage_inventory === false
    || (variant?.inventory_quantity !== 0 && variant?.inventory_quantity !== null)
  const url = localeUrl(locale, `/product/${product.handle}`)
  const { title, description } = localizedProduct(product, locale)
  // Glowrea is the retailer, not the maker: leave brand out rather than name the wrong one.
  const brand = cleanBrand(product.metadata?.brand)
  const category = product.categories?.[0]

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: title,
    description: metaDescription(description, 500) || title,
    image: images.length ? images : [`${SITE_URL}/placeholder-product.svg`],
    url,
    ...(variant?.sku ? { sku: variant.sku } : {}),
    ...(brand ? { brand: { "@type": "Brand", name: brand } } : {}),
    ...(category?.name ? { category: getCategoryName(category, locale) } : {}),
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "JOD",
      price: Number(price).toFixed(2),
      itemCondition: "https://schema.org/NewCondition",
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "OnlineStore", name: STORE_NAME },
    },
  }
}

export function buildBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

/** The store as an organization, with its real social profiles and contact details from Site Settings. */
export function buildStoreJsonLd(locale: string, settings?: SiteSettings | null) {
  const sameAs = [settings?.instagram_url, settings?.tiktok_url, settings?.facebook_url].filter(Boolean)
  const phone = settings?.phone || (settings?.whatsapp ? `+${settings.whatsapp.replace(/\D/g, "")}` : undefined)
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: STORE_NAME,
    alternateName: ALTERNATE_NAMES,
    url: SITE_ROOT,
    logo: LOGO,
    image: `${SITE_URL}/og-image.png?v=2`,
    description: locale === "ar"
      ? "متجر أونلاين لمنتجات العناية بالبشرة الكورية الأصلية في الأردن، مع التوصيل لكل المحافظات والدفع عند الاستلام."
      : "Online store for authentic Korean skincare in Jordan, with delivery across the country and cash on delivery.",
    areaServed: { "@type": "Country", name: "Jordan" },
    ...(sameAs.length ? { sameAs } : {}),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      areaServed: "JO",
      availableLanguage: ["Arabic", "English"],
      ...(phone ? { telephone: phone } : {}),
      ...(settings?.email ? { email: settings.email } : {}),
    },
  }
}

export function buildWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: STORE_NAME,
    alternateName: ALTERNATE_NAMES,
    url: SITE_ROOT,
    inLanguage: ["ar-JO", "en"],
  }
}

export function buildCollectionJsonLd(name: string, description: string, path: string, productCount: number, locale: string) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: localeUrl(locale, path),
    inLanguage: inLanguage(locale),
    numberOfItems: productCount,
    isPartOf: { "@type": "WebSite", name: STORE_NAME, url: SITE_ROOT },
  }
}

export function buildFaqJsonLd(faq: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  }
}

export function buildBlogPostJsonLd(post: any, locale: string) {
  const url = localeUrl(locale, `/blog/${post.slug}`)
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: metaDescription(post.seo_description || post.excerpt, 300),
    image: post.cover_image || `${SITE_URL}/og-image.png?v=2`,
    url,
    mainEntityOfPage: url,
    inLanguage: inLanguage(locale),
    datePublished: post.published_at,
    dateModified: post.updated_at || post.published_at,
    author: { "@type": "Organization", name: post.author || STORE_NAME, url: localeUrl(locale) },
    publisher: { "@type": "Organization", name: STORE_NAME, url: SITE_ROOT, logo: LOGO },
  }
}
