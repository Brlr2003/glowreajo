"use client"

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Chip, Pill } from "@/components/f/ui/Pill"
import { Empty } from "@/components/f/ui/Bits"
import { Icon } from "@/components/f/ui/Icon"
import { BlogCard } from "./BlogCard"
import type { FPost } from "./data"
import { countTopics, filterPosts, haysOf, isTopic } from "./filter"
import { Featured, type FeatArt } from "./Featured"
import { TOPICS, type Topic, type TopicKey } from "./topics"
import { PAGE, cameFromPost, trail } from "./trail"

/** The topic and search live in the address (?topic=, ?q=), so Back to the list and a tag link both land right. */
function syncUrl(topic: string, q: string) {
  const sp = new URLSearchParams(window.location.search)
  if (topic) sp.set("topic", topic)
  else sp.delete("topic")
  if (q.trim()) sp.set("q", q)
  else sp.delete("q")
  const qs = sp.toString()
  const url = window.location.pathname + (qs ? "?" + qs : "") + window.location.hash
  if (url !== window.location.pathname + window.location.search + window.location.hash) window.history.replaceState(window.history.state, "", url)
}

/**
 * The blog list: search, the topic filter, the newest post featured on cherry, then type-led cards, twelve at a
 * time. Every post link stays in the HTML (cards beyond "show more" or filtered out are hidden, not left out).
 */
export function BlogList({ posts, art }: { posts: FPost[]; art: FeatArt[] }) {
  const t = useTranslations("f.bl")
  const locale = useLocale()
  const [topic, setTopic] = useState("")
  const [q, setQ] = useState("")
  const [shown, setShown] = useState(PAGE)
  const first = useRef(true)
  const inputRef = useRef<HTMLInputElement>(null)
  const focusFrom = useRef(-1)
  const query = q.trim()
  const hays = useMemo(() => haysOf(posts, (k: TopicKey) => t(`topic.${k}`)), [posts, t])
  const counts = useMemo(() => countTopics(posts), [posts])
  const list = useMemo(() => filterPosts(posts, hays, topic, query), [posts, hays, topic, query])

  // Start from the address, else as she left it when she comes back from an article.
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search)
    const t0 = sp.get("topic")
    const q0 = sp.get("q")
    const same = (isTopic(t0) ? t0 : "") === trail.topic && (q0 || "") === trail.q
    if (t0 != null || q0 != null) {
      setTopic(isTopic(t0) ? t0 : "")
      setQ(q0 || "")
      if (same) setShown(trail.shown)
    } else if (cameFromPost()) {
      setTopic(trail.topic)
      setQ(trail.q)
      setShown(trail.shown)
    }
  }, [])
  // Remember the list (and put it in the address) after each change she makes, not on the first render.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    Object.assign(trail, { topic, q, shown })
    syncUrl(topic, q)
  }, [topic, q, shown])
  // After "show more", keyboard focus moves to the first card that just appeared.
  useEffect(() => {
    const i = focusFrom.current
    if (i < 0) return
    focusFrom.current = -1
    document.querySelectorAll<HTMLElement>(".bl-list .bl-grid .bl-card:not([hidden]) .bl-ct a")[i]?.focus()
  }, [shown])

  const filtered = !!(topic || query)
  const feat = !filtered && posts.length ? posts[0] : null
  const rest = feat ? list.slice(1) : list
  const visible = new Set(rest.slice(0, shown).map((p: FPost) => p.slug))
  const order = filtered ? [...list, ...posts.filter((p: FPost) => !list.includes(p))] : posts
  const status = filtered ? t("articles", { n: list.length }) + (query ? " " + t("for", { q: query }) : "") : ""

  const pickTopic = (k: string) => {
    setTopic(k)
    setShown(PAGE)
  }
  const onInput = (e: ChangeEvent<HTMLInputElement>) => {
    setQ(e.currentTarget.value)
    setShown(PAGE)
  }
  const clearQ = () => {
    setQ("")
    setShown(PAGE)
    inputRef.current?.focus()
  }
  const clearAll = () => {
    setTopic("")
    setQ("")
    setShown(PAGE)
  }
  const more = () => {
    focusFrom.current = visible.size
    setShown(shown + PAGE)
  }

  return (
    <section className={`wrap bl-list bl-${locale}`} aria-labelledby="page-title">
      <div className="bl-tools">
        <form className="bl-search" role="search" onSubmit={(e: FormEvent) => e.preventDefault()}>
          <label className="sr" htmlFor="bl-q">{t("searchLabel")}</label>
          <Icon name="search" size={20} className="bl-search-ic" />
          <input id="bl-q" ref={inputRef} className="inp bl-q" type="search" value={q} placeholder={t("searchPh")} autoComplete="off" spellCheck={false} enterKeyHint="search" onChange={onInput} />
          {q ? <button type="button" className="bl-x" aria-label={t("clear")} onClick={clearQ}><Icon name="close" size={18} /></button> : null}
        </form>
        <div className="bl-topics" role="group" aria-label={t("topics")}>
          <Chip pressed={!topic} count={posts.length} onClick={() => pickTopic("")}>{t("all")}</Chip>
          {TOPICS.map((tp: Topic) => (counts[tp.k] ? (
            <Chip key={tp.k} pressed={topic === tp.k} count={counts[tp.k]} onClick={() => pickTopic(tp.k)}>{t(`topic.${tp.k}`)}</Chip>
          ) : null))}
        </div>
      </div>
      <p className="sr" aria-live="polite">{status}</p>
      {filtered ? (
        <div className="bl-status">
          <p className="bl-count">{status}</p>
          <button type="button" className="lnk" onClick={clearAll}>{t("seeAll")}</button>
        </div>
      ) : null}
      {feat ? <Featured post={feat} art={art} /> : null}
      <ul className="bl-grid" role="list" hidden={!list.length}>
        {order.map((p: FPost) => <BlogCard key={p.slug} post={p} level={2} hidden={!visible.has(p.slug)} />)}
      </ul>
      {!list.length ? (
        <Empty icon="book" title={t("noneTitle")} line={t("noneLine")} action={<Pill kind="ink" onClick={clearAll}>{t("seeAll")}</Pill>} />
      ) : null}
      {rest.length > visible.size ? (
        <div className="bl-more">
          <p className="bl-shown">{t("shown", { n: visible.size + (feat ? 1 : 0), total: rest.length + (feat ? 1 : 0) })}</p>
          <Pill kind="line" iconEnd="chev-down" onClick={more}>{t("more")}</Pill>
        </div>
      ) : null}
    </section>
  )
}
