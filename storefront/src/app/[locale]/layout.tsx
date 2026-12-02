import type { Metadata } from "next"
import { Lemonada, Noto_Sans_Arabic, Figtree, Gilda_Display, El_Messiri } from "next/font/google"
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

// Direction F's type: Lemonada for display headings, Noto Sans Arabic and Figtree for text, and the logo's name in
// Gilda Display (English) and El Messiri (Arabic). styles/f/00-tokens.css reads these variables.
const lemonada = Lemonada({ subsets: ["arabic", "latin"], weight: ["500", "600", "700"], variable: "--font-lemonada", display: "swap" })
const notoArabic = Noto_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700", "800"], variable: "--font-noto-arabic", display: "swap" })
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-figtree", display: "swap" })
const gilda = Gilda_Display({ subsets: ["latin"], weight: "400", variable: "--font-gilda", display: "swap" })
const messiri = El_Messiri({ subsets: ["arabic", "latin"], weight: ["600"], variable: "--font-messiri", display: "swap" })
const FONT_VARS = [lemonada, notoArabic, figtree, gilda, messiri].map((f) => f.variable).join(" ")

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
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Glowrea" }],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: ["/og-image.png"],
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon.svg", type: "image/svg+xml" },
      ],
      apple: "/apple-touch-icon.png",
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
