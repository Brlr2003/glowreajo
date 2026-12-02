"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/routing"
import { useBag } from "@/hooks/useBag"
import { Icon } from "@/components/f/ui/Icon"
import { Logo } from "@/components/f/ui/Logo"
import { items } from "@/lib/f/format"
import { CatsPanel } from "./CatsPanel"
import { LangLink } from "./LangLink"
import { MobileMenu } from "./MobileMenu"

interface NavItem {
  href: string
  label: string
  match: string[]
}

const NAV: NavItem[] = [
  { href: "/routine", label: "quiz", match: ["/routine"] },
  { href: "/blog", label: "blog", match: ["/blog/"] },
  { href: "/about", label: "about", match: [] },
  { href: "/contact", label: "contact", match: [] },
]

/** "page" on the page itself, "true" inside its section (a category or product for the shop, a post for the blog). */
function currentOf(pathname: string, href: string, match: string[]): "page" | "true" | undefined {
  if (pathname === href) return "page"
  return match.some((m: string) => pathname.startsWith(m)) ? "true" : undefined
}

interface HeaderProps {
  tone: string
  inert: boolean
  menu: boolean
  setMenu: (open: boolean) => void
  searchOpen: boolean
  onSearch: () => void
}

/**
 * F's floating rounded navbar: the logo, the links (Shop opens the categories panel on desktop), search, language,
 * the bag with its count, and the menu button on tablets and phones. It takes the tone of the section under it.
 */
export function Header({ tone, inert, menu, setMenu, searchOpen, onSearch }: HeaderProps) {
  const t = useTranslations("f.nav")
  const locale = useLocale()
  const pathname = usePathname()
  const bag = useBag()
  const [cats, setCats] = useState(false)
  const [bump, setBump] = useState(0)
  const shopRef = useRef<HTMLDivElement>(null)
  const menuBtn = useRef<HTMLButtonElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevCount = useRef(bag.count)
  const since = useRef(0)

  useEffect(() => { since.current = Date.now() }, [])
  useEffect(() => { setCats(false) }, [pathname])
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  // The count pops when something is added (not when the saved bag loads).
  useEffect(() => {
    if (bag.count > prevCount.current && Date.now() - since.current > 800) setBump((b: number) => b + 1)
    prevCount.current = bag.count
  }, [bag.count])
  useEffect(() => {
    if (!cats) return
    const onDown = (e: globalThis.PointerEvent) => {
      if (shopRef.current?.contains(e.target as Node)) return
      setCats(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setCats(false)
      shopRef.current?.querySelector<HTMLElement>(".nv-caret")?.focus()
    }
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [cats])
  useEffect(() => {
    if (!menu) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setMenu(false)
      menuBtn.current?.focus()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [menu, setMenu])

  const later = (open: boolean, ms: number) => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setCats(open), ms)
  }
  const hoverOpen = (e: PointerEvent) => { if (e.pointerType === "mouse") later(true, 90) }
  const hoverClose = (e: PointerEvent) => { if (e.pointerType === "mouse") later(false, 220) }
  const shut = () => {
    if (timer.current) clearTimeout(timer.current)
    setCats(false)
  }
  const shopCur = currentOf(pathname, "/shop", ["/shop/", "/product/"])

  return (
    <header className="nv" data-tone={tone} inert={inert}>
      <div className="nv-in">
        <Link className="brand" href="/" onClick={shut} aria-label={t("brandAria")}><Logo size="nav" /></Link>
        <nav className="links" aria-label={t("main")}>
          <div className="nv-shop" ref={shopRef} onPointerEnter={hoverOpen} onPointerLeave={hoverClose}>
            <Link href="/shop" onClick={shut} aria-current={shopCur}>{t("shop")}</Link>
            <button type="button" className="nv-caret" aria-expanded={cats} aria-controls="nv-cats" aria-label={t("catsToggle")} onClick={() => setCats(!cats)}>
              <Icon name="chev-down" size={18} />
            </button>
            {cats ? <CatsPanel pathname={pathname} onPick={shut} /> : null}
          </div>
          {NAV.map((n: NavItem) => (
            <Link key={n.href} href={n.href} onClick={shut} aria-current={currentOf(pathname, n.href, n.match)}>{t(n.label)}</Link>
          ))}
        </nav>
        <div className="tools">
          <button type="button" className="ib" aria-label={t("search")} aria-expanded={searchOpen} onClick={onSearch}>
            <Icon name="search" />
          </button>
          <LangLink className="lang only-lg">{t("otherLang")}</LangLink>
          <button type="button" className="ib" aria-label={bag.count ? t("cartFull", { items: items(bag.count, locale) }) : t("cartEmpty")} onClick={bag.open}>
            <Icon name="bag" />
            {bag.count ? <span className="count" key={bump} aria-hidden="true">{bag.count}</span> : null}
          </button>
          <button
            type="button"
            className="ib only-sm"
            ref={menuBtn}
            aria-expanded={menu}
            aria-controls="nv-menu"
            aria-label={menu ? t("menuClose") : t("menu")}
            onClick={() => setMenu(!menu)}
          >
            <Icon name={menu ? "close" : "menu"} />
          </button>
        </div>
      </div>
      {menu ? <MobileMenu pathname={pathname} onClose={() => setMenu(false)} /> : null}
    </header>
  )
}
