"use client"

import { useCallback } from "react"
import { useLocale, useTranslations } from "next-intl"
import { useCart, type CartItem } from "@/context/CartContext"
import { useToast } from "@/context/ToastContext"
import { validatePromoCode } from "@/lib/promo"
import { L } from "@/lib/f/format"
import type { FProduct } from "@/lib/f/types"

// Direction F's view of the bag: the store's CartContext plus F's sums. Delivery is free when the subtotal after
// the discount is 50 JOD or more, else 2 JOD in Amman and 3 JOD elsewhere (the same rule as lib/checkout-actions).
export const FREE_AT = 50
export const MAX_QTY = 10

export function shippingFor(net: number, city: string | undefined, empty: boolean): number | null {
  if (empty || net >= FREE_AT) return 0
  if (!city) return null
  return city === "amman" ? 2 : 3
}

/** The bag line for a product's variant (its default variant unless one is given), or null when it can't be bought. */
function toLine(p: FProduct, qty: number, variantId: string | undefined, locale: string): CartItem | null {
  const v = p.variants.find((x) => x.id === (variantId || p.variantId)) || p.variants[0]
  if (!v || !v.inStock) return null
  return {
    id: v.id, variantId: v.id, productId: p.id, handle: p.h,
    title: L(p.name, locale), titleAr: p.name.ar, titleEn: p.name.en,
    variant: p.variants.length > 1 ? v.size || v.title : "",
    price: v.price, quantity: Math.min(qty, MAX_QTY), image: p.photos[0], cutout: p.img || undefined,
    brand: p.brand, compareAtPrice: v.was ?? undefined, inventoryQuantity: v.stock ?? undefined,
  }
}

export function useBag() {
  const cart = useCart()
  const locale = useLocale()
  const t = useTranslations("f")
  const { addToast } = useToast()
  const empty = cart.items.length === 0
  const subtotal = cart.totalPrice
  const discount = Math.min(cart.promo?.discount || 0, subtotal)
  const net = subtotal - discount

  const addProduct = useCallback(
    (p: FProduct, qty: number = 1, variantId?: string) => {
      const item = toLine(p, qty, variantId, locale)
      if (!item) return
      cart.addItem(item)
      addToast({ message: t("cart.added", { name: L(p.name, locale) }), type: "success", image: p.img || p.photos[0] })
    },
    [cart, locale, t, addToast]
  )

  /** Several products at once (one of each, default variant) with a single toast, e.g. "add the whole routine". */
  const addMany = useCallback(
    (products: FProduct[], message: string) => {
      const added = products.filter((p: FProduct) => {
        const item = toLine(p, 1, undefined, locale)
        if (item) cart.addItem(item)
        return !!item
      })
      if (added.length) addToast({ message, type: "success", image: added[0].img || added[0].photos[0] })
    },
    [cart, locale, addToast]
  )

  const applyCode = useCallback(
    async (code: string): Promise<{ ok: boolean; error?: string }> => {
      const clean = code.trim().toUpperCase()
      if (!clean) return { ok: false, error: t("cart.promoEmpty") }
      try {
        const r = await validatePromoCode(clean, subtotal)
        if (r.valid && r.discount !== undefined) {
          cart.applyPromo({ code: clean, discount: r.discount, type: r.type || "percentage", value: r.value || 0 })
          return { ok: true }
        }
        // The backend's messages are English only ("Invalid or expired promo code"), so the store says it in the page's language.
        return { ok: false, error: t("cart.promoInvalid") }
      } catch {
        return { ok: false, error: t("cart.promoInvalid") }
      }
    },
    [cart, subtotal, t]
  )

  return {
    lines: cart.items,
    count: cart.totalItems,
    empty,
    subtotal,
    discount,
    net,
    promo: cart.promo,
    freeAt: FREE_AT,
    freeLeft: Math.max(0, FREE_AT - net),
    shipping: (city?: string) => shippingFor(net, city, empty),
    total: (city?: string) => net + (shippingFor(net, city, empty) ?? 0),
    lineName: (item: CartItem) => (locale === "ar" ? item.titleAr : item.titleEn) || item.title,
    inBag: (handle: string) => cart.items.some((i) => i.handle === handle),
    addProduct,
    addMany,
    setQty: cart.updateQuantity,
    remove: cart.removeItem,
    clear: cart.clearCart,
    applyCode,
    clearCode: cart.removePromo,
    open: () => cart.setDrawerOpen(true),
    close: () => cart.setDrawerOpen(false),
    isOpen: cart.isDrawerOpen,
  }
}
