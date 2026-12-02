"use client"

import Image from "next/image"
import type { ReactNode } from "react"
import { useLocale, useTranslations } from "next-intl"
import { items } from "@/lib/f/format"
import type { FProduct } from "@/lib/f/types"
import { FEATURED_HANDLE } from "@/lib/f/featured"
import { PageHead, type Crumb, type HeadTone } from "@/components/f/ui/Page"
import { Pill } from "@/components/f/ui/Pill"
import { DistLine, isDistBrand, withNode } from "@/components/f/product/DistLine"
import type { Lists } from "./lists"

// Page head color for each category (F's panel and hero pastels), by the store's category handle.
const TONE: Record<string, HeadTone> = {
  cleansers: "hyd", toners: "cal", serums: "glo", moisturizers: "lilac", sunscreens: "pro",
  "masks-treatments": "bubble", "sets-kits": "butter", "eye-patches": "lilac", lips: "bubble", cream: "glo",
}
// F's three leaning cutouts for the all-products head.
const ART_ALL = ["p03", "p10", "p06"]
const MARK = ""

interface HeadProps {
  cat: { h: string; name: string } | null
  /** The category's own description (Category Settings), shown instead of F's lead when set. */
  catSub?: string
  q: string
  lists: Lists
  products: FProduct[]
  /** The brand filter (keys). */
  brands: string[]
  onClearSearch: () => void
  onSearchAgain: () => void
}

/** Three cutouts leaning on each other; sold out or photo-only products are skipped. */
function art(list: FProduct[], fill: FProduct[]): FProduct[] {
  const out = list.filter((p: FProduct) => p.img && p.inStock).slice(0, 3)
  for (const p of fill) {
    if (out.length >= 3) break
    if (p.img && p.inStock && !out.includes(p)) out.push(p)
  }
  return out
}

/** F's page head: breadcrumb, the category name or the search words, the lead or the count found, and the cutouts. */
export function ShopHead({ cat, catSub, q, lists, products, brands, onClearSearch, onSearchAgain }: HeadProps) {
  const t = useTranslations("f")
  const locale = useLocale()
  const name = cat ? cat.name : t("nav.allProducts")
  const crumbs: Crumb[] = [{ label: t("nav.home"), href: "/" }]
  crumbs.push(cat || q ? { label: t("nav.shop"), href: "/shop" } : { label: t("nav.shop") })
  if (cat) crumbs.push(q ? { label: name, href: `/shop/${cat.h}` } : { label: name })
  if (q) crumbs.push({ label: t("sh.searchCrumb") })
  const title: ReactNode = q ? withNode(t("sh.searchTitle", { q: MARK }), MARK, <bdi>{q}</bdi>) : name

  const found = lists.base.length
  let sub: ReactNode
  if (q) sub = !found ? t("sh.searchZero") : cat ? t("sh.searchIn", { items: items(found, locale), cat: name }) : t("sh.searchFound", { items: items(found, locale) })
  else if (catSub) sub = catSub
  else sub = t.has(`sh.lead.${cat ? cat.h : "all"}`) ? t(`sh.lead.${cat ? cat.h : "all"}`) : null
  // Filtered to La Vie JAD alone: say that Glowrea is its only distributor in Jordan, under the lead.
  if (brands.length === 1 && isDistBrand(brands[0])) sub = <>{sub}{sub ? <br /> : null}<DistLine /></>

  const byFid = (fid: string): FProduct | undefined => products.find((p: FProduct) => p.h === FEATURED_HANDLE[fid])
  const pics = q ? art(lists.ranked, []) : cat ? art(lists.inCat, []) : art(ART_ALL.map(byFid).filter((p: FProduct | undefined): p is FProduct => !!p), products)
  const aside = pics.length ? (
    <div className="sh-art" aria-hidden="true">
      {pics.map((p: FProduct) => <Image unoptimized key={p.h} className="sh-art-img" src={p.img as string} alt="" width={560} height={560} sizes="160px" />)}
    </div>
  ) : null

  const tone: HeadTone = q ? "lilac" : cat ? TONE[cat.h] || "butter" : "butter"
  return (
    <PageHead tone={tone} title={title} sub={sub} crumbs={crumbs} aside={aside} className="sh-head">
      {q ? (
        <>
          <Pill kind="ink" size="s" icon="close" onClick={onClearSearch}>{t("search.clear")}</Pill>
          <Pill kind="line" size="s" icon="search" onClick={onSearchAgain}>{t("sh.searchAgain")}</Pill>
        </>
      ) : (
        <span className="sh-hcount">{items(lists.inCat.length, locale)}</span>
      )}
    </PageHead>
  )
}
