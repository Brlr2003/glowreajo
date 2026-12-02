"use client"

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { useSearchParams } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import type { FCategory, FProduct } from "@/lib/f/types"
import { openSearch } from "@/components/f/layout/hooks"
import { brandsOf, buildIndex, searchProducts } from "@/components/f/layout/search"
import { toLite, type FLite } from "@/lib/f/lite"
import { ActiveRow, ShopBar, activeList, type Active } from "./ShopBar"
import { ShopFilters } from "./ShopFilters"
import { ShopHead } from "./ShopHead"
import { ShopNote } from "./ShopNote"
import { ShopRail } from "./ShopRail"
import { ShopResults } from "./ShopResults"
import { ShopSheet } from "./ShopSheet"
import { computeLists } from "./lists"
import { PAGE, emptyF, nFilters, readState, without, writeQuery, type Filters, type ShopState, type Sort } from "./state"
import { focusEl, later, useMedia } from "./useMedia"

interface ShopViewProps {
  /** The whole catalog in store order (category chips count across it). */
  products: FProduct[]
  categories: FCategory[]
  /** The category page's category, or null for all products. */
  cat: { h: string; name: string; icon: string | null } | null
  catSub?: string
  /** The category's FAQ band, rendered on the server, between the products and the note. */
  faq?: ReactNode
}

/**
 * The shop (F's GR.pages.shop): all products, a category, or search results (?q=). Filters, sort, search and the
 * "show more" count live in the address (state.ts), written with history.replaceState so no request is made.
 */
export function ShopView({ products, categories, cat, catSub, faq }: ShopViewProps) {
  const t = useTranslations("f")
  const locale = useLocale()
  const sp = useSearchParams()
  const urlKey = sp.toString()
  const [st, setSt] = useState<ShopState>(() => readState(new URLSearchParams(urlKey)))
  const [sheet, setSheet] = useState(false)
  const wide = useMedia("(min-width: 1101px)")
  const gridRef = useRef<HTMLDivElement>(null)
  const actRef = useRef<HTMLDivElement>(null)
  // The header's search and this page share one search (components/f/layout/search.ts), so counts match.
  const lites = useMemo(() => products.map(toLite), [products])
  const brands = useMemo(() => brandsOf(lites), [lites])
  const names = useMemo(() => Object.fromEntries(brands.map((b: { key: string; name: string }) => [b.key, b.name])), [brands])
  const index = useMemo(() => buildIndex(lites, categories, (k: string) => t(`concern.${k}`)), [lites, categories, t])

  // A new address from elsewhere: the header search pushes /shop?q= (the page stays mounted), or Back. Take its state.
  useEffect(() => {
    const next = readState(new URLSearchParams(urlKey))
    setSt((cur: ShopState) => (writeQuery(cur) === writeQuery(next) ? cur : next))
  }, [urlKey])
  useEffect(() => { if (wide) setSheet(false) }, [wide])
  useEffect(() => { setSheet(false) }, [cat?.h])

  const update = (next: ShopState) => {
    setSt(next)
    const qs = writeQuery(next, names)
    window.history.replaceState(null, "", window.location.pathname + (qs ? `?${qs}` : ""))
  }
  // Any change but "show more" starts the list from the top again.
  const setF = (f: Filters) => update({ ...st, f, n: PAGE })
  const setSort = (sort: Sort) => update({ ...st, sort, n: PAGE })

  const hits = useMemo(() => (st.q ? searchProducts(index, st.q, locale).map((x: FLite) => x.h) : null), [index, st.q, locale])
  const lists = useMemo(() => computeLists(products, categories, cat?.h || null, st, hits, locale), [products, categories, cat, st, hits, locale])
  const nOn = nFilters(st.f)
  const name = cat ? cat.name : t("nav.allProducts")
  const label = st.q ? t("sh.searchTitle", { q: st.q }) : name
  const brandName = (k: string): string => names[k] || k

  const focusCount = () => focusEl(document.getElementById("sh-n"))
  const clearAll = () => { setF(emptyF()); later(focusCount) }
  const clearSearch = () => {
    update({ ...st, q: "", n: PAGE })
    later(() => {
      const h = document.getElementById("page-title")
      if (!h) return
      h.setAttribute("tabindex", "-1")
      focusEl(h)
    })
  }
  const removeAt = (i: number, a: Active) => {
    setF(without(st.f, a.g, a.v))
    later(() => {
      const chips = actRef.current ? actRef.current.querySelectorAll(".sh-ac") : []
      if (chips.length) focusEl(chips[Math.min(i, chips.length - 1)])
      else focusCount()
    })
  }
  const loadMore = () => {
    const from = Math.min(st.n, lists.shown.length)
    update({ ...st, n: st.n + PAGE })
    later(() => {
      const cards = gridRef.current ? gridRef.current.querySelectorAll(".pc:not(.sh-off)") : []
      focusEl(cards[from]?.querySelector(".pc-name a"))
    })
  }

  return (
    <>
      <ShopHead cat={cat} catSub={catSub} q={st.q} lists={lists} products={products} brands={st.f.brand} onClearSearch={clearSearch} onSearchAgain={openSearch} />
      <div className="sh-body" data-tone="milk">
        <div className="wrap">
          <ShopRail categories={categories} cat={cat?.h || null} counts={lists.counts} query={writeQuery({ ...st, n: PAGE }, names, false)} wide={wide} />
          <div className="sh-layout">
            <section className="sh-side" aria-labelledby="sh-side-t">
              <div className="sh-side-h">
                <h2 className="sh-side-t" id="sh-side-t">{t("sh.panelTitle")}</h2>
                {nOn ? <button type="button" className="lnk sh-side-x" onClick={clearAll}>{t("sh.clear")}</button> : null}
              </div>
              <ShopFilters idp="sh-p" f={st.f} set={setF} base={lists.base} brands={brands} />
            </section>
            <div className="sh-main">
              <h2 className="sr">{t("sh.products")}</h2>
              <ShopBar shown={lists.shown.length} nOn={nOn} sort={st.sort} sheetOpen={sheet} onSort={setSort} onSheet={() => setSheet(true)} />
              <ActiveRow list={activeList(st.f, brandName, t)} rowRef={actRef} onRemove={removeAt} onClear={clearAll} />
              <ShopResults
                lists={lists}
                limit={st.n}
                cat={cat}
                q={st.q}
                label={label}
                gridRef={gridRef}
                onMore={loadMore}
                onClearFilters={clearAll}
                onClearSearch={clearSearch}
                onSearchAgain={openSearch}
              />
            </div>
          </div>
        </div>
      </div>
      {faq}
      {st.q ? null : <ShopNote cat={cat?.h || null} />}
      {sheet ? (
        <ShopSheet f={st.f} base={lists.base} brands={brands} onApply={(f: Filters) => { setF(f); setSheet(false) }} onClose={() => setSheet(false)} />
      ) : null}
    </>
  )
}
