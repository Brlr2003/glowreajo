"use client"

import { useState, type ReactNode } from "react"
import { useTranslations } from "next-intl"
import type { FProduct } from "@/lib/f/types"
import type { Brand } from "@/components/f/layout/search"
import { BANDS, CONCERNS, SKINS, bkey, inBand, passes, skinOk, toggled, type Filters, type Group } from "./state"

const TOP_BRANDS = 8

interface Opt {
  g: Group
  v: string
  label: string
  n: number
  on: boolean
  off: boolean
  latin: boolean
}

interface FiltersProps {
  f: Filters
  set: (f: Filters) => void
  /** The products the filters narrow (the page's products after the search). */
  base: FProduct[]
  brands: Brand[]
  /** Id prefix: the side panel and the sheet both show the groups. */
  idp: string
}

/**
 * Brand, skin type, concern, price and offers as toggle chips. Each count is how many products the chip would show
 * with the other groups as they are; a chip that would show none is dimmed.
 */
export function ShopFilters({ f, set, base, brands: all, idp }: FiltersProps) {
  const t = useTranslations("f")
  const [allBrands, setAllBrands] = useState(false)

  const count = (g: Group, test: (p: FProduct) => boolean): number =>
    base.reduce((n: number, p: FProduct) => (test(p) && passes(p, f, g) ? n + 1 : n), 0)
  const opt = (g: Group, v: string, label: string, test: (p: FProduct) => boolean, latin = false): Opt => {
    const on = g === "sale" ? f.sale : f[g].includes(v)
    const n = count(g, test)
    return { g, v, label, n, on, off: !on && n === 0, latin }
  }

  const per: Record<string, number> = {}
  base.forEach((p: FProduct) => { const k = bkey(p); if (k) per[k] = (per[k] || 0) + 1 })
  const brands = all
    .filter((b: Brand) => per[b.key] || f.brand.includes(b.key))
    .sort((a: Brand, b: Brand) => (per[b.key] || 0) - (per[a.key] || 0) || a.name.localeCompare(b.name))
  const brandOpts = brands
    .filter((b: Brand, i: number) => allBrands || i < TOP_BRANDS || f.brand.includes(b.key))
    .map((b: Brand) => opt("brand", b.key, b.name, (p: FProduct) => bkey(p) === b.key, true))
  const skinOpts = SKINS
    .filter((k: string) => f.skin.includes(k) || base.some((p: FProduct) => skinOk(p, k)))
    .map((k: string) => opt("skin", k, t(`skin.${k}`), (p: FProduct) => skinOk(p, k)))
  const concernOpts = CONCERNS
    .filter((k: string) => f.concern.includes(k) || base.some((p: FProduct) => p.concerns.includes(k)))
    .map((k: string) => opt("concern", k, t(`concern.${k}`), (p: FProduct) => p.concerns.includes(k)))
  const priceOpts = BANDS
    .filter((b: { k: string }) => f.price.includes(b.k) || base.some((p: FProduct) => inBand(p.price, b.k)))
    .map((b: { k: string }) => opt("price", b.k, t(`sh.band.${b.k}`), (p: FProduct) => inBand(p.price, b.k)))
  const saleOpts = f.sale || base.some((p: FProduct) => !!p.was) ? [opt("sale", "sale", t("sh.sale"), (p: FProduct) => !!p.was)] : []

  const group = (g: Group, title: string, opts: Opt[], hint?: string, after?: ReactNode) => {
    if (!opts.length) return null
    const hid = `${idp}-${g}`
    return (
      <div className="sh-g" key={g} role="group" aria-labelledby={hid}>
        <h3 className="sh-gh" id={hid}>{title}</h3>
        {hint ? <p className="sh-gn">{hint}</p> : null}
        <div className="chips">
          {opts.map((o: Opt) => (
            <button
              key={o.v}
              type="button"
              className={"chip " + (o.latin ? "sh-fc sh-fc-l" : "sh-fc") + (o.on ? " on" : "")}
              aria-pressed={o.on}
              aria-disabled={o.off || undefined}
              onClick={() => { if (!o.off) set(toggled(f, o.g, o.v)) }}
            >
              <span>{o.latin ? <bdi>{o.label}</bdi> : o.label}</span>
              <span className="chip-n">{o.n}</span>
            </button>
          ))}
        </div>
        {after || null}
      </div>
    )
  }

  const moreBtn = brands.length > TOP_BRANDS ? (
    <button type="button" className="lnk sh-gmore" aria-expanded={allBrands} onClick={() => setAllBrands(!allBrands)}>
      {allBrands ? t("sh.lessBrands") : t("sh.moreBrands", { n: brands.length })}
    </button>
  ) : null
  const groups = [
    group("brand", t("sh.g.brand"), brandOpts, undefined, moreBtn),
    group("skin", t("sh.g.skin"), skinOpts, t("sh.skinHint")),
    group("concern", t("sh.g.concern"), concernOpts),
    group("price", t("sh.g.price"), priceOpts),
    group("sale", t("sh.g.sale"), saleOpts),
  ].filter(Boolean)
  if (!groups.length) return <p className="sh-gn sh-none">{t("sh.noFilters")}</p>
  return <div className="sh-fl">{groups}</div>
}
