// The blog list's topic filter and search (ported from the prototype's blog.js). Every word must be found; a title
// match counts most, then the excerpt, tags and topic names. Best first, then newest first. The article text stays
// on the server (list pages send card fields only), so it is not searched here.
import { hasTok, norm } from "@/components/f/layout/search"
import type { FPost } from "./data"
import { TOPICS, type Topic, type TopicKey } from "./topics"

export interface Hay {
  title: string
  meta: string
}

export function haysOf(posts: FPost[], topicName: (k: TopicKey) => string): Map<string, Hay> {
  return new Map(
    posts.map((p: FPost): [string, Hay] => [
      p.slug,
      {
        title: norm(p.title),
        meta: norm([p.excerpt, p.tags.join(" "), p.alt || "", p.topics.map(topicName).join(" ")].join(" ")),
      },
    ])
  )
}

export function filterPosts(posts: FPost[], hays: Map<string, Hay>, topic: string, query: string): FPost[] {
  const list = topic ? posts.filter((p: FPost) => p.topics.includes(topic as TopicKey)) : posts
  const nq = norm(query)
  if (!nq) return list
  const toks = nq.split(" ")
  const scored: { p: FPost; s: number; i: number }[] = []
  list.forEach((p: FPost, i: number) => {
    const h = hays.get(p.slug)
    if (!h) return
    let score = 0
    for (const tk of toks) {
      const w = hasTok(h.title, tk) ? 3 : hasTok(h.meta, tk) ? 2 : 0
      if (!w) return
      score += w
    }
    scored.push({ p, s: score, i })
  })
  scored.sort((a: { s: number; i: number }, b: { s: number; i: number }) => b.s - a.s || a.i - b.i)
  return scored.map((x: { p: FPost }) => x.p)
}

export function countTopics(posts: FPost[]): Record<TopicKey, number> {
  const out = Object.fromEntries(TOPICS.map((tp: Topic) => [tp.k, 0])) as Record<TopicKey, number>
  posts.forEach((p: FPost) => p.topics.forEach((k: TopicKey) => { out[k] += 1 }))
  return out
}

export function isTopic(k: string | null): k is TopicKey {
  return !!k && TOPICS.some((tp: Topic) => tp.k === k)
}
