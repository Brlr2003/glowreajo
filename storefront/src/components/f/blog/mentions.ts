// The store products a post talks about (ported from the prototype's blog.js), worked out on the server.
// A product counts as mentioned where its brand is followed, within the same sentence and the next eight words, by
// its name: at least three of its name words and three of its distinctive ones (or all, when it has fewer). When two
// sibling products fit one mention equally well it is ambiguous, and neither counts.
import { norm } from "@/components/f/layout/search"
import type { FProduct } from "@/lib/f/types"
import { stripTags } from "./topics"

const STOP_W = new Set(["the", "and", "of", "for", "with", "a", "an", "in", "to", "by", "ml", "g", "gr", "ea", "pcs", "pc", "spf", "spf50", "spf30", "pa", "plus", "new", "renewed", "ver", "v3", "v", "x"])
const TYPE_W = new Set(["gel", "cream", "serum", "toner", "cleanser", "cleansing", "oil", "foam", "mask", "masks", "essence", "ampoule", "lotion", "moisturizer", "sunscreen", "sun", "balm", "mist", "patch", "patches", "kit", "set", "duo", "trio", "daily", "face", "deep", "care", "eye", "lip", "sheet", "water", "acid", "capsule", "shot", "booster"])
const UNIT_W = new Set(["ml", "g", "gr", "ea", "pcs", "pc"])
const SIZE_RE = /^\d+(?:ml|g|gr|ea|pcs|pc)$/
const WINDOW = 8

interface Entry {
  p: FProduct
  all: string[]
  dist: string[]
  needA: number
  needD: number
}
type Index = Map<string, { f: string[]; e: Entry }[]>

const cache = new WeakMap<FProduct[], Index>()

function productIndex(products: FProduct[]): Index {
  const hit = cache.get(products)
  if (hit) return hit
  const idx: Index = new Map()
  products.forEach((p: FProduct) => {
    const brand = norm(p.brand)
    if (!brand) return
    const bw = brand.split(" ")
    const bset = new Set([...bw, bw.join("")])
    const toks = norm(p.name.en).split(" ")
    const all: string[] = []
    toks.forEach((tk: string, i: number) => {
      if (!tk || STOP_W.has(tk) || SIZE_RE.test(tk) || bset.has(tk)) return
      if (/^\d+$/.test(tk) && UNIT_W.has(toks[i + 1])) return
      if (!all.includes(tk)) all.push(tk)
    })
    if (!all.length) return
    const dist = all.filter((tk: string) => !TYPE_W.has(tk))
    const entry: Entry = { p, all, dist, needA: Math.min(3, all.length), needD: Math.min(3, dist.length) }
    const forms = bw.length > 1 ? [bw, [bw.join("")]] : [bw]
    forms.forEach((f: string[]) => {
      const list = idx.get(f[0]) || []
      list.push({ f, e: entry })
      idx.set(f[0], list)
    })
  })
  cache.set(products, idx)
  return idx
}

function sentencesOf(texts: string[]): string[][] {
  const s = stripTags(texts.join(" . ").replace(/<\/(p|li|h2|h3|h4|blockquote|ul|ol)>/gi, " . "))
  return s
    .split(/[.!?؟]+(?:\s|$)/)
    .map((x: string) => norm(x))
    .filter(Boolean)
    .map((x: string) => x.split(" "))
}

/** Up to max products, in the order the texts (titles and article HTML, any language) first mention them. */
export function mentioned(texts: string[], products: FProduct[], max = 4): FProduct[] {
  const idx = productIndex(products)
  const out: FProduct[] = []
  const seen = new Set<string>()
  sentencesOf(texts).forEach((words: string[]) => {
    for (let i = 0; i < words.length && out.length < max; i++) {
      const cands = idx.get(words[i])
      if (!cands) continue
      const done = new Set<string>()
      let top = -1
      let best: Entry[] = []
      cands.forEach((c: { f: string[]; e: Entry }) => {
        const e = c.e
        if (done.has(e.p.h)) return
        for (let j = 1; j < c.f.length; j++) if (words[i + j] !== c.f[j]) return
        done.add(e.p.h)
        const win = new Set(words.slice(i + c.f.length, i + c.f.length + WINDOW))
        const a = e.all.filter((tk: string) => win.has(tk)).length
        const d = e.dist.filter((tk: string) => win.has(tk)).length
        if (a < e.needA || d < e.needD) return
        if (a > top) {
          top = a
          best = [e]
        } else if (a === top) {
          best.push(e)
        }
      })
      if (best.length === 1 && !seen.has(best[0].p.h)) {
        seen.add(best[0].p.h)
        out.push(best[0].p)
      }
    }
  })
  return out
}
