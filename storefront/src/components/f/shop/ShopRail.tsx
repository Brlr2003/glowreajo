"use client"

import { useEffect, useRef } from "react"
import { useLocale, useTranslations } from "next-intl"
import { L } from "@/lib/f/format"
import type { FCategory } from "@/lib/f/types"
import { Link } from "@/i18n/routing"

interface RailProps {
  categories: FCategory[]
  cat: string | null
  counts: Record<string, number>
  /** The current search and filters, carried to the category the shopper opens. */
  query: string
  wide: boolean
}

/**
 * Category chips that are pages (/shop/<handle>): they wrap on desktop and become one sideways row on tablets and
 * phones, where the current one is brought into view. A chip keeps the scroll position and the filters.
 */
export function ShopRail({ categories, cat, counts, query, wide }: RailProps) {
  const t = useTranslations("f.nav")
  const locale = useLocale()
  const ref = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const rail = ref.current
    if (!rail || rail.scrollWidth <= rail.clientWidth + 1) return
    const chip = rail.querySelector('[aria-current="page"]')
    if (!chip) return
    const r = rail.getBoundingClientRect()
    const b = chip.getBoundingClientRect()
    rail.scrollLeft += b.left + b.width / 2 - (r.left + r.width / 2)
  }, [cat, wide, locale])
  const href = (h: string): string => (h ? `/shop/${h}` : "/shop") + (query ? `?${query}` : "")
  return (
    <nav className="sh-cats" aria-label={t("cats")}>
      <ul className="sh-rail" ref={ref} role="list">
        <li><RailChip href={href("")} current={!cat} count={counts[""]} label={t("allProducts")} /></li>
        {categories.map((c: FCategory) => (
          <li key={c.h}><RailChip href={href(c.h)} current={cat === c.h} count={counts[c.h] ?? 0} label={L(c.name, locale)} /></li>
        ))}
      </ul>
    </nav>
  )
}

// F's chip as a link that keeps the scroll position (the shared Chip has no scroll option).
function RailChip({ href, current, count, label }: { href: string; current: boolean; count: number; label: string }) {
  return (
    <Link className={"chip" + (current ? " on" : "")} href={href} scroll={false} aria-current={current ? "page" : undefined}>
      <span>{label}</span>
      <span className="chip-n">{count}</span>
    </Link>
  )
}
