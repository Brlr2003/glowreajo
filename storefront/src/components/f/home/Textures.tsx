"use client"

import Image from "next/image"
import { useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { cn } from "@/lib/cn"
import { money } from "@/lib/f/format"
import { HYD_DROPS, QUIZ_TITLE_ID, type Tile } from "./data"
import { scrollToEl, useCycle, useHold } from "./motion"
import { BrandFirst } from "./text"

const TX_WORDS = 4
const TX_MS = 2200
const SIZES: Record<Tile["k"], string> = {
  tall: "(max-width: 720px) 50vw, 480px",
  wide: "(max-width: 720px) 100vw, 600px",
  a: "(max-width: 720px) 50vw, 300px",
  b: "(max-width: 720px) 50vw, 300px",
  c: "(max-width: 720px) 50vw, 300px",
  d: "(max-width: 720px) 50vw, 300px",
}

/**
 * F's textures bento: the cherry lead with the rotating word, and six photos, each labeled with what it is for and
 * opening its product (the lips tile, the lips shelf). The hydration tile shows the essence's cutout standing on
 * the hydration blue with its water drops, since there is no lifestyle photo of it.
 */
export function Textures({ tiles }: { tiles: Tile[] }) {
  const locale = useLocale()
  const t = useTranslations("f.hm")
  const [w, setW] = useState(0)
  // The rotating word holds still under the pointer or keyboard focus, like the hero.
  const [isHeld, hold] = useHold(null)
  useCycle(TX_MS, () => !isHeld(), () => setW((i: number) => (i + 1) % TX_WORDS))
  const prev = (w + TX_WORDS - 1) % TX_WORDS
  return (
    <section className={`wrap sec hm-tx hm-${locale}`} data-tone="milk" aria-labelledby="hm-tx-t">
      <div className="hm-bento">
        <div className="hm-tx-lead" {...hold}>
          <div>
            <h2 className="disp hm-tx-ask" id="hm-tx-t">
              {t("txAsk")}
              <span className="sr">{t("txAll")}</span>
              <span className="hm-tx-words" aria-hidden="true">
                {[1, 2, 3, 4].map((n: number, i: number) => (
                  <span key={n} className="hm-tx-word" data-on={w === i} data-was={prev === i && w !== i}>{t(`txw${n}`)}</span>
                ))}
              </span>
            </h2>
            <p className="hm-tx-sub">{t("txSub")}</p>
          </div>
          <div className="hm-tx-ctas">
            <button type="button" className="pill pill-cta" onClick={() => scrollToEl("hm-best")}>{t("txCta")}</button>
            <button type="button" className="pill pill-line" onClick={() => scrollToEl(QUIZ_TITLE_ID)}>{t("buildRoutine")}</button>
          </div>
        </div>
        {tiles.map((tl: Tile) => {
          const price = tl.price != null ? money(tl.price, locale) : ""
          const kicker = t(`tx.${tl.k}.k`)
          const label = t(tl.label)
          const aria = kicker + ": " + label + (price ? t("sep") + price : "")
          return (
            <Link key={tl.k} className={cn("hm-tx-tile", `hm-tx-${tl.k}`, tl.cut && "hm-tx-cut")} href={tl.href} aria-label={aria}>
              {tl.cut ? (
                <>
                  <Image unoptimized className="hm-tx-drops" src={HYD_DROPS} alt="" width={620} height={620} sizes="(max-width: 720px) 50vw, 300px" />
                  <span className="hm-tx-ground" aria-hidden="true" />
                  <span className="hm-tx-bottle">
                    <Image unoptimized src={tl.cut} alt={t(`tx.${tl.k}.alt`)} fill sizes={SIZES[tl.k]} />
                  </span>
                </>
              ) : tl.src ? (
                <Image unoptimized src={tl.src} alt={t(`tx.${tl.k}.alt`)} fill sizes={SIZES[tl.k]} />
              ) : null}
              <span className="hm-tx-chip">
                <span className="hm-tx-chip-k">{kicker}</span>
                <span className="hm-tx-chip-p"><BrandFirst text={label} /></span>
                <span className="hm-tx-more">{price ? <span>{price}</span> : <span />}<span>{t("txShop")}</span></span>
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
