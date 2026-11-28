import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

export const SITE_URL = "https://glowreajo.com"
export const LOCALES = ["ar", "en"] as const

const DEFAULT_IMAGE = { url: "/og-image.png", width: 1200, height: 630 }

/** Absolute URL of a page in one locale: localeUrl("ar", "/shop") is https://glowreajo.com/ar/shop */
export function localeUrl(locale: string, path = ""): string {
  return `${SITE_URL}/${locale}${path}`
}

/**
 * A canonical that points at the page itself plus hreflang for both languages.
 * x-default is the unprefixed URL, which next-intl redirects by browser language.
 * It matches the Link header the middleware already sends.
 */
export function localeAlternates(locale: string, path = ""): Metadata["alternates"] {
  return {
    canonical: localeUrl(locale, path),
    languages: {
      ar: localeUrl("ar", path),
      en: localeUrl("en", path),
      "x-default": `${SITE_URL}${path || "/"}`,
    },
  }
}

export function ogLocale(locale: string): string {
  return locale === "ar" ? "ar_JO" : "en_US"
}

const BULLET = /^\s*(?:[-•*▪●✔✓]|\d+[.)])\s+/
const ENDS_SENTENCE = /[.!?؟:;؛،,…]$/

/**
 * Plain text from a product or post description: no HTML or bullets, and each line or paragraph
 * ends as a sentence, so "Serum\n\nA gentle..." reads "Serum. A gentle..." instead of "Serum A gentle".
 * Dashes become commas (Arabic ones in Arabic text), or a hyphen in number ranges like 1-5.
 */
export function plainText(text: string | null | undefined): string {
  const lines = (text || "")
    .replace(/<br\s*\/?>|<\/(?:p|li|h[1-6]|div|ul|ol)>/gi, "\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((line: string) => line.replace(BULLET, "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
  // Arabic text gets the Arabic comma when a dash is replaced
  const comma = /[\u0600-\u06FF]/.test(lines.join(" ")) ? "، " : ", "
  return lines
    .map((line: string, i: number) => (i < lines.length - 1 && !ENDS_SENTENCE.test(line) ? `${line}.` : line))
    .join(" ")
    .replace(/(\d)\s*[–—]\s*(\d)/g, "$1-$2")
    .replace(/\s*[—–]\s*/g, comma)
}

/** Plain text for a meta description, cut at a word boundary. */
export function metaDescription(text: string | null | undefined, max = 155): string {
  const plain = plainText(text)
  if (plain.length <= max) return plain
  const cut = plain.slice(0, max)
  const lastSpace = cut.lastIndexOf(" ")
  const trimmed = cut.slice(0, lastSpace > max * 0.6 ? lastSpace : max)
  return `${trimmed.replace(/[\s,.;:،؛]+$/, "")}…`
}

interface PageMetadataArgs {
  locale: string
  /** Path after the locale, starting with "/" ("" for the home page). */
  path: string
  title: string
  description: string
  siteName: string
  image?: { url: string; width?: number; height?: number; alt?: string }
  type?: "website" | "article"
  /** Skip the "| GlowReaJo" title template (the home title already has the name). */
  absoluteTitle?: boolean
}

/** Title, description, canonical, hreflang, Open Graph and Twitter tags for one page. */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  siteName,
  image,
  type = "website",
  absoluteTitle = false,
}: PageMetadataArgs): Metadata {
  const images = [image ? { ...image, alt: image.alt || title } : { ...DEFAULT_IMAGE, alt: siteName }]
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: localeAlternates(locale, path),
    openGraph: {
      title,
      description,
      type,
      url: localeUrl(locale, path),
      siteName,
      locale: ogLocale(locale),
      alternateLocale: [ogLocale(locale === "ar" ? "en" : "ar")],
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images.map((img) => img.url),
    },
  }
}

/** generateMetadata for a static section page whose title and description live in the "metadata" messages. */
export function sectionMetadata(path: string, titleKey: string, descriptionKey: string) {
  return async function generateMetadata({
    params,
  }: {
    params: Promise<{ locale: string }>
  }): Promise<Metadata> {
    const { locale } = await params
    const t = await getTranslations({ locale, namespace: "metadata" })
    const siteName = t("siteName")
    const metadata = pageMetadata({
      locale,
      path,
      title: t(titleKey),
      description: t(descriptionKey),
      siteName,
    })
    // A plain string title here would drop the "| GlowReaJo" template for every page below this
    // section (categories, blog posts), so pass the template on.
    return { ...metadata, title: { default: t(titleKey), template: `%s | ${siteName}` } }
  }
}
