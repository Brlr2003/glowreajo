import type { ReactNode } from "react"
import type { FProduct, FVariant } from "@/lib/f/types"
import { Rich } from "@/components/f/ui/Rich"

// Sizes, lists and the store's product texts in F's reading style. Pure: used on the server and in the browser.

const UNIT = /(\d+(?:\.\d+)?)\s*(ml|g|gr)\b/i

/** "120ml" reads "120 مل" in Arabic; anything else ("2pcs", "30ml - 30g") stays as the store wrote it. */
export function sizeText(raw: string | null | undefined, locale: string): string {
  const m = /^\s*(\d+(?:\.\d+)?)\s*(ml|g|gr)\s*$/i.exec(raw || "")
  if (!m) return raw || ""
  const ml = m[2].toLowerCase() === "ml"
  return locale === "ar" ? `${m[1]} ${ml ? "مل" : "غ"}` : `${m[1]}${ml ? "ml" : "g"}`
}

/** "50ml" / "50 مل" from a variant's title or size, else its size as written. */
export function variantLabel(v: FVariant, locale: string): string {
  const m = UNIT.exec(v.title) || UNIT.exec(v.size)
  if (!m) return v.size || v.title
  return sizeText(`${m[1]}${m[2]}`, locale)
}

/** The size the page shows for the chosen variant ("" when the store gives none). */
export function sizeOf(p: FProduct, v: FVariant | undefined, locale: string): string {
  if (p.variants.length > 1 && v) return variantLabel(v, locale)
  if (p.size) return sizeText(p.size, locale)
  const m = v ? UNIT.exec(v.title) : null
  return m ? sizeText(`${m[1]}${m[2]}`, locale) : ""
}

/** "a، b وc" in Arabic, "a, b and c" in English. */
export function joinList(list: string[], locale: string): string {
  if (list.length < 2) return list.join("")
  const head = list.slice(0, -1)
  const last = list[list.length - 1]
  return locale === "ar" ? `${head.join("، ")} و${last}` : `${head.join(", ")} and ${last}`
}

const HTML_TAG = /<\/?(p|br|ul|ol|li|h[1-6]|strong|em|b|i|u|a|blockquote|hr|span|div|img)\b/i
export const looksLikeHtml = (s: string): boolean => HTML_TAG.test(s)

// Store text to paragraphs: a blank line starts a paragraph, a single break stays a line break, bullet lines
// become a list, and the store's own section names ("Key Benefits", "طريقة الاستخدام:") become small headings.
const BULLET = /^(?:[•●◦▪✔✓✅]+|\*(?=\s)|-(?!\d))\s*/
const HEADS = [
  "key benefits", "benefits", "how to use", "directions", "product details", "product overview", "key features",
  "features", "key ingredients", "ingredients", "targets", "what's inside", "what’s inside", "why you'll love it",
  "why you’ll love it", "cautions & warnings", "الفوائد الرئيسية", "الفوائد", "المميزات الرئيسية", "المميزات",
  "طريقة الاستخدام", "طريقة الاستعمال", "يستهدف", "المكونات", "المكونات الرئيسية", "لمحة سريعة", "نتائج فورية",
]

function headOf(line: string): string | null {
  const s = line.replace(/^[✨\s]+/, "").replace(BULLET, "").replace(/\s*[:：]\s*$/, "").trim()
  if (!s || s.length > 40) return null
  if (HEADS.includes(s.toLowerCase())) return s
  if (/[:：]\s*$/.test(line) && s.split(/\s+/).length <= 4) return s
  return null
}

export function formatText(text: string): ReactNode[] {
  const src = String(text || "").replace(/\r\n?/g, "\n").trim()
  const out: ReactNode[] = []
  if (!src) return out
  let k = 0
  src.split(/\n\s*\n+/).forEach((block: string) => {
    // A sparkle emoji that opens a line is decoration from the store editor; F never shows them.
    const lines = block.split("\n").map((l: string) => l.trim().replace(/^✨\s*/, "")).filter(Boolean)
    let run: string[] = []
    let list: string[] = []
    const flushRun = () => {
      if (!run.length) return
      const kids: ReactNode[] = []
      run.forEach((l: string, i: number) => { if (i) kids.push(<br key={`b${i}`} />); kids.push(l) })
      out.push(<p key={`t${k++}`}>{kids}</p>)
      run = []
    }
    const flushList = () => {
      if (!list.length) return
      out.push(<ul className="pd-dl" key={`l${k++}`}>{list.map((l: string, i: number) => <li key={i}>{l}</li>)}</ul>)
      list = []
    }
    lines.forEach((line: string) => {
      const head = headOf(line)
      if (head) {
        flushRun()
        flushList()
        out.push(<p className="pd-dh" key={`h${k++}`}>{head}</p>)
        return
      }
      if (BULLET.test(line)) {
        flushRun()
        const item = line.replace(BULLET, "")
        if (item) list.push(item)
        return
      }
      flushList()
      run.push(line)
    })
    flushRun()
    flushList()
  })
  return out
}

/** Store HTML as is (rendered on the server), plain store text through formatText. */
export function StoreText({ text, lang }: { text: string; lang?: "ar" | "en" }) {
  const dir = lang ? (lang === "ar" ? "rtl" : "ltr") : undefined
  if (looksLikeHtml(text)) {
    return (
      <div lang={lang} dir={dir}>
        <Rich html={text} className="pd-txt" />
      </div>
    )
  }
  return <div className="pd-txt" lang={lang} dir={dir}>{formatText(text)}</div>
}
