import { FEATURED_HANDLE } from "@/lib/f/featured"
import type { FProduct } from "@/lib/f/types"

// The rest of the routine and "you may also like", from F's picks and the catalog. A pick that is sold out is
// swapped for an in-stock product of the same step (the brief: never show an F pick that cannot be bought).

export const STEPS = ["cleanser", "toner", "serum", "moisturizer", "sunscreen"]
// Where each category sits in the five-step routine (store handles). Other categories get F's four-step plan.
export const STEP_OF: Record<string, number> = { cleansers: 0, toners: 1, serums: 2, moisturizers: 3, cream: 3, sunscreens: 4 }
const STEP_CAT = ["cleansers", "toners", "serums", "moisturizers", "sunscreens"]
const CORE = [0, 2, 3, 4]

export interface RoutineStep {
  /** The number shown (the step's own number, or 1 to 4 in the plan for other products). */
  n: number
  key: string
  p: FProduct
}

/** The step index of the product's main category, or null. */
export const stepOf = (p: FProduct): number | null => (p.cat != null && STEP_OF[p.cat] != null ? STEP_OF[p.cat] : null)

// F's pick for each step (its quiz logic): the signals are the product's own skin types and concerns.
function pickFid(step: string, p: FProduct): string {
  const con = (k: string): boolean => p.concerns.includes(k)
  const skin = (k: string): boolean => p.skin.includes(k)
  if (step === "toner") return (con("acne") || con("pores")) && !skin("sensitive") ? "p04" : "p03"
  if (step === "serum") return con("acne") || con("pores") ? "p05" : con("glow") ? "p07" : "p06"
  if (step === "moisturizer") return skin("oily") && !skin("dry") ? "p09" : "p08"
  if (step === "sunscreen") return skin("oily") || skin("combination") ? "p11" : "p10"
  return "p01"
}

function pickFor(i: number, p: FProduct, all: FProduct[], taken: Set<string>): FProduct | null {
  const fav = all.find((x: FProduct) => x.h === FEATURED_HANDLE[pickFid(STEPS[i], p)])
  if (fav && fav.inStock && fav.h !== p.h && !taken.has(fav.h)) return fav
  // The same kind, in stock: most concerns shared with the product, then store order.
  const shared = (x: FProduct): number => x.concerns.filter((k: string) => p.concerns.includes(k)).length
  const pool = all.filter((x: FProduct) => x.inStock && x.h !== p.h && !taken.has(x.h) && x.cats.includes(STEP_CAT[i]))
  return pool.sort((a: FProduct, b: FProduct) => shared(b) - shared(a) || Number(!!b.featured) - Number(!!a.featured))[0] || null
}

/** The other steps of the routine, in order. */
export function routineFor(p: FProduct, all: FProduct[]): RoutineStep[] {
  const si = stepOf(p)
  const steps = si == null ? CORE : [0, 1, 2, 3, 4].filter((i: number) => i !== si)
  const taken = new Set<string>()
  const out: RoutineStep[] = []
  steps.forEach((i: number) => {
    const x = pickFor(i, p, all, taken)
    if (!x) return
    taken.add(x.h)
    out.push({ n: si == null ? out.length + 1 : i + 1, key: STEPS[i], p: x })
  })
  return out
}

/** In-stock products from the same main category, then F's picks; never p itself or one in skip. */
export function relatedFor(p: FProduct, all: FProduct[], skip: Set<string>, n = 4): FProduct[] {
  const same = all.filter((x: FProduct) => x.h !== p.h && !skip.has(x.h) && p.cat != null && x.cats.includes(p.cat))
  const out = same.filter((x: FProduct) => x.inStock).slice(0, n)
  if (out.length < n) {
    Object.values(FEATURED_HANDLE).forEach((h: string) => {
      const f = all.find((x: FProduct) => x.h === h)
      if (f && f.inStock && f.h !== p.h && !skip.has(f.h) && !out.includes(f) && out.length < n) out.push(f)
    })
  }
  return out
}
