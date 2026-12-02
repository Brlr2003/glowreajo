"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { useTranslations } from "next-intl"
import { usePathname } from "@/i18n/routing"
import { useCart } from "@/context/CartContext"
import { useScrollLock } from "@/hooks/useDialog"
import { Announcement } from "./Announcement"
import { CartDrawer } from "./CartDrawer"
import { Toasts, WhatsAppFab } from "./Floating"
import { Footer } from "./Footer"
import { Header } from "./Header"
import { useFooterCover, useNavTone, useOpenSearchListener } from "./hooks"
import { SearchOverlay } from "./SearchOverlay"

/**
 * Everything around a page (F's Shell): the skip link, the store announcement, the floating navbar, main#main with
 * the page, the footer, the WhatsApp button, the bag drawer, search and the toasts. While the bag or search is open
 * the rest is inert; the phone menu makes the page inert. A new page closes them all.
 */
export function Shell({ children }: { children: ReactNode }) {
  const t = useTranslations("f.nav")
  const pathname = usePathname()
  const { isDrawerOpen, setDrawerOpen } = useCart()
  const [search, setSearch] = useState(false)
  const [menu, setMenu] = useState(false)
  const tone = useNavTone()
  const cover = useFooterCover()
  const modal = isDrawerOpen || search
  useScrollLock(modal || menu)
  const firstPath = useRef(true)

  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false
      return
    }
    setSearch(false)
    setMenu(false)
    setDrawerOpen(false)
  }, [pathname, setDrawerOpen])
  const openSearch = useCallback(() => {
    setMenu(false)
    setSearch(true)
  }, [])
  useOpenSearchListener(openSearch)
  const closeSearch = useCallback(() => setSearch(false), [])

  return (
    <div className={cover ? "shell ft-cover" : "shell"}>
      <a className="skip" href="#main">{t("skip")}</a>
      <Announcement />
      <Header tone={tone} inert={modal} menu={menu} setMenu={setMenu} searchOpen={search} onSearch={openSearch} />
      {menu ? <div className="nv-scrim" aria-hidden="true" onClick={() => setMenu(false)} /> : null}
      <div className="shell-page" inert={modal || menu}>
        <main id="main" className="main" tabIndex={-1}>{children}</main>
        <Footer />
        <WhatsAppFab />
      </div>
      <CartDrawer />
      {search ? <SearchOverlay onClose={closeSearch} /> : null}
      <Toasts />
    </div>
  )
}
