"use client"

import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { useFCatalog } from "@/context/FCatalogContext"
import { Icon } from "@/components/f/ui/Icon"
import { L, plateCls } from "@/lib/f/format"
import { catIcon } from "@/lib/f/icons"
import type { FCategory } from "@/lib/f/types"
import { LangLink } from "./LangLink"

const PAGES: { href: string; label: string }[] = [
  { href: "/routine", label: "quiz" },
  { href: "/blog", label: "blog" },
  { href: "/about", label: "about" },
  { href: "/contact", label: "contact" },
  { href: "/faq", label: "faq" },
]

/** F's menu panel inside the navbar on tablets and phones: the shop with every category, the pages, the language. */
export function MobileMenu({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  const t = useTranslations("f.nav")
  const locale = useLocale()
  const { categories } = useFCatalog()
  const cur = (href: string) => (pathname === href ? "page" : undefined)
  const item = (href: string, label: string) => (
    <Link key={href} className="menu-a" href={href} onClick={onClose} aria-current={cur(href)}>
      {t(label)}
      <Icon name="arrow" size={18} />
    </Link>
  )
  return (
    <nav className="menu" id="nv-menu" aria-label={t("menu")}>
      {item("/shop", "shop")}
      <ul className="menu-cats" role="list">
        {categories.map((c: FCategory, i: number) => (
          <li key={c.h}>
            <Link className="menu-cat" href={`/shop/${c.h}`} onClick={onClose} aria-current={cur(`/shop/${c.h}`)}>
              <span className={"menu-ci " + plateCls(i)}><Icon name={catIcon(c)} size={20} /></span>
              <span>{L(c.name, locale)}</span>
            </Link>
          </li>
        ))}
      </ul>
      {PAGES.map((p: { href: string; label: string }) => item(p.href, p.label))}
      <div className="menu-tools">
        <LangLink className="pill pill-line pill-s" onDone={onClose}>
          <Icon name="globe" size={18} />
          {t("otherLang")}
        </LangLink>
      </div>
    </nav>
  )
}
