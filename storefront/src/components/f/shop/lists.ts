import { L } from "@/lib/f/format"
import type { FCategory, FProduct } from "@/lib/f/types"
import { passes, type ShopState, type Sort } from "./state"

// What the shop shows for a category, a search and a set of filters (the prototype's lists memo).

/** Sorted, products in stock first (sold out ones stay listed at the end). rank: search order by handle. */
export function sortList(list: FProduct[], sort: Sort, rank: Record<string, number> | null, locale: string): FProduct[] {
  const pos: Record<string, number> = {}
  list.forEach((p: FProduct, i: number) => { pos[p.h] = i })
  const ord = (a: FProduct, b: FProduct): number => pos[a.h] - pos[b.h]
  let cmp = ord
  if (sort === "low") cmp = (a: FProduct, b: FProduct) => a.price - b.price || ord(a, b)
  else if (sort === "high") cmp = (a: FProduct, b: FProduct) => b.price - a.price || ord(a, b)
  else if (sort === "name") {
    cmp = (a: FProduct, b: FProduct) => L(a.name, locale).localeCompare(L(b.name, locale), locale, { sensitivity: "base" }) || ord(a, b)
  } else if (rank) cmp = (a: FProduct, b: FProduct) => rank[a.h] - rank[b.h]
  return [...list].sort((a: FProduct, b: FProduct) => Number(b.inStock) - Number(a.inStock) || cmp(a, b))
}

export interface Lists {
  /** The page's products: the category's, or all of them. */
  inCat: FProduct[]
  /** inCat narrowed by the search. */
  base: FProduct[]
  /** base narrowed by the filters, sorted. */
  shown: FProduct[]
  /** What each category chip would show with the current search and filters ("" is all products). */
  counts: Record<string, number>
  /** base in search order (the head's cutouts). */
  ranked: FProduct[]
}

export function computeLists(
  products: FProduct[],
  categories: FCategory[],
  cat: string | null,
  st: ShopState,
  hits: string[] | null,
  locale: string
): Lists {
  const inCat = cat ? products.filter((p: FProduct) => p.cats.includes(cat)) : products
  let rank: Record<string, number> | null = null
  if (hits) {
    const r: Record<string, number> = {}
    hits.forEach((h: string, i: number) => { r[h] = i })
    rank = r
  }
  const inQ = (p: FProduct): boolean => !rank || rank[p.h] != null
  const base = rank ? inCat.filter(inQ) : inCat
  const shown = sortList(base.filter((p: FProduct) => passes(p, st.f)), st.sort, rank, locale)
  const counts: Record<string, number> = { "": 0 }
  categories.forEach((c: FCategory) => { counts[c.h] = 0 })
  products.forEach((p: FProduct) => {
    if (!inQ(p) || !passes(p, st.f)) return
    counts[""] += 1
    p.cats.forEach((h: string) => { if (counts[h] != null) counts[h] += 1 })
  })
  const ranked = rank ? [...base].sort((a: FProduct, b: FProduct) => rank![a.h] - rank![b.h]) : base
  return { inCat, base, shown, counts, ranked }
}
