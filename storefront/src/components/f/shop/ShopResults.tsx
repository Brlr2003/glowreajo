"use client"

import type { ReactNode, RefObject } from "react"
import { useTranslations } from "next-intl"
import { catIcon } from "@/lib/f/icons"
import type { FProduct } from "@/lib/f/types"
import { ProductCard } from "@/components/f/ui/ProductCard"
import { Empty } from "@/components/f/ui/Bits"
import { Pill } from "@/components/f/ui/Pill"
import { withNode } from "@/components/f/product/DistLine"
import type { Lists } from "./lists"
import { PAGE } from "./state"

const MARK = ""

interface ResultsProps {
  lists: Lists
  limit: number
  cat: { h: string; name: string; icon: string | null } | null
  q: string
  label: string
  gridRef: RefObject<HTMLDivElement | null>
  onMore: () => void
  onClearFilters: () => void
  onClearSearch: () => void
  onSearchAgain: () => void
}

/**
 * F's grid with "show more", or an empty state with a way out. Every product of the page stays in the HTML
 * (CLAUDE.md gotcha 26): the ones a filter, the search or "show more" leaves out are only hidden with CSS.
 */
export function ShopResults({ lists, limit, cat, q, label, gridRef, onMore, onClearFilters, onClearSearch, onSearchAgain }: ResultsProps) {
  const t = useTranslations("f")
  const { shown, inCat, base } = lists
  const visible = shown.slice(0, limit)
  const inShown = new Set(shown.map((p: FProduct) => p.h))
  const rest = [...shown.slice(limit), ...inCat.filter((p: FProduct) => !inShown.has(p.h))]
  const left = shown.length - visible.length

  let empty: ReactNode = null
  if (!shown.length && q && !base.length) {
    empty = (
      <Empty icon="search" className="sh-empty" title={withNode(t("search.none", { q: MARK }), MARK, <bdi>{q}</bdi>)} line={t("search.noneHint")}>
        <div className="sh-empty-acts">
          <Pill kind="ink" icon="search" onClick={onSearchAgain}>{t("sh.searchAgain")}</Pill>
          <Pill kind="line" onClick={onClearSearch}>{cat ? t("sh.allIn", { cat: cat.name }) : t("nav.allProducts")}</Pill>
        </div>
      </Empty>
    )
  } else if (!inCat.length) {
    empty = <Empty icon={catIcon(cat)} className="sh-empty" title={t("sh.catEmptyT")} line={t("sh.catEmptyL")} action={{ label: t("nav.allProducts"), href: "/shop", icon: "bag" }} />
  } else if (!shown.length) {
    empty = (
      <Empty icon="filter" className="sh-empty" title={t("sh.emptyT")} line={t("sh.emptyL")}>
        <div className="sh-empty-acts">
          <Pill kind="ink" icon="refresh" onClick={onClearFilters}>{t("sh.emptyClear")}</Pill>
          {q ? <Pill kind="line" icon="close" onClick={onClearSearch}>{t("search.clear")}</Pill> : null}
        </div>
      </Empty>
    )
  }

  return (
    <div ref={gridRef}>
      {inCat.length ? (
        <ul className="pgrid sh-grid" role="list" aria-label={label}>
          {visible.map((p: FProduct, i: number) => <ProductCard key={p.h} product={p} index={i} lazy={i >= 4} />)}
          {rest.map((p: FProduct) => <ProductCard key={p.h} product={p} className="sh-off" />)}
        </ul>
      ) : null}
      {empty}
      {shown.length > PAGE ? (
        <div className="sh-more">
          <p className="sh-of">{t("sh.of", { a: visible.length, b: shown.length })}</p>
          {left > 0 ? <Pill kind="line" icon="plus" onClick={onMore}>{t("sh.more", { n: Math.min(PAGE, left) })}</Pill> : null}
        </div>
      ) : null}
    </div>
  )
}
