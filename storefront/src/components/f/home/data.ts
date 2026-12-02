import type { FCatalog } from "@/lib/f/data"
import type { FCategory, FProduct } from "@/lib/f/types"
import { makePicker } from "./pick"

// Server side: everything F's home shows, resolved from the live catalog. Every product it features is in stock
// (pick.ts swaps sold out picks). The photos are F's own, in public/f/site.

const SITE = "/f/site/"
/** The hydration tab has no lifestyle photo of its product: its cutout stands on the tab's ground instead. */
export const HYD_CUTOUT = "/f/p/cosrx-advanced-snail-96-mucin-power-essence.webp"
export const HYD_DROPS = SITE + "gen-hydrate-water-drops.webp"
/** The title of the home page's routine quiz section (the "build your routine" buttons scroll to it). */
export const QUIZ_TITLE_ID = "hm-quiz-t"

export type HeroKey = "glo" | "hyd" | "cal" | "pro"

export interface HeroItem {
  k: HeroKey
  /** F's lifestyle photo, or null when the tab shows a cutout. */
  photo: string | null
  cut: string | null
  ing: string
  href: string
  /** The product on the tab's card (in stock), or null. */
  product: FProduct | null
}

export interface Tile {
  k: "tall" | "a" | "b" | "wide" | "c" | "d"
  src: string | null
  cut: string | null
  href: string
  price: number | null
  /** Message key of the label under the kicker: the product (tx.<k>.p) or its shelf when sold out (tx.<k>.s). */
  label: string
}

export interface Step {
  k: "cleanser" | "toner" | "serum" | "cream" | "sun"
  tex: string
  product: FProduct
  swapped: boolean
}

export interface Cutout {
  h: string
  img: string
}

interface HeroDef { k: HeroKey; ref: string; photo: string | null; ing: string; href: string; concern?: string; cat?: string }
interface TileDef { k: Tile["k"]; ref: string | null; src: string | null; shelf: string }
interface StepDef { k: Step["k"]; ref: string; cat: string; tex: string }

/** Links to the shop already filtered: by concern, or a category page when the store has it. */
function shelves(categories: FCategory[]) {
  const cat = (h: string, concern: string): string =>
    categories.some((c: FCategory) => c.h === h) ? `/shop/${h}` : `/shop?concern=${concern}`
  return {
    glow: "/shop?concern=glow",
    hydration: "/shop?concern=hydration",
    calming: "/shop?concern=calming",
    eyes: "/shop?concern=eyes",
    sun: cat("sunscreens", "sun"),
    lips: cat("lips", "lips"),
  }
}

export function homePicks({ products, categories }: FCatalog) {
  const { find, pick } = makePicker(products)
  const shelf = shelves(categories)

  const heroDef: HeroDef[] = [
    { k: "glo", ref: "eqb", photo: SITE + "ig-glow-eqqualberry.webp", ing: SITE + "gen-glow-citrus-berries.webp", href: shelf.glow, concern: "glow" },
    { k: "hyd", ref: "p09", photo: null, ing: HYD_DROPS, href: shelf.hydration, concern: "hydration" },
    { k: "cal", ref: "p06", photo: SITE + "ig-calm-centella-ampoule.webp", ing: SITE + "gen-calm-centella-leaves.webp", href: shelf.calming, concern: "calming" },
    { k: "pro", ref: "p10", photo: SITE + "ig-protect-boj-sun.webp", ing: SITE + "gen-protect-rice.webp", href: shelf.sun, cat: "sunscreens" },
  ]
  const heroUsed = new Set<string>()
  const hero: HeroItem[] = heroDef.map((d: HeroDef) => {
    const r = pick(d.ref, { concern: d.concern, cat: d.cat }, heroUsed)
    if (r) heroUsed.add(r.p.h)
    return { k: d.k, photo: d.photo, cut: d.photo ? null : HYD_CUTOUT, ing: d.ing, href: d.href, product: r?.p ?? null }
  })

  // Each photo shows its own product: a sold out one sends the tile to its shelf instead of a stand-in.
  const tileDef: TileDef[] = [
    { k: "tall", ref: "p09", src: null, shelf: shelf.hydration },
    { k: "a", ref: null, src: SITE + "ig-texture-lip-swatch.webp", shelf: shelf.lips },
    { k: "b", ref: "eqb", src: SITE + "ig-glow-eqqualberry.webp", shelf: shelf.glow },
    { k: "wide", ref: "p06", src: SITE + "ig-calm-centella-ampoule.webp", shelf: shelf.calming },
    { k: "c", ref: "p10", src: SITE + "ig-protect-boj-sun.webp", shelf: shelf.sun },
    { k: "d", ref: "axis-y-vegan-collagen-eye-serum-10ml", src: SITE + "ig-texture-eye-serum.webp", shelf: shelf.eyes },
  ]
  const tiles: Tile[] = tileDef.map((d: TileDef) => {
    const p = d.ref ? find(d.ref) : null
    const live = !!p && p.inStock
    return {
      k: d.k, src: d.src, cut: d.src ? null : HYD_CUTOUT,
      href: live && p ? `/product/${p.h}` : d.shelf,
      price: live && p ? p.price : null,
      label: !d.ref || live ? `tx.${d.k}.p` : `tx.${d.k}.s`,
    }
  })

  const stepDef: StepDef[] = [
    { k: "cleanser", ref: "p01", cat: "cleansers", tex: SITE + "gen-cleanse-foam.webp" },
    { k: "toner", ref: "p03", cat: "toners", tex: SITE + "gen-toner-splash.webp" },
    { k: "serum", ref: "p06", cat: "serums", tex: SITE + "gen-serum-drops.webp" },
    { k: "cream", ref: "p08", cat: "moisturizers", tex: SITE + "gen-cream-swirl.webp" },
    { k: "sun", ref: "p10", cat: "sunscreens", tex: SITE + "gen-sunscreen-swatch-clean.webp" },
  ]
  const stepUsed = new Set<string>()
  const steps: Step[] = []
  for (const d of stepDef) {
    const r = pick(d.ref, { cat: d.cat, img: true }, stepUsed)
    if (!r) continue
    stepUsed.add(r.p.h)
    steps.push({ k: d.k, tex: d.tex, product: r.p, swapped: r.swapped })
  }

  // Decorative cutouts (the "why" cards and the WhatsApp panel), still only products in stock.
  const cutouts = (refs: string[]): Cutout[] => {
    const used = new Set<string>()
    return refs.flatMap((ref: string) => {
      const r = pick(ref, { img: true }, used)
      if (!r || !r.p.img) return []
      used.add(r.p.h)
      return [{ h: r.p.h, img: r.p.img }]
    })
  }

  // Most loved: the admin's store order (metadata.sort_order), the first eight in stock.
  const best = products.filter((p: FProduct) => p.inStock).slice(0, 8)

  return { hero, tiles, steps, best, why: cutouts(["p05", "p08", "p11", "p02"]), help: cutouts(["p03", "p10", "p06"]) }
}
