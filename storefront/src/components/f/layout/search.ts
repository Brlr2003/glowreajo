// F's store search (ported from the prototype's GR.search): one normal form for Arabic and Latin text, every word of
// the query must be found, then the best matches first. Pure functions, used by the search overlay and the blog list.
import type { FLite } from "@/context/FCatalogContext"
import type { FCategory } from "@/lib/f/types"
import { FEATURED } from "@/lib/f/featured"

/** Words that find a concern in both languages. */
export const SYN: Record<string, string> = {
  acne: "حبوب حب الشباب acne breakouts pimples blemish",
  pores: "مسام رؤوس سوداء pores blackheads",
  hydration: "ترطيب جفاف مرطب hydration hydrating moisture dry",
  calming: "تهدئة مهدئ احمرار تحسس calming soothing redness sensitive",
  glow: "إشراقة نضارة تفتيح بقع glow brightening radiance dark spots",
  aging: "تجاعيد خطوط شيخوخة aging anti-aging wrinkles fine lines",
  sun: "شمس واقي حماية sun spf sunscreen protection",
  eyes: "عيون هالات eyes eye dark circles",
  lips: "شفايف شفاه lips lip",
}

const AR_MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g

/** Lower case, no Latin or Arabic marks, one form for alef, yeh, teh marbuta and hamza seats, Western digits. */
export function norm(s: unknown): string {
  let t = String(s == null ? "" : s).toLowerCase()
  if (t.normalize) t = t.normalize("NFKD")
  t = t
    .replace(/[̀-ͯ]/g, "")
    .replace(AR_MARKS, "")
    .replace(/[آأإٱٲٳ]/g, "ا")
    .replace(/[ىیئ]/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ک/g, "ك")
    .replace(/[٠-٩]/g, (d: string) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d: string) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[^0-9a-zء-يٮ-ۓۺ-ۿ]+/g, " ")
  return t.trim().replace(/\s+/g, " ")
}

export function tokensOf(q: string): string[] {
  const n = norm(q)
  return n ? n.split(" ") : []
}

/** A word matches as a substring; an Arabic word that starts with "ال" also matches without it. */
export function hasTok(hay: string, tk: string): boolean {
  if (hay.indexOf(tk) >= 0) return true
  return tk.length > 3 && tk.indexOf("ال") === 0 && hay.indexOf(tk.slice(2)) >= 0
}

export interface SearchEntry {
  p: FLite
  order: number
  all: string
  nar: string
  nen: string
  nb: string
}

/** One entry per product: names in both languages, brand, categories, concerns (with their synonyms). */
export function buildIndex(products: FLite[], categories: FCategory[], concernName: (k: string) => string): SearchEntry[] {
  const cmap = new Map(categories.map((c: FCategory): [string, FCategory] => [c.h, c]))
  return products.map((p: FLite, order: number) => {
    const cats = p.cats.map((h: string) => {
      const c = cmap.get(h)
      return c ? c.name.ar + " " + c.name.en : h.replace(/-/g, " ")
    }).join(" ")
    const cons = p.concerns.map((k: string) => concernName(k) + " " + (SYN[k] || "")).join(" ")
    const nar = norm(p.name.ar)
    const nen = norm(p.name.en)
    const nb = norm(p.brand)
    const all = [nar, nen, nb, nb.replace(/ /g, ""), norm(cats), norm(cons)].join(" ")
    return { p, order, all, nar, nen, nb }
  })
}

interface Hit {
  p: FLite
  s: number
  o: number
}

/** Matching products, best first (name start, brand, F's featured picks), then store order. */
export function searchProducts(index: SearchEntry[], q: string, locale: string): FLite[] {
  const nq = norm(q)
  if (!nq) return []
  const toks = nq.split(" ")
  const cur = locale === "ar" ? "nar" : "nen"
  const oth = locale === "ar" ? "nen" : "nar"
  const hits: Hit[] = []
  index.forEach((e: SearchEntry) => {
    if (!toks.every((tk: string) => hasTok(e.all, tk))) return
    let s = 0
    const a = e[cur].indexOf(nq)
    if (a === 0) s += 6
    else if (a > 0) s += 4
    const b = e.nb.indexOf(nq)
    if (b === 0) s += 5
    else if (b > 0) s += 2
    if (e[oth].indexOf(nq) >= 0) s += 2
    if (FEATURED[e.p.h]) s += 0.5
    hits.push({ p: e.p, s, o: e.order })
  })
  hits.sort((x: Hit, y: Hit) => y.s - x.s || x.o - y.o)
  return hits.map((x: Hit) => x.p)
}

export function searchCategories(categories: FCategory[], q: string): FCategory[] {
  const toks = tokensOf(q)
  if (!toks.length) return []
  return categories.filter((c: FCategory) => {
    const hay = norm(c.name.ar + " " + c.name.en + " " + c.h.replace(/-/g, " "))
    return toks.every((tk: string) => hasTok(hay, tk))
  })
}

export interface Brand {
  key: string
  name: string
  count: number
}

/** Brands by how many products they have (the most used spelling of each name). */
export function brandsOf(products: FLite[]): Brand[] {
  const bm = new Map<string, { names: Map<string, number>; count: number }>()
  products.forEach((p: FLite) => {
    if (!p.brand) return
    const k = p.brand.toUpperCase()
    const b = bm.get(k) || { names: new Map<string, number>(), count: 0 }
    b.count += 1
    b.names.set(p.brand, (b.names.get(p.brand) || 0) + 1)
    bm.set(k, b)
  })
  return Array.from(bm.entries())
    .map(([key, b]: [string, { names: Map<string, number>; count: number }]) => ({
      key,
      name: Array.from(b.names.entries()).sort((x: [string, number], y: [string, number]) => y[1] - x[1])[0][0],
      count: b.count,
    }))
    .sort((a: Brand, b: Brand) => b.count - a.count || a.name.localeCompare(b.name))
}
