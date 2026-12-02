"use client"

import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { useFCatalog } from "@/context/FCatalogContext"
import { useSiteSettings } from "@/context/SiteSettingsContext"
import { Icon } from "@/components/f/ui/Icon"
import { Logo } from "@/components/f/ui/Logo"
import { Copy } from "@/components/f/ui/Copy"
import { L } from "@/lib/f/format"
import type { FCategory } from "@/lib/f/types"

// Shown only when Site Settings could not be read during the server render.
const DEFAULTS = {
  phone: "+962 7 8204 5415",
  whatsapp: "962782045415",
  email: "info@glowreajo.com",
  instagram_url: "https://www.instagram.com/glowreajo/",
  instagram_handle: "@glowreajo",
}

const SITE_LINKS: { href: string; label: string }[] = [
  { href: "/routine", label: "quiz" },
  { href: "/blog", label: "blog" },
  { href: "/about", label: "about" },
  { href: "/faq", label: "faq" },
  { href: "/contact", label: "contact" },
]

/**
 * F's footer on the ink ground: the logo, a line about the store, every category, the site pages, how to reach us
 * (WhatsApp, the phone with a copy button, email, Instagram, all from Site Settings), and the copyright.
 */
export function Footer() {
  const t = useTranslations("f")
  const locale = useLocale()
  const { categories } = useFCatalog()
  const site = useSiteSettings()
  const phone = site?.phone || DEFAULTS.phone
  const wa = `https://wa.me/${site?.whatsapp || DEFAULTS.whatsapp}`
  const email = site?.email || DEFAULTS.email
  const ig = site?.instagram_url || DEFAULTS.instagram_url
  const igName = site?.instagram_handle || DEFAULTS.instagram_handle
  return (
    <footer className="ft" data-tone="ink">
      <div className="wrap">
        <Link className="ft-top" href="/" aria-label={t("nav.brandAria")}><Logo size="ft" onDark /></Link>
        <div className="ft-grid">
          <div>
            <p className="ft-about">{t("ft.about")}</p>
            <ul className="ft-facts" role="list">
              <li><Icon name="cash" size={20} />{t("ft.cod")}</li>
              <li><Icon name="truck" size={20} />{t("ft.delivery")}</li>
              <li><Icon name="shield" size={20} />{t("ft.authentic")}</li>
            </ul>
          </div>
          <nav aria-labelledby="ft-shop">
            <h2 className="ft-h" id="ft-shop">{t("ft.shop")}</h2>
            <ul className="ft-links" role="list">
              <li><Link href="/shop">{t("nav.allProducts")}</Link></li>
              {categories.map((c: FCategory) => (
                <li key={c.h}><Link href={`/shop/${c.h}`}>{L(c.name, locale)}</Link></li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="ft-site">
            <h2 className="ft-h" id="ft-site">{t("ft.site")}</h2>
            <ul className="ft-links" role="list">
              {SITE_LINKS.map((s: { href: string; label: string }) => (
                <li key={s.href}><Link href={s.href}>{t(`nav.${s.label}`)}</Link></li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="ft-h" id="ft-talk">{t("ft.talk")}</h2>
            <ul className="ft-links" role="list" aria-labelledby="ft-talk">
              <li><a href={wa} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" size={20} />{t("ft.whatsapp")}</a></li>
              <li className="ft-phone">
                <Icon name="phone" size={20} />
                <span className="sr">{t("ft.phone")}</span>
                <Copy text={phone} className="copy-plain" kind="line" label={t("ft.copyPhone")} />
              </li>
              <li><a href={`mailto:${email}`}><Icon name="mail" size={20} /><span className="sr">{t("ft.email")} </span><span dir="ltr">{email}</span></a></li>
              <li><a href={ig} target="_blank" rel="noopener noreferrer"><Icon name="instagram" size={20} /><span dir="ltr">{igName}</span></a></li>
            </ul>
          </div>
        </div>
        <div className="ft-bottom">
          <p className="ft-copy">{t("ft.copyright", { year: new Date().getFullYear() })}</p>
        </div>
      </div>
    </footer>
  )
}
