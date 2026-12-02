// Server-side blog data for F's list and post pages. Every published post comes from lib/blog.ts (getAllBlogPosts);
// on the Arabic pages the English list is read too, because topics come from the English tags and search also
// knows the English titles. Only card fields (FPost) go to the browser.
import { getAllBlogPosts } from "@/lib/blog"
import { norm } from "@/components/f/layout/search"
import { GENERIC, parseTags, postInfo, readMinutes, shownTags, type TopicKey } from "./topics"

/** What a card, the featured post and the list's filter need. */
export interface FPost {
  id: string
  slug: string
  title: string
  excerpt: string
  /** ISO publish date. */
  date: string
  minutes: number
  main: TopicKey
  topics: TopicKey[]
  /** Tags to show, in the page's language. */
  tags: string[]
  /** Arabic pages: the English title and tags, so a search in Latin letters finds the post too. */
  alt?: string
}

export interface PostRec {
  card: FPost
  /** The post as the store API returned it for this locale (with its HTML content). */
  raw: any
  /** The English version on the Arabic pages, else null. */
  en: any | null
  /** Normalized English tags without the generic ones, for related posts. */
  key: string[]
}

export function toRec(raw: any, en: any | null, locale: string): PostRec {
  const own = parseTags(raw?.tags)
  const tagsEn = en ? parseTags(en.tags) : locale === "en" ? own : []
  const info = postInfo(tagsEn.length ? tagsEn : own)
  const card: FPost = {
    id: String(raw?.id || ""),
    slug: String(raw?.slug || ""),
    title: String(raw?.title || ""),
    excerpt: String(raw?.excerpt || ""),
    date: String(raw?.published_at || raw?.created_at || ""),
    minutes: readMinutes(raw?.content),
    main: info.main,
    topics: info.topics,
    tags: shownTags(own, tagsEn),
  }
  if (locale !== "en" && en) card.alt = [en.title, ...tagsEn].filter(Boolean).join(" ")
  const key = (tagsEn.length ? tagsEn : own).map(norm).filter((x: string) => x && !GENERIC.has(x))
  return { card, raw, en: locale !== "en" ? en : null, key }
}

/** Every published post for the page's language, newest first. */
export async function loadBlog(locale: string): Promise<PostRec[]> {
  const [own, en] = await Promise.all([
    getAllBlogPosts(locale, 60),
    locale === "en" ? Promise.resolve([] as any[]) : getAllBlogPosts("en", 60),
  ])
  const enById = new Map<string, any>(en.map((p: any): [string, any] => [String(p.id), p]))
  return own.map((p: any) => toRec(p, locale === "en" ? null : enById.get(String(p.id)) || null, locale))
}

/** The titles and article HTML of a post in every language we have, for finding the products it mentions. */
export function textsOf(rec: PostRec): string[] {
  const r = rec.raw || {}
  const e = rec.en || {}
  return [e.title, r.title, e.content, r.content].filter(Boolean).map(String)
}

interface Scored {
  x: FPost
  s: number
  i: number
}

/** Posts that share the most specific tags and topics with this one; newer ones break ties; newest fill in. */
export function relatedOf(rec: PostRec, recs: PostRec[], n = 3): FPost[] {
  const a = rec.card
  const scored: Scored[] = []
  recs.forEach((r: PostRec, i: number) => {
    const b = r.card
    if (b.slug === a.slug) return
    let s = 0
    b.topics.forEach((k: TopicKey) => { if (a.topics.includes(k)) s += 2 })
    if (b.main === a.main) s += 2
    r.key.forEach((tg: string) => { if (rec.key.includes(tg)) s += 3 })
    scored.push({ x: b, s, i })
  })
  scored.sort((p: Scored, q: Scored) => q.s - p.s || p.i - q.i)
  return scored.slice(0, n).map((r: Scored) => r.x)
}
