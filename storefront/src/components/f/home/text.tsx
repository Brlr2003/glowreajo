import { L } from "@/lib/f/format"
import type { FProduct } from "@/lib/f/types"

// Text helpers for F's bilingual product names (home and quiz). No hooks: usable on the server and in the browser.

const PLUS_RE = /[A-Za-z0-9][A-Za-z0-9.]*\++(?![A-Za-z0-9])/g

/**
 * Latin words and numbers that end in plus signs ("SPF50+", "PA++++") isolated left to right in Arabic text:
 * in an Arabic line the browser draws the plus on the far side otherwise ("+SPF50"). Other text is left alone.
 */
export function isoPlus(s: string | null | undefined, locale: string): string {
  const str = String(s ?? "")
  if (locale !== "ar" || !str.includes("+")) return str
  return str.replace(PLUS_RE, "⁦$&⁩")
}

/**
 * F's Arabic labels open with the brand in Latin letters ("COSRX إيسنس الحلزون 96"). Only the brand is isolated:
 * one <bdi> around the whole label would turn it left to right and move the brand to the end in Arabic.
 */
export function BrandFirst({ text }: { text: string }) {
  const m = /^([A-Za-z0-9][\x20-\x7E]*?)\s+(?=[^\x00-\x7F])([\s\S]+)$/.exec(text)
  return m ? <><bdi>{m[1]}</bdi>{" " + m[2]}</> : <>{text}</>
}

/** Brand and name as two isolates, so the brand stays first in Arabic and a long name wraps in reading order. */
export function BrandName({ product, locale }: { product: FProduct; locale: string }) {
  return <><bdi>{product.brand}</bdi>{" "}<bdi>{isoPlus(L(product.name, locale), locale)}</bdi></>
}

/** "COSRX Advanced Snail 96 Mucin Power Essence": brand and name in the page's language, for labels and messages. */
export function fullName(product: FProduct, locale: string): string {
  return `${product.brand} ${L(product.name, locale)}`
}
