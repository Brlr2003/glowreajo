import { makePicker } from "@/components/f/home/pick"
import type { FProduct } from "@/lib/f/types"
import { EXTRA, STEP_KEYS, type Extra, type StepKey } from "./extras"
import type { QuizData } from "./logic"

// Server side: the products the routine quiz may recommend, all in stock. F's own picks (p01 to p11) that are sold
// out are swapped for the closest in-stock product of the same category (pick.ts); the extra products are kept only
// when in stock. The browser gets only these, about 30 products.

const OIL = /oil|balm/i
const FIDS = ["p01", "p02", "p03", "p04", "p05", "p06", "p07", "p08", "p10", "p11"]

export function quizData(products: FProduct[]): QuizData {
  const { find, pick } = makePicker(products)
  const fid: Record<string, string | null> = {}
  const out: Record<string, FProduct> = {}
  for (const id of FIDS) {
    // The oil step stays an oil: a sold out cleansing oil gives way to another oil or balm only.
    const r = pick(id, id === "p02" ? { match: (q: FProduct) => OIL.test(q.name.en) } : {})
    fid[id] = r ? r.p.h : null
    if (r) out[r.p.h] = r.p
  }
  STEP_KEYS.forEach((k: StepKey) => {
    EXTRA[k].forEach((x: Extra) => {
      const p = find(x.h)
      if (p && p.inStock) out[p.h] = p
    })
  })
  return { fid, products: out }
}
