"use client"

import type { ChangeEvent, RefObject } from "react"
import { useLocale, useTranslations } from "next-intl"
import { items } from "@/lib/f/format"
import { Icon } from "@/components/f/ui/Icon"
import { SORTS, type Filters, type Group, type Sort } from "./state"

interface BarProps {
  shown: number
  nOn: number
  sort: Sort
  sheetOpen: boolean
  onSort: (s: Sort) => void
  onSheet: () => void
}

/** The count, the filter button (tablets and phones) and the sort menu. */
export function ShopBar({ shown, nOn, sort, sheetOpen, onSort, onSheet }: BarProps) {
  const t = useTranslations("f.sh")
  const locale = useLocale()
  return (
    <div className="sh-bar">
      <p className="sh-n" id="sh-n" tabIndex={-1} aria-live="polite">{items(shown, locale)}</p>
      <button type="button" className="pill pill-line pill-s sh-fbtn" aria-haspopup="dialog" aria-expanded={sheetOpen} aria-label={nOn ? t("filtersOn", { n: nOn }) : t("filters")} onClick={onSheet}>
        <Icon name="filter" size={18} />
        <span>{t("filters")}</span>
        {nOn ? <span className="sh-fn" aria-hidden="true">{nOn}</span> : null}
      </button>
      <div className="sh-sort">
        <label className="sh-sort-l" htmlFor="sh-sort">{t("sortLabel")}</label>
        <div className="sel sh-sel">
          <Icon name="sort" size={18} className="sh-sort-ic" />
          <select id="sh-sort" className="inp" value={sort} onChange={(e: ChangeEvent<HTMLSelectElement>) => onSort(e.currentTarget.value as Sort)}>
            {SORTS.map((k: Sort) => <option key={k} value={k}>{t(`sort.${k}`)}</option>)}
          </select>
          <Icon name="chev-down" size={20} className="sel-ic" />
        </div>
      </div>
    </div>
  )
}

export interface Active {
  g: Group
  v: string
  label: string
  latin?: boolean
}

/** The chosen filters in the order of the groups, with their labels. */
export function activeList(f: Filters, brandName: (k: string) => string, t: (key: string) => string): Active[] {
  const out: Active[] = []
  f.brand.forEach((k: string) => out.push({ g: "brand", v: k, label: brandName(k), latin: true }))
  f.skin.forEach((k: string) => out.push({ g: "skin", v: k, label: t(`skin.${k}`) }))
  f.concern.forEach((k: string) => out.push({ g: "concern", v: k, label: t(`concern.${k}`) }))
  f.price.forEach((k: string) => out.push({ g: "price", v: k, label: t(`sh.band.${k}`) }))
  if (f.sale) out.push({ g: "sale", v: "sale", label: t("sh.sale") })
  return out
}

interface ActiveRowProps {
  list: Active[]
  rowRef: RefObject<HTMLDivElement | null>
  onRemove: (i: number, a: Active) => void
  onClear: () => void
}

/** Each chosen filter as a chip that removes it, and "clear all" when there are two or more. */
export function ActiveRow({ list, rowRef, onRemove, onClear }: ActiveRowProps) {
  const t = useTranslations("f.sh")
  if (!list.length) return null
  return (
    <div className="sh-act" ref={rowRef} role="group" aria-label={t("active")}>
      {list.map((a: Active, i: number) => (
        <button type="button" key={`${a.g}:${a.v}`} className="chip on sh-ac" aria-label={t("remove", { name: a.label })} onClick={() => onRemove(i, a)}>
          <span>{a.latin ? <bdi>{a.label}</bdi> : a.label}</span>
          <Icon name="close" size={16} />
        </button>
      ))}
      {list.length > 1 ? <button type="button" className="lnk sh-clear" onClick={onClear}>{t("clearAll")}</button> : null}
    </div>
  )
}
