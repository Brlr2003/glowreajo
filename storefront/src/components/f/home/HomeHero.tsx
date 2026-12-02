"use client"

import Image from "next/image"
import { useRef, useState, type KeyboardEvent } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { AddBtn } from "@/components/f/ui/AddBtn"
import { Icon } from "@/components/f/ui/Icon"
import { Price } from "@/components/f/ui/Price"
import { cn } from "@/lib/cn"
import { L } from "@/lib/f/format"
import { QUIZ_TITLE_ID, type HeroItem } from "./data"
import { keepInView, reducedMotion, scrollToEl, useCycle, useHold } from "./motion"
import { isoPlus } from "./text"

const BH_MS = 6000

/**
 * F's hero: four benefits as tabs (glow first, on pink), each with a ring that fills around its dot while the slide
 * runs and pauses under the pointer or keyboard focus; the photo layer with two floating ingredient cutouts and a
 * product card with its add button. The section sets data-tone="bh-<key>" so the navbar takes the tab's color.
 */
export function HomeHero({ items }: { items: HeroItem[] }) {
  const locale = useLocale()
  const t = useTranslations("f.hm")
  const [at, setAt] = useState(0)
  const [auto, setAuto] = useState(true)
  const [tick, setTick] = useState(0)
  const [held, setHeld] = useState(false)
  const tabsRef = useRef<HTMLDivElement>(null)
  const [isHeld, hold] = useHold((v: boolean) => setHeld(reducedMotion() ? false : v))
  const n = items.length
  const key = items[at]?.k || "glo"

  useCycle(
    BH_MS,
    () => auto && !isHeld() && n > 1,
    () => {
      setAt((i: number) => (i + 1) % n)
      setTick((x: number) => x + 1)
      setTimeout(() => keepInView(tabsRef.current, '[aria-selected="true"]'), 80)
    },
    () => { if (auto) setTick((x: number) => x + 1) }
  )

  const choose = (i: number) => {
    setAt(i)
    setAuto(false)
  }
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const rtl = locale === "ar"
    let i: number | null = null
    if (e.key === "ArrowRight") i = rtl ? at - 1 : at + 1
    else if (e.key === "ArrowLeft") i = rtl ? at + 1 : at - 1
    else if (e.key === "Home") i = 0
    else if (e.key === "End") i = n - 1
    if (i === null) return
    e.preventDefault()
    const to = (i + n) % n
    choose(to)
    requestAnimationFrame(() => document.getElementById(`hm-tab-${items[to].k}`)?.focus())
  }
  const toQuiz = () => scrollToEl(QUIZ_TITLE_ID)
  const arc = auto ? (tick % 2 ? "hm-arc hm-run-b" : "hm-arc hm-run-a") : "hm-arc"

  return (
    <section className={cn("hm-hero", `hm-b-${key}`, held && "hm-held")} data-tone={`bh-${key}`} aria-labelledby="hm-hero-t" {...hold}>
      <div className="wrap hm-hero-grid">
        <div className="hm-hero-copy">
          <p className="disp hm-ask" id="hm-ask">{t("ask")}</p>
          <div className="hm-tabs" role="tablist" aria-labelledby="hm-ask" ref={tabsRef} onKeyDown={onTabKey}>
            {items.map((h: HeroItem, i: number) => (
              <button
                type="button"
                key={h.k}
                id={`hm-tab-${h.k}`}
                className={`hm-tab hm-k-${h.k}`}
                role="tab"
                aria-selected={i === at}
                aria-controls={`hm-copy-${h.k}`}
                tabIndex={i === at ? 0 : -1}
                onClick={() => choose(i)}
              >
                <svg className="hm-ring" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
                  <circle className="hm-track" cx="10" cy="10" r="7" />
                  <circle className={arc} cx="10" cy="10" r="7" />
                  <circle className="hm-dot" cx="10" cy="10" r="3" />
                </svg>
                {t(`tab.${h.k}`)}
              </button>
            ))}
          </div>
          <div className="hm-copies">
            {items.map((h: HeroItem, i: number) => {
              const on = i === at
              return (
                <div key={h.k} className="hm-copy" id={`hm-copy-${h.k}`} role="tabpanel" aria-labelledby={`hm-tab-${h.k}`} data-on={on} aria-hidden={!on}>
                  {on ? <h1 className="disp hm-h1" id="hm-hero-t">{t(`${h.k}.t`)}</h1> : <p className="disp hm-h1">{t(`${h.k}.t`)}</p>}
                  <p className="hm-hero-sub">{isoPlus(t(`${h.k}.sub`), locale)}</p>
                  <p className="hm-ing"><Icon name="drop" size={18} />{t(`${h.k}.ing`)}</p>
                  <div className="hm-ctas">
                    <Link className="pill pill-ink" href={h.href}>{t(`${h.k}.cta`)}</Link>
                    <button type="button" className="pill pill-line" onClick={toQuiz}>{t("buildRoutine")}</button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <div className="hm-stage">
          {items.map((h: HeroItem, i: number) => {
            const on = i === at
            const p = h.product
            return (
              <div key={h.k} className="hm-layer" data-on={on} aria-hidden={!on}>
                {h.cut ? (
                  <>
                    <span className="hm-ground" aria-hidden="true" />
                    <div className="hm-cut">
                      <Image unoptimized src={h.cut} alt={t(`${h.k}.alt`)} fill sizes="(max-width: 720px) 340px, 520px" priority={i === 0} />
                    </div>
                  </>
                ) : h.photo ? (
                  <div className="hm-frame">
                    <Image unoptimized src={h.photo} alt={t(`${h.k}.alt`)} fill sizes="(max-width: 980px) 92vw, 560px" priority={i === 0} />
                  </div>
                ) : null}
                <Image unoptimized className="hm-ing-a" src={h.ing} alt="" width={250} height={250} sizes="(max-width: 720px) 150px, 250px" />
                <Image unoptimized className="hm-ing-b" src={h.ing} alt="" width={160} height={160} sizes="(max-width: 720px) 100px, 160px" />
                {p ? (
                  <div className="hm-pcard">
                    <div className="hm-pc-txt">
                      <p className="hm-pc-brand">{p.brand}</p>
                      <p className="hm-pc-name"><Link href={`/product/${p.h}`}><bdi>{isoPlus(L(p.name, locale), locale)}</bdi></Link></p>
                      <Price price={p.price} className="hm-pc-price" />
                    </div>
                    <span className="hm-pc-add" onClick={() => setAuto(false)}><AddBtn product={p} /></span>
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
