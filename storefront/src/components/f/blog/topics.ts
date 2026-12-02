// The blog's seven topics, derived from a post's English tags (ported from the prototype's blog.js), and the small
// text helpers the list and the post share. Pure functions: used on the server and in the list's browser code.
import { norm } from "@/components/f/layout/search"

export type TopicKey = "routine" | "skin" | "concerns" | "ingredients" | "sun" | "care" | "compare"
export type TopicTone = "butter" | "lilac" | "bubble" | "hyd" | "pro" | "glo" | "cal"

export interface Topic {
  k: TopicKey
  icon: string
  tone: TopicTone
  /** A tag fits the topic when it contains one of these ("=" means the whole tag). */
  kws: string[]
}

/** Display order of the filter. */
export const TOPICS: Topic[] = [
  { k: "routine", icon: "layers", tone: "butter",
    kws: ["routine", "layering", "skincare timing", "beginner", "skincare basics", "k-beauty basics", "double cleansing", "glass skin", "guide", "budget"] },
  { k: "skin", icon: "droplets", tone: "lilac",
    kws: ["dry skin", "oily skin", "combination skin", "sensitive skin", "mature skin", "teen skincare", "young skin", "men's skincare", "damaged skin", "t-zone"] },
  { k: "concerns", icon: "heart", tone: "bubble",
    kws: ["acne", "breakouts", "dark spots", "hyperpigmentation", "melasma", "anti-aging", "wrinkles", "dark circles", "puffiness", "under-eye", "skin barrier", "barrier repair", "blackheads", "pore", "oil control", "brightening"] },
  { k: "ingredients", icon: "flask", tone: "hyd",
    kws: ["ingredient", "niacinamide", "centella", "cica", "hyaluronic", "snail mucin", "retinol", "vitamin c", "vitamin a", "ceramides", "=pha", "=aha", "=bha", "tranexamic", "peptides", "ginseng", "skincare labels", "collagen", "petrolatum", "polyhydroxy"] },
  { k: "sun", icon: "sun", tone: "pro",
    kws: ["sunscreen", "spf", "uv protection", "summer", "winter", "after-sun", "sun damage", "hot weather", "jordan climate"] },
  { k: "care", icon: "jar", tone: "glo",
    kws: ["sheet mask", "sleeping mask", "overnight", "slugging", "essence", "toner", "eye cream", "beauty tools", "gua sha", "jade roller", "face masks", "exfoliant", "exfoliation", "cleansing oil", "oil cleanser"] },
  { k: "compare", icon: "sort", tone: "cal", kws: ["comparison"] },
]

export const TOPIC = Object.fromEntries(TOPICS.map((tp: Topic) => [tp.k, tp])) as Record<TopicKey, Topic>

// A post's main topic (its band color and page head tone): a comparison first, else the topic of its first matching
// tag, the most specific topic winning when one tag fits several.
const PRIORITY: TopicKey[] = ["compare", "sun", "skin", "ingredients", "concerns", "care", "routine"]

/** Tags that sit on almost every post; they are left off the cards and the post page. */
export const GENERIC = new Set(
  ["korean skincare", "k-beauty", "korean beauty", "skincare tips", "عناية كورية", "كي بيوتي", "عناية بالبشرة كورية", "جمال كوري", "نصائح العناية"].map(norm)
)

const fits = (k: TopicKey, tag: string): boolean =>
  TOPIC[k].kws.some((kw: string) => (kw.charAt(0) === "=" ? tag === kw.slice(1) : tag.indexOf(kw) >= 0))

/** The topics a post's English tags fit, and its main one. */
export function postInfo(tagsEn: string[]): { topics: TopicKey[]; main: TopicKey } {
  const tags = tagsEn.map((x: string) => String(x).toLowerCase())
  const topics = TOPICS.filter((tp: Topic) => tags.some((tag: string) => fits(tp.k, tag))).map((tp: Topic) => tp.k)
  let main: TopicKey | "" = topics.includes("compare") ? "compare" : ""
  for (let i = 0; !main && i < tags.length; i++) {
    main = PRIORITY.find((k: TopicKey) => fits(k, tags[i])) || ""
  }
  const top: TopicKey = main || topics[0] || "routine"
  if (!topics.includes(top)) topics.unshift(top)
  return { topics, main: top }
}

/** The tags a card or post shows: its own language's (else the other's), without the generic ones or repeats. */
export function shownTags(own: string[], other: string[]): string[] {
  const list = own.length ? own : other
  const seen = new Set<string>()
  return list.filter((tg: string) => {
    const n = norm(tg)
    if (!n || GENERIC.has(n) || seen.has(n)) return false
    seen.add(n)
    return true
  })
}

/** Store tags come as an array or a JSON string. */
export function parseTags(tags: unknown): string[] {
  if (Array.isArray(tags)) return tags.map(String).filter(Boolean)
  if (typeof tags === "string") {
    try {
      const parsed = JSON.parse(tags)
      return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : []
    } catch {
      return []
    }
  }
  return []
}

export function stripTags(s: unknown): string {
  return String(s || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
}

/** True when the text is mostly written in Arabic letters. */
export function isArabic(s: string): boolean {
  const ar = (s.match(/[؀-ۿ]/g) || []).length
  const latin = (s.match(/[A-Za-z]/g) || []).length
  return ar > latin
}

/** Reading time: about 200 words a minute in English and 170 in Arabic, never under one minute. */
export function readMinutes(html: unknown): number {
  const text = stripTags(html)
  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / (isArabic(text) ? 170 : 200)))
}

// Latin words ending in plus signs ("SPF50+", "PA++++", "Dr.Jart+") isolated left to right in Arabic text, so the
// plus stays where it belongs. In article HTML only the text between tags changes.
const PLUS_RE = /[A-Za-z0-9][A-Za-z0-9.]*\++(?![A-Za-z0-9])/g

export function isoPlus(s: string, locale: string): string {
  const str = String(s == null ? "" : s)
  if (locale !== "ar" || str.indexOf("+") < 0) return str
  return str.replace(PLUS_RE, "⁦$&⁩")
}

export function isoHtml(src: string, locale: string): string {
  const h = String(src || "")
  if (locale !== "ar" || h.indexOf("+") < 0) return h
  return (">" + h + "<").replace(/>([^<]*)</g, (_m: string, txt: string) => ">" + isoPlus(txt, "ar") + "<").slice(1, -1)
}
