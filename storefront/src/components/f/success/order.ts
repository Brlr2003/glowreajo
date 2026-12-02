import type { CartItem } from "@/context/CartContext"
import type { PlaceOrderResult } from "@/lib/checkout-actions"
import { shippingFor } from "@/hooks/useBag"
import type { CoInfo } from "@/components/f/checkout/types"

/** The placed order travels to the confirmation page in sessionStorage under this key, as it always has. */
export const ORDER_KEY = "glowreajo-order"

export interface SavedLine {
  id: string
  handle: string
  title: string
  titleAr?: string
  titleEn?: string
  brand?: string
  variant?: string
  quantity: number
  price: number
  image?: string
  cutout?: string
}

/**
 * What placeOrder returns (id, displayId, total: saved as before) plus what F's confirmation page shows: the date,
 * the delivery details, the lines and the sums. Every extra is optional, so an order saved without them still shows.
 */
export interface SavedOrder extends PlaceOrderResult {
  date?: string
  customer?: CoInfo
  lines?: SavedLine[]
  subtotal?: number
  discount?: number
  code?: string
  shipping?: number
}

/** Saves the order for the confirmation page. Never throws: the order is placed whether or not storage works. */
export function saveOrder(order: PlaceOrderResult, items: CartItem[], info: CoInfo, promo: { code: string; discount: number } | null): void {
  try {
    const subtotal = items.reduce((s: number, i: CartItem) => s + i.price * i.quantity, 0)
    const discount = promo?.discount || 0
    const saved: SavedOrder = {
      ...order,
      date: new Date().toISOString(),
      customer: { ...info },
      lines: items.map((i: CartItem) => ({
        id: i.id, handle: i.handle, title: i.title, titleAr: i.titleAr, titleEn: i.titleEn, brand: i.brand,
        variant: i.variant, quantity: i.quantity, price: i.price, image: i.image, cutout: i.cutout,
      })),
      subtotal,
      discount,
      code: promo?.code,
      // The same rule placeOrder charged: free from 50 JOD after the discount, else 2 JOD Amman, 3 JOD elsewhere.
      shipping: shippingFor(subtotal - discount, info.city, false) ?? 0,
    }
    sessionStorage.setItem(ORDER_KEY, JSON.stringify(saved))
  } catch {
    // Storage is blocked: the confirmation page shows its general thanks instead.
  }
}

/** Reads the saved order and removes it, as the confirmation page always has. null when there is none. */
export function takeOrder(): SavedOrder | null {
  try {
    const raw = sessionStorage.getItem(ORDER_KEY)
    if (!raw) return null
    sessionStorage.removeItem(ORDER_KEY)
    const o = JSON.parse(raw)
    return o && typeof o === "object" && (o.displayId || o.id) ? (o as SavedOrder) : null
  } catch {
    return null
  }
}

/** A saved line's name in the page's language, like the bag's lineName. */
export function savedLineName(l: SavedLine, locale: string): string {
  return (locale === "ar" ? l.titleAr : l.titleEn) || l.title
}
