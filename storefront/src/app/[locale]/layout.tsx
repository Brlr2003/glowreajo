import type { Metadata } from "next"
import { Lemonada, Noto_Sans_Arabic, Figtree } from "next/font/google"
import { NextIntlClientProvider } from "next-intl"
import { getMessages, getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import { routing } from "@/i18n/routing"
import { localeDirections } from "@/i18n/config"
import "@/styles/globals.css"
import { Providers } from "./providers"
import { SITE_URL, ogLocale } from "@/lib/seo/metadata"
import { getSiteSettings, toPublicSiteSettings } from "@/lib/site-settings"
import { getFCatalog } from "@/lib/f/data"
import { toLite } from "@/lib/f/lite"

// Direction F's type: Lemonada for display headings and the logo's name, Noto Sans Arabic and Figtree for text.
// styles/f/00-tokens.css reads these variables.
const lemonada = Lemonada({ subsets: ["arabic", "latin"], weight: ["500", "600", "700"], variable: "--font-lemonada", display: "swap" })
const notoArabic = Noto_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700", "800"], variable: "--font-noto-arabic", display: "swap" })
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-figtree", display: "swap" })
const FONT_VARS = [lemonada, notoArabic, figtree].map((f) => f.variable).join(" ")

// Each page sets its own canonical and hreflang (lib/seo/metadata.ts), so nothing here
// may declare a canonical: a page without one would inherit the home page's.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "metadata" })

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("title"),
      template: `%s | ${t("siteName")}`,
    },
    description: t("description"),
    keywords: t("keywords"),
    authors: [{ name: "Glowrea" }],
    creator: "Glowrea",
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
      locale: ogLocale(locale),
      siteName: t("siteName"),
      images: [{ url: "/og-image.png?v=2", width: 1200, height: 630, alt: "Glowrea" }],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: ["/og-image.png?v=2"],
    },
    // Raster icons drawn for each size (the emblem's ring dropped and its lines thickened so the face reads in a tab).
    // ?v= makes browsers, which keep favicons for a long time, fetch a new set; raise it when the icons change.
    icons: {
      icon: [
        { url: "/favicon.ico?v=4", sizes: "16x16 32x32 48x48" },
        { url: "/icon-192.png?v=4", sizes: "192x192", type: "image/png" },
      ],
      apple: "/apple-touch-icon.png?v=4",
    },
    robots: {
      index: true, follow: true,
      googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  if (!routing.locales.includes(locale as any)) {
    notFound()
  }

  // Site Settings are read here once so the footer, contact page, WhatsApp links and announcement
  // render with the real values on the server (see context/SiteSettingsContext.tsx).
  const [messages, settings, catalog] = await Promise.all([getMessages(), getSiteSettings(locale), getFCatalog(locale)])
  const fCatalog = { products: catalog.products.map(toLite), categories: catalog.categories }
  const dir = localeDirections[locale as keyof typeof localeDirections] || "ltr"

  return (
    <html lang={locale} dir={dir} className={FONT_VARS}>
      <body className="min-h-screen bg-background antialiased">
        <NextIntlClientProvider messages={messages}>
          <Providers settings={toPublicSiteSettings(settings)} catalog={fCatalog}>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
