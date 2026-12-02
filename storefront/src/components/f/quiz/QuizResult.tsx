"use client"

import Image from "next/image"
import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { Pill } from "@/components/f/ui/Pill"
import { BrandName, fullName, isoPlus } from "@/components/f/home/text"
import { useSiteSettings } from "@/context/SiteSettingsContext"
import { FREE_AT, useBag } from "@/hooks/useBag"
import { money } from "@/lib/f/format"
import { isLocalImage } from "@/lib/productImages"
import type { FProduct } from "@/lib/f/types"
import type { StepKey } from "./extras"
import { copyText, pickShareLink } from "./dom"
import { whyOf, type QuizData, type RoutineStep } from "./logic"
import type { QuizState } from "./state"

const DEFAULT_WHATSAPP = "962782045415"
const r2 = (n: number): number => Math.round((Number(n) || 0) * 100) / 100

interface Chosen {
  key: StepKey
  choices: string[]
  p: FProduct
}

interface QuizResultProps {
  s: QuizState
  set: (patch: Partial<QuizState> | ((prev: QuizState) => Partial<QuizState>)) => void
  routine: RoutineStep[]
  data: QuizData
  shareUrl: string
  Hn: "h2" | "h3"
  titleRef: RefObject<HTMLHeadingElement | null>
  uid: string
  onEdit: () => void
  onRestart: () => void
  /** Says a change out loud (the card's polite live region). */
  say: (text: string) => void
}

/** The routine: morning and evening tabs, swap any product, mark the ones she owns, the total, then add the rest
 *  to the bag or send the list on WhatsApp. */
