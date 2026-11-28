import { medusaFetch } from "./medusa-fetch"

// Server-side product queries shared by the pages (the browser uses medusa-client instead).
const PRODUCT_FIELDS =
  "*categories,*images,*tags,+metadata,+variants.inventory_quantity,*variants.options,*variants.options.option"

async function getJodRegionId(): Promise<string> {
  const data = await medusaFetch<{ regions: any[] }>("/store/regions")
  const region = data.regions.find((r: any) => r.currency_code === "jod") || data.regions[0]
  return region?.id || ""
}

/**
 * Products priced in JOD with everything the cards and product page need.
 * `query` holds extra Store API params, e.g. "handle=x" or "limit=200&category_id[]=pcat_1".
 * Returns [] when the backend is unreachable so pages still render.
 */
export async function getStoreProducts(query: string, locale?: string): Promise<any[]> {
  try {
    const regionId = await getJodRegionId()
    const data = await medusaFetch<{ products: any[] }>(
      `/store/products?region_id=${regionId}&fields=${PRODUCT_FIELDS}${query ? `&${query}` : ""}`,
      { locale }
    )
    return data.products || []
  } catch {
    return []
  }
}

/** The order the admin sets with metadata.sort_order (unset ones go last). */
export function sortByStoreOrder(products: any[]): any[] {
  return [...products].sort(
    (a: any, b: any) => Number(a.metadata?.sort_order ?? 999999) - Number(b.metadata?.sort_order ?? 999999)
  )
}

// Long texts only a product's own page shows; lists don't need them in the browser.
const PAGE_ONLY_METADATA = ["description_ar", "description_html", "description_html_ar", "ingredients", "ingredients_ar", "how_to_use", "how_to_use_ar", "faq"]

/** A product for cards and shop filters, without its long texts (about 2 KB less per product). */
export function toCardProduct(product: any): any {
  const { description, ...rest } = product
  const metadata = { ...(product.metadata || {}) }
  for (const key of PAGE_ONLY_METADATA) delete metadata[key]
  return { ...rest, metadata }
}
