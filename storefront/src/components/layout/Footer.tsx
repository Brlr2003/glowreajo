"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Link } from "@/i18n/routing"
import { useTranslations } from "next-intl"
import { useLocale } from "next-intl"
import { Instagram, MessageCircle, Mail, Phone } from "lucide-react"
import { useSiteSettings } from "@/context/SiteSettingsContext"

interface FooterCategory {
  id: string
  name: string
  handle: string
  metadata?: Record<string, any>
}

interface Settings {
  phone: string | null
  email: string | null
  whatsapp: string | null
  instagram_handle: string | null
  instagram_url: string | null
}

const BACKEND_URL = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
const API_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

const DEFAULTS: Settings = {
  phone: "+962 7 8204 5415",
  email: "info@glowreajo.com",
  whatsapp: "962782045415",
  instagram_handle: "@glowreajo",
  instagram_url: "https://instagram.com/glowreajo",
}

export function Footer() {
  const t = useTranslations("footer")
  const tc = useTranslations("common")
  const locale = useLocale()
  const [categories, setCategories] = useState<FooterCategory[]>([])
  // Fallbacks only show if the API was down during the server render.
  const site = useSiteSettings()
  const settings: Settings = {
    phone: site?.phone || DEFAULTS.phone,
    email: site?.email || DEFAULTS.email,
    whatsapp: site?.whatsapp || DEFAULTS.whatsapp,
    instagram_handle: site?.instagram_handle || DEFAULTS.instagram_handle,
    instagram_url: site?.instagram_url || DEFAULTS.instagram_url,
  }

  useEffect(() => {
    fetch(`${BACKEND_URL}/store/product-categories?limit=5&fields=+metadata`, {
      headers: { "x-publishable-api-key": API_KEY },
    })
      .then((res) => res.json())
      .then((data) => setCategories(data.product_categories || []))
      .catch(() => {})
  }, [])

  const phoneDigits = settings.phone?.replace(/\s+/g, "") || ""

  return (
    <footer className="mt-20 rounded-t-3xl bg-primary text-white">
      <div className="container-app py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="mb-5 inline-block" aria-label="Glowrea">
              <Image
                src="/brand/glowrea-logo-white.svg"
                alt="Glowrea"
                width={1568}
                height={1277}
                unoptimized
                className="h-auto w-[220px]"
              />
            </Link>
            <p className="text-sm text-white/75 leading-relaxed">
              {t("tagline")}
            </p>
          </div>

          <div>
            <h3 className="font-heading font-semibold mb-4">{tc("shop")}</h3>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <Link href="/shop" className="hover:text-accent transition-colors">
                  {tc("shop")}
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/shop/${cat.handle}`}
                    className="hover:text-accent transition-colors"
                  >
                    {locale === "ar" && cat.metadata?.name_ar ? cat.metadata.name_ar : cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-heading font-semibold mb-4">{t("quickLinks")}</h3>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <Link href="/about" className="hover:text-accent transition-colors">{tc("about")}</Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-accent transition-colors">{tc("blog")}</Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-accent transition-colors">{tc("faq")}</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-accent transition-colors">{tc("contact")}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading font-semibold mb-4">{tc("contact")}</h3>
            <ul className="space-y-3 text-sm text-white/75">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <a href={`tel:${phoneDigits}`} dir="ltr" className="hover:text-white transition-colors">{settings.phone}</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <a href={`mailto:${settings.email}`} dir="ltr" className="hover:text-white transition-colors">{settings.email}</a>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4" />
                <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">{t("whatsapp")}</a>
              </li>
              <li className="flex items-center gap-2">
                <Instagram className="h-4 w-4" />
                <a href={settings.instagram_url || "#"} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">{settings.instagram_handle}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/15 pt-8 text-center text-sm text-white/70">
          {t("copyright")}
        </div>
      </div>
    </footer>
  )
}
