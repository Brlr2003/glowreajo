import type { Metadata } from "next"
import { Montserrat, Playfair_Display, Noto_Sans_Arabic } from "next/font/google"
import { NextIntlClientProvider } from "next-intl"
import { getMessages, getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import { routing } from "@/i18n/routing"
import { localeDirections } from "@/i18n/config"
import "@/styles/globals.css"
import { Providers } from "./providers"
import { SITE_URL, ogLocale } from "@/lib/seo/metadata"
import { getSiteSettings, toPublicSiteSettings } from "@/lib/site-settings"

// The Glowrea brand kit's typefaces.
const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
})

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
})

const notoArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-arabic",
  display: "swap",
})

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
  const [messages, settings] = await Promise.all([getMessages(), getSiteSettings(locale)])
  const dir = localeDirections[locale as keyof typeof localeDirections] || "ltr"

  return (
    <html lang={locale} dir={dir} className={`${montserrat.variable} ${playfair.variable} ${notoArabic.variable}`}>
      <body className="min-h-screen bg-background antialiased">
        <NextIntlClientProvider messages={messages}>
          <Providers settings={toPublicSiteSettings(settings)}>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
