import { getStoreProducts, sortByStoreOrder, toCardProduct } from "@/lib/store-products"
import { getCategories } from "@/lib/categories"
import { toFCategory, toFProduct } from "./product"
import type { FCategory, FProduct } from "./types"

// Server-side catalog for direction F's pages: every product (the store has about 100) in F's shape, and the
// categories that have products, in the admin's order. Cached by medusaFetch's revalidate (5 minutes).

export interface FCatalog {
  products: FProduct[]
  categories: FCategory[]
}

export async function getFCatalog(locale: string): Promise<FCatalog> {
  const [raw, cats] = await Promise.all([getStoreProducts("limit=200", locale), getCategories(locale)])
  const products = sortByStoreOrder(raw.map(toCardProduct)).map(toFProduct)
  const categories = cats
    .filter((c: any) => !c.parent_category && !c.parent_category_id)
    .map((c: any) => toFCategory(c, products))
    .filter((c: FCategory) => c.count > 0)
  return { products, categories }
}

/** Products in stock first, keeping the store order inside each group. */
export function inStockFirst(products: FProduct[]): FProduct[] {
  return [...products.filter((p: FProduct) => p.inStock), ...products.filter((p: FProduct) => !p.inStock)]
}
