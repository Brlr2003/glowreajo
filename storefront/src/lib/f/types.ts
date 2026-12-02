// Direction F's shapes for products and categories, made from Medusa data by lib/f/product.ts.

export type Lang = "ar" | "en"

/** A text in both languages (names stay right in the bag after a language switch). */
export interface Pair {
  ar: string
  en: string
}

export interface FVariant {
  id: string
  title: string
  size: string
  price: number
  was: number | null
  inStock: boolean
  /** Units left when the store tracks stock, else null. */
  stock: number | null
}

export interface FProduct {
  id: string
  /** The product handle, used in /product/<h>. */
  h: string
  name: Pair
  brand: string
  /** The default variant's price in JOD (the first variant in stock). */
  price: number
  was: number | null
  /** Main category handle (the store's own handle, as in /shop/<cat>). */
  cat: string | null
  cats: string[]
  size: string | null
  /** oily | dry | combination | sensitive | normal | all */
  skin: string[]
  /** acne | pores | hydration | calming | glow | aging | sun | eyes | lips */
  concerns: string[]
  /** The transparent cutout in /public/f/c (cropped so the product fills 94% of a square), or null when the product has none yet. */
  img: string | null
  /** Store photos, the admin's thumbnail first. */
  photos: string[]
  variants: FVariant[]
  /** The variant a card adds to the bag. */
  variantId: string
  inStock: boolean
  order: number
  /** F's one-line pitch, for its featured products. */
  why?: Pair
  /** F's featured id (p01 to p12, eqb). */
  featured?: string
}

export interface FCategory {
  id: string
  h: string
  name: Pair
  /** droplets | flask | pipette | layers | sun | leaf | package | sparkles, from Category Settings. */
  icon: string | null
  count: number
  description?: Pair
}
