"use client"

import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { Accordion } from "@/components/f/ui/Accordion"
import { Icon } from "@/components/f/ui/Icon"
import { PageHead, Section, type Crumb } from "@/components/f/ui/Page"
import { Chip, Pill } from "@/components/f/ui/Pill"
import { hasTok, norm, tokensOf } from "@/components/f/layout/search"
import { scrollToEl } from "@/components/f/home/motion"
import type { FaqEntry, FaqGroup } from "./faq-topics"

interface ChipDef {
  key: string
  label: string
  icon: string
  count: number
}

/** "all", a group id, or every category ("k:cat") or product ("k:prod") group at once. */
function inTopic(g: FaqGroup, topic: string): boolean {
  return topic === "all" || g.id === topic || topic === "k:" + g.kind
}

/**
 * F's FAQ: the search in the lilac head (accents, alef and teh marbuta forms ignored), topic chips, then one block
 * per group with its accordion. Every answer is in the server HTML (Accordion keeps closed panels in the page).
 */
export function FaqView({ groups, crumbs, wa }: { groups: FaqGroup[]; crumbs: Crumb[]; wa: string }) {
  const t = useTranslations("f.fq")
  const [q, setQ] = useState("")
  const [topic, setTopic] = useState("all")
  const inRef = useRef<HTMLInputElement>(null)
  const hay = useMemo(() => {
    const m = new Map<string, string>()
    groups.forEach((g: FaqGroup) => g.items.forEach((it: FaqEntry) => m.set(g.id + "/" + it.id, norm(it.q + " " + it.a))))
    return m
  }, [groups])

  const chips = useMemo(() => {
    const out: ChipDef[] = groups
      .filter((g: FaqGroup) => g.kind === "topic")
      .map((g: FaqGroup) => ({ key: g.id, label: g.title, icon: g.icon, count: g.items.length }))
    const kinds: { kind: "cat" | "prod"; icon: string }[] = [{ kind: "cat", icon: "layers" }, { kind: "prod", icon: "jar" }]
    kinds.forEach((k: { kind: "cat" | "prod"; icon: string }) => {
      const of = groups.filter((g: FaqGroup) => g.kind === k.kind)
      if (of.length) out.push({ key: "k:" + k.kind, label: t(k.kind === "cat" ? "g.cats" : "g.prods"), icon: k.icon, count: of.reduce((n: number, g: FaqGroup) => n + g.items.length, 0) })
    })
    return out
  }, [groups, t])

  const query = q.trim()
  const toks = query ? tokensOf(query) : []
  const shown = groups
    .filter((g: FaqGroup) => inTopic(g, topic))
    .map((g: FaqGroup) => ({
      ...g,
      items: toks.length ? g.items.filter((it: FaqEntry) => toks.every((tk: string) => hasTok(hay.get(g.id + "/" + it.id) || "", tk))) : g.items,
    }))
    .filter((g: FaqGroup) => g.items.length > 0)
  const total = shown.reduce((n: number, g: FaqGroup) => n + g.items.length, 0)

  const clear = () => {
    setQ("")
    setTopic("all")
    requestAnimationFrame(() => inRef.current?.focus())
  }
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    inRef.current?.blur()
    scrollToEl("fq-list", false)
  }

  let live = ""
  if (query) live = total ? t("count", { n: total }) : `${t("none")} "${query}"`

  return (
    <>
      <PageHead tone="lilac" title={t("title")} sub={t("sub")} crumbs={crumbs}>
        <form className="fq-search" role="search" onSubmit={onSubmit}>
          <Icon name="search" />
          <label className="sr" htmlFor="fq-q">{t("searchLabel")}</label>
          <input
            id="fq-q"
            ref={inRef}
            className="fq-input"
            type="search"
            value={q}
            placeholder={t("searchPh")}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            onChange={(e: ChangeEvent<HTMLInputElement>) => setQ(e.currentTarget.value)}
          />
          {q ? (
            <button type="button" className="ib fq-clear" aria-label={t("clear")} onClick={clear}>
              <Icon name="close" size={20} />
            </button>
          ) : null}
        </form>
      </PageHead>

      <Section label={t("title")} className="fq-main">
        <div className="fq-body">
          {chips.length > 1 ? (
            <div className="chips fq-topics" role="group" aria-label={t("topics")}>
              <Chip pressed={topic === "all"} onClick={() => setTopic("all")}>{t("all")}</Chip>
              {chips.map((c: ChipDef) => (
                <Chip key={c.key} pressed={topic === c.key} icon={c.icon} count={c.count} onClick={() => setTopic(c.key)}>{c.label}</Chip>
              ))}
            </div>
          ) : null}
          <p className="sr" aria-live="polite">{live}</p>
          <div className="fq-groups" id="fq-list">
            {shown.length ? (
              shown.map((g: FaqGroup) => (
                <section key={g.id} className="fq-group" aria-labelledby={"fq-g-" + g.id}>
                  <div className="fq-gh">
                    <span className={"fq-gi " + g.tone} aria-hidden="true"><Icon name={g.icon} size={22} /></span>
                    <h2 className="disp fq-gt" id={"fq-g-" + g.id}>
                      {g.href ? <Link href={g.href} dir="auto">{g.title}</Link> : g.title}
                    </h2>
                    <span className="fq-gn">{t("count", { n: g.items.length })}</span>
                  </div>
                  <Accordion single items={g.items.map((it: FaqEntry) => ({ id: it.id, title: it.q, body: <p>{it.a}</p> }))} />
                </section>
              ))
            ) : (
              <div className="fq-none">
                <span className="fq-none-ic" aria-hidden="true"><Icon name={groups.length ? "search" : "help"} size={34} /></span>
                {groups.length ? (
                  <>
                    <h2 className="disp fq-none-t">{t("none")} <bdi>&quot;{query}&quot;</bdi></h2>
                    <p className="fq-none-l">{t("noneLine")}</p>
                  </>
                ) : (
                  <>
                    <h2 className="disp fq-none-t">{t("empty")}</h2>
                    <p className="fq-none-l">{t("emptyLine")}</p>
                  </>
                )}
                <div className="fq-none-acts">
                  {groups.length ? <button type="button" className="pill pill-line pill-s" onClick={clear}>{t("showAll")}</button> : null}
                  <Pill kind="ink" size="s" href={wa} icon="whatsapp">{t("wa")}</Pill>
                </div>
              </div>
            )}
          </div>
        </div>
      </Section>
    </>
  )
}
