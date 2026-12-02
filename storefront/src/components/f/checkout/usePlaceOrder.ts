"use client"

import { useRef, useState } from "react"
import { useCart, type CartItem } from "@/context/CartContext"
import { useBag } from "@/hooks/useBag"
import { useRouter } from "@/i18n/routing"
import { placeOrder } from "@/lib/checkout-actions"
import { saveOrder } from "@/components/f/success/order"
import type { CoInfo } from "./types"

export interface PlaceError {
  key: "errOrder" | "errStock"
  /** The product that ran out (errStock), in the page's language when it is still in the bag. */
  name?: string
}

// placeOrder throws `"<title>" is out of stock or has insufficient quantity...` when Medusa refuses a line for stock;
// anything else gets F's general message (the store's own messages are English and technical).
function toPlaceError(err: unknown, items: CartItem[], nameOf: (i: CartItem) => string): PlaceError {
  const msg = err instanceof Error ? err.message : ""
  const m = /^"(.+)" is out of stock/.exec(msg)
  if (!m) return { key: "errOrder" }
  const item = items.find((i: CartItem) => i.title === m[1])
  return { key: "errStock", name: item ? nameOf(item) : m[1] }
}

/**
 * Places the order exactly as the store always has: placeOrder (lib/checkout-actions) with the bag's lines, the
 * details, the promo code and its discount. Then it saves the order for the confirmation page (sessionStorage key
 * glowreajo-order), empties the bag and opens /order/success. A second click while placing does nothing.
 */
export function usePlaceOrder(info: CoInfo) {
  const router = useRouter()
  const { items, promo, clearCart } = useCart()
  const { lineName } = useBag()
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState<PlaceError | null>(null)
  const busy = useRef(false)

  const place = async () => {
    if (busy.current) return
    busy.current = true
    setError(null)
    setPlacing(true)
    try {
      const order = await placeOrder(items, info, promo?.code, promo?.discount)
      saveOrder(order, items, info, promo)
      clearCart()
      router.push("/order/success")
    } catch (err: unknown) {
      console.error("[checkout] The order was not placed:", err)
      setError(toPlaceError(err, items, lineName))
      setPlacing(false)
      busy.current = false
    }
  }

  return { placing, error, place, clearError: () => setError(null) }
}
