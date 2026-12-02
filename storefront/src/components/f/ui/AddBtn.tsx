"use client"

import { useLocale, useTranslations } from "next-intl"
import { useBag } from "@/hooks/useBag"
import { L } from "@/lib/f/format"
import type { FProduct } from "@/lib/f/types"
import { Icon } from "./Icon"

interface AddBtnProps {
  product: FProduct
  qty?: number
  variantId?: string
  /** "pc-add" on a card plate, "add-btn" elsewhere (the default). */
  className?: string
  size?: number
}

/** F's round add button: a plus, then a check while the product is in the bag. Out of stock: disabled. */
export function AddBtn({ product, qty = 1, variantId, className = "add-btn", size = 22 }: AddBtnProps) {
  const bag = useBag()
  const locale = useLocale()
  const t = useTranslations("f")
  const inBag = bag.inBag(product.h)
  const name = `${product.brand} ${L(product.name, locale)}`
  if (!product.inStock) {
    return (
      <button type="button" className={className} disabled aria-label={t("ui.soldOut", { name })} style={{ opacity: 0.45, cursor: "not-allowed" }}>
        <Icon name="clock" size={size} />
      </button>
    )
  }
  return (
    <button
      type="button"
      className={className + (inBag ? " on" : "")}
      aria-label={t(inBag ? "cart.inAria" : "cart.addAria", { name })}
      onClick={() => bag.addProduct(product, qty, variantId)}
    >
      <Icon name={inBag ? "check" : "plus"} size={size} />
    </button>
  )
}
