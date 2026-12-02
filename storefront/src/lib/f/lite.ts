import type { FProduct, Pair } from "./types"

/** What every page's chrome needs about a product (search, menus): about 300 bytes each, sent once per page. */
export interface FLite {
  h: string
  name: Pair
  brand: string
  cats: string[]
  concerns: string[]
  skin: string[]
  price: number
  was: number | null
  img: string | null
  photo: string | null
  inStock: boolean
}

/** Runs on the server in app/[locale]/layout.tsx, so it lives outside the client context file. */
export function toLite(p: FProduct): FLite {
  return {
    h: p.h, name: p.name, brand: p.brand, cats: p.cats, concerns: p.concerns, skin: p.skin,
    price: p.price, was: p.was, img: p.img, photo: p.photos[0] || null, inStock: p.inStock,
  }
}
