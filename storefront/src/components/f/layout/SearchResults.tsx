"use client"

import Image from "next/image"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import type { FLite } from "@/context/FCatalogContext"
import { Chip } from "@/components/f/ui/Pill"
import { Icon } from "@/components/f/ui/Icon"
import { L, money, plateCls } from "@/lib/f/format"
import { catIcon } from "@/lib/f/icons"
import { isLocalImage } from "@/lib/productImages"
import type { FCategory } from "@/lib/f/types"
import type { Brand } from "./search"

const QUICK_CONCERNS = ["hydration", "calming", "acne", "pores", "glow", "sun"]

/** Before she types (and after a search with no result): brands and skin needs to start from. */
export function QuickPicks({ brands, onPick }: { brands: Brand[]; onPick: (text: string) => void }) {
  const t = useTranslations("f")
  return (
    <>
      <div className="so-group">
        <p className="so-h" id="so-brands">{t("search.brands")}</p>
        <div className="chips" role="group" aria-labelledby="so-brands">
          {brands.slice(0, 6).map((b: Brand) => <Chip key={b.key} onClick={() => onPick(b.name)}>{b.name}</Chip>)}
        </div>
      </div>
      <div className="so-group">
        <p className="so-h" id="so-concerns">{t("search.concerns")}</p>
        <div className="chips" role="group" aria-labelledby="so-concerns">
          {QUICK_CONCERNS.map((k: string) => <Chip key={k} onClick={() => onPick(t(`concern.${k}`))}>{t(`concern.${k}`)}</Chip>)}
        </div>
      </div>
    </>
  )
}

interface ResultsProps {
  cats: FCategory[]
  results: FLite[]
  categories: FCategory[]
  onLeave: () => void
  onAll: () => void
}

/** Matching categories as chips, then up to eight products, then "see all in the shop". */
export function Results({ cats, results, categories, onLeave, onAll }: ResultsProps) {
  const t = useTranslations("f.search")
  const locale = useLocale()
  const catName = (p: FLite): string => {
    const c = categories.find((x: FCategory) => p.cats.includes(x.h))
    return c ? L(c.name, locale) : ""
  }
  return (
    <>
      {cats.length ? (
        <div className="so-group">
          <p className="so-h">{t("cats")}</p>
          <div className="chips">
            {cats.map((c: FCategory) => (
              <Chip key={c.h} href={`/shop/${c.h}`} onClick={onLeave} icon={catIcon(c)} count={c.count}>{L(c.name, locale)}</Chip>
            ))}
          </div>
        </div>
      ) : null}
      {results.length ? (
        <div className="so-group">
          <p className="so-h">{t("results")}</p>
          <ul className="so-list" role="list">
            {results.slice(0, 8).map((p: FLite, i: number) => {
              const pic = p.img || p.photo
              const cn = catName(p)
              return (
                <li key={p.h}>
                  <Link className="so-row" href={`/product/${p.h}`} onClick={onLeave}>
                    <span className={"so-plate " + plateCls(i)}>
                      {pic ? <Image className={p.img ? "ph" : "ph cover"} src={pic} alt="" fill sizes="60px" unoptimized={isLocalImage(pic)} /> : null}
                    </span>
                    <span className="so-txt">
                      <span className="so-name"><bdi>{L(p.name, locale)}</bdi></span>
                      <span className="so-meta">{p.brand}{cn ? " · " + cn : ""}</span>
                    </span>
                    <span className="so-price">{money(p.price, locale)}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
          <button type="button" className="pill pill-line pill-s so-all" onClick={onAll}>
            {t("all", { n: results.length })}
            <Icon name="arrow" size={18} />
          </button>
        </div>
      ) : null}
    </>
  )
}