export function QuizResult({ s, set, routine, data, shareUrl, Hn, titleRef, uid, onEdit, onRestart, say }: QuizResultProps) {
  const locale = useLocale()
  const t = useTranslations("f.qz")
  const tc = useTranslations("f.cart")
  const bag = useBag()
  const { addMany } = bag
  const settings = useSiteSettings()
  const [shareMode, setShareMode] = useState<"" | "copied" | "picked">("")
  const shareTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (shareTimer.current) clearTimeout(shareTimer.current) }, [])

  const chosen: Chosen[] = routine.flatMap((r: RoutineStep) => {
    const p = data.products[r.choices[(s.swaps[r.key] || 0) % r.choices.length]]
    return p ? [{ key: r.key, choices: r.choices, p }] : []
  })
  const visible = chosen.filter((c: Chosen) => (s.tab === "pm" ? c.key !== "sunscreen" : c.key !== "oil"))
  const buying = chosen.filter((c: Chosen) => !s.owned[c.key])
  const total = r2(buying.reduce((sum: number, c: Chosen) => sum + c.p.price, 0))
  const allIn = buying.length > 0 && buying.every((c: Chosen) => bag.inBag(c.p.h))
  const summary = t(`sum.${s.skin}`) + (s.sensitive ? t("sum.sensitive") : "") + t("sum.focus") + t(`cs.${s.concern}`) + "."
  const wa = (settings?.whatsapp || DEFAULT_WHATSAPP).replace(/\D/g, "")
  const lines = buying.map((c: Chosen, i: number) => `${i + 1}. ${t(`st.${c.key}`)}: ${isoPlus(fullName(c.p, locale), locale)} (${money(c.p.price, locale)})`)
  const waHref = `https://wa.me/${wa}?text=` + encodeURIComponent(t("waIntro") + "\n" + lines.join("\n") + "\n" + t("total") + ": " + money(total, locale))
  const freeText = !buying.length ? t("allOwned") : total >= FREE_AT ? t("freeYes") : t("toFree", { amount: money(FREE_AT - total, locale) })

  const setTab = (k: "am" | "pm") => set({ tab: k })
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    let k: "am" | "pm" | null = null
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") k = s.tab === "am" ? "pm" : "am"
    else if (e.key === "Home") k = "am"
    else if (e.key === "End") k = "pm"
    if (!k) return
    e.preventDefault()
    setTab(k)
    const to = k
    requestAnimationFrame(() => document.getElementById(`${uid}-tab-${to}`)?.focus())
  }
  const swap = (c: Chosen) => {
    const n = ((s.swaps[c.key] || 0) + 1) % c.choices.length
    const np = data.products[c.choices[n]]
    set((p: QuizState) => ({ swaps: { ...p.swaps, [c.key]: n } }))
    if (np) say(t("swapped", { step: t(`st.${c.key}`), name: fullName(np, locale) }))
  }
  const toggleOwned = (c: Chosen) => {
    const was = !!s.owned[c.key]
    set((p: QuizState) => {
      const owned = { ...p.owned }
      if (was) delete owned[c.key]
      else owned[c.key] = true
      return { owned }
    })
    say(t(was ? "backLive" : "ownedLive", { name: fullName(c.p, locale) }))
  }
  const addRoutine = () => {
    if (!buying.length) return
    if (allIn) {
      bag.open()
      return
    }
    addMany(buying.filter((c: Chosen) => !bag.inBag(c.p.h)).map((c: Chosen) => c.p), t("routineAdded"))
  }
  const flagShare = (mode: "copied" | "picked") => {
    setShareMode(mode)
    if (shareTimer.current) clearTimeout(shareTimer.current)
    shareTimer.current = setTimeout(() => setShareMode(""), 2600)
  }
  const shareFromResult = () => {
    copyText(shareUrl).then((ok: boolean) => {
      if (ok) flagShare("copied")
      else if (pickShareLink()) flagShare("picked")
    })
  }
  const shareLabel = shareMode === "copied" ? t("shareCopied") : shareMode === "picked" ? t("sharePicked") : t("shareFromResult")

  return (
    <>
      <Hn className="disp qz-res-title" tabIndex={-1} ref={titleRef}>{t("resTitle")}</Hn>
      <p className="qz-res-sum">{summary}<button type="button" className="lnk" onClick={onEdit}>{t("edit")}</button></p>
      <div className="qz-tabs" role="tablist" aria-label={t("tabsAria")} onKeyDown={onTabKey}>
        {(["am", "pm"] as const).map((k: "am" | "pm") => (
          <button type="button" key={k} id={`${uid}-tab-${k}`} className="qz-tab" role="tab" aria-selected={s.tab === k} aria-controls={`${uid}-panel`} tabIndex={s.tab === k ? 0 : -1} onClick={() => setTab(k)}>
            {t(k)}
          </button>
        ))}
      </div>
      <div className="qz-panel" id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${s.tab}`}>
        <ol className="qz-steps" role="list">
          {visible.map((c: Chosen, i: number) => {
            const owned = !!s.owned[c.key]
            const why = isoPlus(whyOf(c.p, locale), locale)
            const step = t(`st.${c.key}`)
            const pic = c.p.img || c.p.photos[0]
            return (
              <li key={c.key} className="qz-step" data-owned={owned}>
                <span className="qz-num" aria-hidden="true">{i + 1}</span>
                {pic ? <Image className={c.p.img ? "qz-thumb" : "qz-thumb cover"} src={pic} alt="" width={72} height={72} sizes="72px" unoptimized={isLocalImage(pic)} /> : <span className="qz-thumb" aria-hidden="true" />}
                <div className="qz-s-main">
                  <p className="qz-s-kind">{step}</p>
                  <p className="qz-s-name">
                    <Link href={`/product/${c.p.h}`}><BrandName product={c.p} locale={locale} /></Link>
                    {owned ? <span className="sr">{t("ownedSr")}</span> : null}
                  </p>
                  {why ? <p className="qz-s-why">{why}</p> : null}
                </div>
                <div className="qz-s-side">
                  <span className="qz-s-price">{money(c.p.price, locale)}</span>
                  <span className="qz-s-acts">
                    {c.choices.length > 1 ? <button type="button" aria-label={t("swapAria", { step })} onClick={() => swap(c)}>{t("swap")}</button> : null}
                    <button type="button" onClick={() => toggleOwned(c)}>{owned ? t("unOwned") : t("owned")}</button>
                  </span>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
      <div className="qz-total"><span>{t("total")}</span><span className="qz-total-v">{money(total, locale)}</span></div>
      <p className="qz-free">{freeText}</p>
      <div className="qz-res-acts">
        <Pill kind="ink" icon={allIn ? "check" : undefined} disabled={!buying.length} onClick={addRoutine}>
          {allIn ? <><span>{t("routineAdded")}</span><span className="sr">. {tc("view")}</span></> : t("addRoutine", { price: money(total, locale) })}
        </Pill>
        <Pill kind="line" icon="whatsapp" href={waHref}>{t("sendWa")}</Pill>
      </div>
      <p className="qz-restart">
        <button type="button" className="lnk" onClick={onRestart}>{t("restart")}</button>
        <button type="button" className="lnk" onClick={shareFromResult}><span aria-live="polite">{shareLabel}</span></button>
      </p>
    </>
  )
}
