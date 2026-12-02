import { FEATURED_HANDLE } from "@/lib/f/featured"
import type { FProduct } from "@/lib/f/types"

// Server side: F features only products that are in stock. A featured pick that is sold out (or gone) is swapped
// for the closest in-stock product of the same kind: same category or concern, a cutout first, then the most
// concerns in common with the original, then the admin's store order.

export interface Kind {
  /** Category handle the swap must be in (any of its categories); defaults to the original's main category. */
  cat?: string
  /** A concern the swap must help with (glow, hydration, calming...); used instead of the category. */
  concern?: string
  /** Only products with a transparent cutout (they stand on plates or pedestals). */
  img?: boolean
  /** Any extra test, for example "a cleansing oil" for the oil step. */
  match?: (p: FProduct) => boolean
}

export interface Picked {
  p: FProduct
  /** True when F's own pick was sold out and this is its stand-in. */
  swapped: boolean
}

export interface Picker {
  /** A product by F id (p01 to p12, eqb) or handle, in stock or not. */
  find: (ref: string) => FProduct | null
  /** F's pick when it is in stock and not in avoid, else its stand-in, else null. */
  pick: (ref: string, kind?: Kind, avoid?: Set<string>) => Picked | null
}

export function makePicker(all: FProduct[]): Picker {
  const byH = new Map<string, FProduct>(all.map((p: FProduct) => [p.h, p] as [string, FProduct]))
  const find = (ref: string): FProduct | null => byH.get(FEATURED_HANDLE[ref] || ref) || null

  const pick = (ref: string, kind: Kind = {}, avoid: Set<string> = new Set()): Picked | null => {
    const orig = find(ref)
    const fits = (q: FProduct): boolean =>
      q.inStock && (!kind.img || !!q.img) && !avoid.has(q.h) && (!kind.match || kind.match(q))
    if (orig && fits(orig)) return { p: orig, swapped: false }
    const cat = kind.cat || orig?.cat || null
    const sameKind = (q: FProduct): boolean =>
      kind.concern ? q.concerns.includes(kind.concern) : cat ? q.cats.includes(cat) : false
    const pool = all.filter((q: FProduct) => q.h !== orig?.h && fits(q) && sameKind(q))
    const score = (q: FProduct): number =>
      (q.img ? 8 : 0) +
      (cat && q.cat === cat ? 4 : 0) +
      (orig ? q.concerns.filter((c: string) => orig.concerns.includes(c)).length : 0)
    // reduce keeps the earlier product on a tie, so the admin's order decides between equals
    const best = pool.reduce<FProduct | null>((a: FProduct | null, q: FProduct) => (a && score(a) >= score(q) ? a : q), null)
    return best ? { p: best, swapped: true } : null
  }

  return { find, pick }
}
