// The shop's filters, sort, search and "show more" count, kept in the address so Back from a product brings the
// same list back and other pages can link to a filtered shop (shopHref). The address is
// /shop[/<category>]?q=&brand=&skin=&concern=&price=&sale=1&sort=&n= ; a group may repeat or use commas.

export const PAGE = 24
export const SORTS = ["rec", "low", "high", "name"] as const
export type Sort = (typeof SORTS)[number]
export const SKINS = ["oily", "dry", "combination", "sensitive", "normal"]
export const CONCERNS = ["acne", "pores", "hydration", "calming", "glow", "aging", "sun", "eyes", "lips"]
// Price bands sized to the catalog (most products cost 10 to 20 JOD). Lower bound included, upper bound not.
export const BANDS = [
  { k: "u10", min: 0, max: 10 },
  { k: "b10", min: 10, max: 15 },
  { k: "b15", min: 15, max: 20 },
  { k: "o20", min: 20, max: Infinity },
]

export type Group = "brand" | "skin" | "concern" | "price" | "sale"
export interface Filters {
  brand: string[]
  skin: string[]
  concern: string[]
  price: string[]
  sale: boolean
}
export interface ShopState {
  f: Filters
  sort: Sort
  q: string
  /** How many products show before "show more". */
  n: number
}

/** The product fields the filters read. */
export interface Filterable {
  brand: string
  skin: string[]
  concerns: string[]
  price: number
  was: number | null
}

export const emptyF = (): Filters => ({ brand: [], skin: [], concern: [], price: [], sale: false })
export const bkey = (p: { brand: string }): string => (p.brand ? p.brand.toUpperCase() : "")
// A product made for all skin types suits every skin type the shopper picks.
export const skinOk = (p: Filterable, k: string): boolean => p.skin.includes(k) || p.skin.includes("all")
export function inBand(price: number, k: string): boolean {
  const b = BANDS.find((x: { k: string }) => x.k === k)
  return !!b && price >= b.min && price < b.max
}
export const nFilters = (f: Filters): number => f.brand.length + f.skin.length + f.concern.length + f.price.length + (f.sale ? 1 : 0)

/** true when p passes every filter group except skip (OR inside a group, AND across groups). */
export function passes(p: Filterable, f: Filters, skip?: Group): boolean {
  if (skip !== "brand" && f.brand.length && !f.brand.includes(bkey(p))) return false
  if (skip !== "skin" && f.skin.length && !f.skin.some((k: string) => skinOk(p, k))) return false
  if (skip !== "concern" && f.concern.length && !f.concern.some((k: string) => p.concerns.includes(k))) return false
  if (skip !== "price" && f.price.length && !f.price.some((k: string) => inBand(p.price, k))) return false
  if (skip !== "sale" && f.sale && !p.was) return false
  return true
}

/** f without one value (an active filter's remove button). */
export function without(f: Filters, g: Group, v: string): Filters {
  const next: Filters = { ...f }
  if (g === "sale") next.sale = false
  else next[g] = f[g].filter((x: string) => x !== v)
  return next
}

/** f with one value switched on or off. */
export function toggled(f: Filters, g: Group, v: string): Filters {
  const next: Filters = { ...f }
  if (g === "sale") next.sale = !f.sale
  else next[g] = f[g].includes(v) ? f[g].filter((x: string) => x !== v) : [...f[g], v]
  return next
}

function listOf(sp: URLSearchParams, key: string): string[] {
  const out: string[] = []
  sp.getAll(key).forEach((v: string) => v.split(",").forEach((x: string) => { const s = x.trim(); if (s && !out.includes(s)) out.push(s) }))
  return out
}

export function readState(sp: URLSearchParams): ShopState {
  const sort = sp.get("sort") || ""
  const n = Math.round(Number(sp.get("n")) || 0)
  const sale = sp.get("sale")
  return {
    f: {
      brand: Array.from(new Set(listOf(sp, "brand").map((b: string) => b.toUpperCase()))),
      skin: listOf(sp, "skin").filter((k: string) => SKINS.includes(k)),
      concern: listOf(sp, "concern").filter((k: string) => CONCERNS.includes(k)),
      price: listOf(sp, "price").filter((k: string) => BANDS.some((b: { k: string }) => b.k === k)),
      sale: sale === "1" || sale === "true",
    },
    sort: (SORTS as readonly string[]).includes(sort) ? (sort as Sort) : "rec",
    q: (sp.get("q") || "").trim().slice(0, 100),
    n: n > PAGE ? Math.min(n, 2000) : PAGE,
  }
}

/** The query string for a state ("" when nothing is set). names: brand key to the name shown in the address. */
export function writeQuery(s: ShopState, names: Record<string, string> = {}, keepN = true): string {
  const sp = new URLSearchParams()
  if (s.q) sp.set("q", s.q)
  s.f.brand.forEach((k: string) => sp.append("brand", names[k] || k))
  s.f.skin.forEach((k: string) => sp.append("skin", k))
  s.f.concern.forEach((k: string) => sp.append("concern", k))
  s.f.price.forEach((k: string) => sp.append("price", k))
  if (s.f.sale) sp.set("sale", "1")
  if (s.sort !== "rec") sp.set("sort", s.sort)
  if (keepN && s.n > PAGE) sp.set("n", String(s.n))
  return sp.toString()
}

type One = string | string[] | undefined
interface ShopLinkOpts {
  cat?: string | null
  q?: string
  brand?: One
  skin?: One
  concern?: One
  price?: One
  sale?: boolean
  sort?: Sort
}

/** A link to the shop (or a category) with these filters already on, e.g. shopHref({ skin: "oily" }). */
export function shopHref(o: ShopLinkOpts): string {
  const arr = (v: One): string[] => (v == null || v === "" ? [] : Array.isArray(v) ? v : [v])
  const s: ShopState = {
    f: { brand: arr(o.brand), skin: arr(o.skin), concern: arr(o.concern), price: arr(o.price), sale: !!o.sale },
    sort: o.sort || "rec",
    q: (o.q || "").trim(),
    n: PAGE,
  }
  const qs = writeQuery(s)
  return (o.cat ? `/shop/${o.cat}` : "/shop") + (qs ? `?${qs}` : "")
}
