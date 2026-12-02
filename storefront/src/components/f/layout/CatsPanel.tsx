"use client"

import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { useFCatalog } from "@/context/FCatalogContext"
import { Icon } from "@/components/f/ui/Icon"
import { L, items, plateCls } from "@/lib/f/format"
import { catIcon } from "@/lib/f/icons"
import type { FCategory } from "@/lib/f/types"

/** The desktop categories panel under the navbar: all products, then every category with its count. */
export function CatsPanel({ pathname, onPick }: { pathname: string; onPick: () => void }) {
  const t = useTranslations("f.nav")
  const locale = useLocale()
  const { products, categories } = useFCatalog()
  return (
    <div className="nv-cats" id="nv-cats" role="region" aria-label={t("cats")}>
      <Link className="nv-all" href="/shop" onClick={onPick} aria-current={pathname === "/shop" ? "page" : undefined}>
        <span>{t("allProducts")}</span>
        <span className="nv-n">{items(products.length, locale)}</span>
        <Icon name="arrow" size={20} />
      </Link>
      <ul className="nv-cgrid" role="list">
        {categories.map((c: FCategory, i: number) => (
          <li key={c.h}>
            <Link className="nv-cat" href={`/shop/${c.h}`} onClick={onPick} aria-current={pathname === `/shop/${c.h}` ? "page" : undefined}>
              <span className={"nv-ci " + plateCls(i)}><Icon name={catIcon(c)} size={22} /></span>
              <span className="nv-ct">
                <span>{L(c.name, locale)}</span>
                <span className="nv-n">{items(c.count, locale)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
