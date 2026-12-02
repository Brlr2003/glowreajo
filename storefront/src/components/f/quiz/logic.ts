import { L } from "@/lib/f/format"
import type { FProduct } from "@/lib/f/types"
import { EXTRA, EXTRA_WHY, type Extra, type StepKey } from "./extras"

// F's routine logic: steps by budget, products by skin and concern, then cheaper swaps until the total fits the
// budget. Each step lists its choices as catalog handles, F's pick first, then extra products that suit her.
// Every product comes from QuizData, which holds only products in stock (data.ts swaps F's sold out picks).

export const SKINS = ["dry", "oily", "combo", "normal", "unsure"]
export const CONCERNS = ["acne", "dryness", "spots", "redness", "pores", "sun"]
export const BUDGETS = ["b1", "b2", "b3", "b4"]
export type QKey = "skin" | "concern" | "budget"
export const QUESTIONS: { key: QKey; opts: string[]; pre: string }[] = [
  { key: "skin", opts: SKINS, pre: "skin." },
  { key: "concern", opts: CONCERNS, pre: "c." },
  { key: "budget", opts: BUDGETS, pre: "b." },
]
export const MAX_CHOICES = 4

/** F's product ids per step (the first one is F's own pick), the steps per budget and the budget ceilings. */
const ALTS: Record<StepKey, string[]> = {
  oil: ["p02"], cleanser: ["p01"], toner: ["p03", "p04"], serum: ["p06", "p05", "p07"], moisturizer: ["p08"], sunscreen: ["p10", "p11"],
}
const PLAN: Record<string, StepKey[]> = {
  b1: ["cleanser", "sunscreen"],
  b2: ["cleanser", "serum", "sunscreen"],
  b3: ["cleanser", "serum", "moisturizer", "sunscreen"],
  b4: ["cleanser", "toner", "serum", "moisturizer", "sunscreen"],
}
const MAX: Record<string, number> = { b1: 25, b2: 40, b3: 60 }
const SERUM_FOR: Record<string, string> = { acne: "p05", dryness: "p06", spots: "p07", redness: "p06", pores: "p05", sun: "p06" }

/** What the server sends: F's ids resolved to in-stock handles (or null), and every product the quiz may show. */
export interface QuizData {
  fid: Record<string, string | null>
  products: Record<string, FProduct>
}

export interface Answers {
  skin: string | null
  sensitive: boolean
  concern: string | null
  budget: string | null
}

export interface RoutineStep {
  key: StepKey
  choices: string[]
}

/** Extra products for a step that suit her: her skin type (or gentle, wide fitting ones when she is not sure),
 *  gentle ones only when her skin is sensitive; the ones that help her main concern come first. */
function extrasFor(key: StepKey, s: Answers, data: QuizData): string[] {
  const list = EXTRA[key].filter((x: Extra) => {
    if (!data.products[x.h]) return false
    if (s.sensitive && !x.gentle) return false
    if (s.skin === "unsure") return x.gentle && x.skin.length >= 3
    return x.skin.includes(s.skin || "")
  })
  const helps = (x: Extra): number => (x.helps.includes(s.concern || "") ? 1 : 0)
  return [...list].sort((a: Extra, b: Extra) => helps(b) - helps(a)).map((x: Extra) => x.h)
}

export function buildRoutine(s: Answers, data: QuizData): RoutineStep[] {
  const prod = (fid: string): FProduct | null => {
    const h = data.fid[fid]
    return h ? data.products[h] || null : null
  }
  const priceOf = (fid: string): number => prod(fid)?.price || 0
  const alts = (k: StepKey): string[] => ALTS[k].filter((id: string) => !!prod(id))
  const { skin, concern, budget } = s
  const oily = skin === "oily" || skin === "combo"
  const plan: StepKey[] = [...(PLAN[budget || ""] || PLAN.b2)]
  if (budget === "b4" && (skin === "dry" || concern === "pores")) plan.unshift("oil")
  const pick: Record<StepKey, string> = {
    oil: "p02",
    cleanser: "p01",
    toner: (concern === "acne" || concern === "pores") && !s.sensitive ? "p04" : "p03",
    serum: SERUM_FOR[concern || ""] || "p06",
    moisturizer: "p08",
    sunscreen: oily ? "p11" : "p10",
  }
  // A pick with nothing in stock behind it gives way to the step's next F product, so the budget counts real prices.
  plan.forEach((k: StepKey) => {
    if (!prod(pick[k]) && alts(k).length) pick[k] = alts(k)[0]
  })
  const total = (): number => plan.reduce((sum: number, k: StepKey) => sum + priceOf(pick[k]), 0)
  const max = MAX[budget || ""]
  if (max) {
    ;(["sunscreen", "serum", "toner"] as StepKey[]).forEach((k: StepKey) => {
      if (total() <= max || !plan.includes(k) || !prod(pick[k])) return
      const current = priceOf(pick[k])
      const fits = alts(k).filter((id: string) => id !== pick[k]).find((id: string) => total() - current + priceOf(id) <= max)
      if (fits) {
        pick[k] = fits
        return
      }
      const cheapest = [...alts(k)].sort((a: string, b: string) => priceOf(a) - priceOf(b))[0]
      if (cheapest && priceOf(cheapest) < current) pick[k] = cheapest
    })
  }
  return plan
    .map((k: StepKey): RoutineStep => {
      const hs: string[] = []
      ;[pick[k], ...ALTS[k].filter((id: string) => id !== pick[k])].forEach((fid: string) => {
        const p = prod(fid)
        if (p && !hs.includes(p.h)) hs.push(p.h)
      })
      extrasFor(k, s, data).forEach((h: string) => {
        if (hs.length < MAX_CHOICES && !hs.includes(h)) hs.push(h)
      })
      return { key: k, choices: hs }
    })
    .filter((r: RoutineStep) => r.choices.length > 0)
}

/** The one-line pitch: ours for the extra products, F's for its own. */
export function whyOf(p: FProduct, locale: string): string {
  if (EXTRA_WHY[p.h]) return L(EXTRA_WHY[p.h], locale)
  return p.why ? L(p.why, locale) : ""
}
