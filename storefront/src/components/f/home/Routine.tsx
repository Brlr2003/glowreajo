"use client"

import Image from "next/image"
import { useRef, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { Pill } from "@/components/f/ui/Pill"
import { Price } from "@/components/f/ui/Price"
import { useBag } from "@/hooks/useBag"
import { cn } from "@/lib/cn"
import { L, money } from "@/lib/f/format"
import type { FProduct } from "@/lib/f/types"
import type { Step } from "./data"
import { keepInView, useCycle, useHold } from "./motion"
import { BrandName, fullName, isoPlus } from "./text"

const RS_MS = 2800

/**
 * F's routine, step by step: five real products (all in stock), each standing on its own texture, on pedestals
 * that rise step by step; the caption under them names the step, what it does and the product with its add button.
 * "Build one for your skin" opens the routine quiz page.
 */
export function Routine({ steps }: { steps: Step[] }) {
  const locale = useLocale()
  const t = useTranslations("f.hm")
  const tc = useTranslations("f.cart")
  const bag = useBag()
  const { addMany } = bag
  const [at, setAt] = useState(0)
  const [auto, setAuto] = useState(true)
  const railRef = useRef<HTMLOListElement>(null)
  const [isHeld, hold] = useHold(null)
  const n = steps.length
  useCycle(RS_MS, () => auto && !isHeld() && n > 1, () => {
    setAt((i: number) => (i + 1) % n)
    setTimeout(() => keepInView(railRef.current, '[data-on="true"]'), 80)
  })

  const total = steps.reduce((sum: number, x: Step) => sum + x.product.price, 0)
  const allIn = n > 0 && steps.every((x: Step) => bag.inBag(x.product.h))
  const addAll = () => {
    setAuto(false)
    if (allIn) {
      bag.open()
      return
    }
    addMany(steps.map((x: Step) => x.product).filter((p: FProduct) => !bag.inBag(p.h)), t("rsAddedAll"))
  }
  // F's line for its own pick; a stand-in gets its own pitch when it has one, else the step's general line.
  const what = (x: Step): string => (!x.swapped ? t(`rs.${x.k}.d`) : x.product.why ? L(x.product.why, locale) : t(`rs.${x.k}.g`))

  if (!n) return null
  return (
    <section className="wrap sec hm-rs" data-tone="milk" aria-labelledby="hm-rs-t" {...hold}>
      <div className="hm-rs-head">
        <div>
          <h2 className="disp h2" id="hm-rs-t">{t("rsTitle")}</h2>
          <p className="hm-rs-sub">{t("rsSub")}</p>
        </div>
        <div className="hm-rs-ctas">
          <button type="button" className="pill pill-cherry" onClick={addAll}>
            {allIn ? <>{t("rsAddedAll")}<span className="sr">. {tc("view")}</span></> : t("rsAddAll", { price: money(total, locale) })}
          </button>
          <Pill kind="line" href="/routine">{t("rsQuiz")}</Pill>
        </div>
      </div>
      <ol className="hm-rs-steps" role="list" aria-label={t("rsStepsAria")} ref={railRef}>
        {steps.map((x: Step, i: number) => {
          const on = i === at
          const name = t(`rs.${x.k}.n`)
          return (
            <li key={x.k} className={`hm-rs-st hm-rs-s${i + 1}`} data-on={on}>
              <button
                type="button"
                className="hm-rs-btn"
                aria-pressed={on}
                aria-label={t("rsStepOf", { n: i + 1, total: n }) + ": " + name}
                onClick={() => { setAt(i); setAuto(false) }}
              >
                <span className="hm-rs-stage" aria-hidden="true">
                  <Image unoptimized className="hm-rs-tex" src={x.tex} alt="" width={210} height={210} sizes="(max-width: 720px) 150px, 210px" />
                  {x.product.img ? <Image unoptimized className="hm-rs-prod" src={x.product.img} alt="" width={190} height={190} sizes="(max-width: 720px) 140px, 190px" /> : null}
                </span>
                <span className="hm-rs-ped">
                  <span className="hm-rs-num" aria-hidden="true">{i + 1}</span>
                  <span className="hm-rs-name">{name}</span>
                  <span className="hm-rs-when">{t(`rs.${x.k}.w`)}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      <div className="hm-rs-cap">
        {steps.map((x: Step, i: number) => {
          const on = i === at
          const p = x.product
          const full = fullName(p, locale)
          const there = bag.inBag(p.h)
          const add = () => {
            setAuto(false)
            if (there) bag.open()
            else bag.addProduct(p, 1)
          }
          return (
            <div key={x.k} className="hm-rs-cap-in" data-on={on} aria-hidden={!on}>
              <div>
                <p className="hm-rs-cap-k">{t("rsStepOf", { n: i + 1, total: n }) + ": " + t(`rs.${x.k}.n`)}</p>
                <p className="hm-rs-cap-what">{isoPlus(what(x), locale)}</p>
                <p className="hm-rs-cap-p"><Link href={`/product/${p.h}`}><BrandName product={p} locale={locale} /></Link></p>
              </div>
              <div className="hm-rs-cap-side">
                <Price price={p.price} className="hm-rs-cap-price" />
                <button
                  type="button"
                  className={cn("pill pill-ink pill-s", there && "hm-rs-in")}
                  aria-label={there ? t("rsInAria", { name: full }) : tc("addAria", { name: full })}
                  onClick={add}
                >
                  {there ? t("rsAdded") : t("rsAdd")}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
