"use client"

import { useTranslations } from "next-intl"
import { MAX_QTY } from "@/hooks/useBag"
import { Icon } from "./Icon"

interface QtyProps {
  value: number
  onChange: (n: number) => void
  min?: number
  max?: number
  /** The product name, for the group's accessible name. */
  label?: string
  className?: string
}

/** Minus, the number, plus. The ends are aria-disabled (not disabled) so focus never drops. */
export function Qty({ value, onChange, min = 1, max = MAX_QTY, label, className }: QtyProps) {
  const t = useTranslations("f.ui")
  const v = value || 1
  const step = (n: number) => {
    if (n < min || n > max || n === v) return
    onChange(n)
  }
  return (
    <div className={"qty" + (className ? " " + className : "")} role="group" aria-label={label ? t("qty", { name: label }) : t("qtyBare")}>
      <button type="button" className="qty-b" aria-label={t("qtyMinus")} aria-disabled={v <= min} onClick={() => step(v - 1)}><Icon name="minus" size={18} /></button>
      <span className="qty-v" aria-live="polite">{v}</span>
      <button type="button" className="qty-b" aria-label={t("qtyPlus")} aria-disabled={v >= max} onClick={() => step(v + 1)}><Icon name="plus" size={18} /></button>
    </div>
  )
}
