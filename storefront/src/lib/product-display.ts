// How a product is shown: shared by the product page and the SEO markup so both say the same thing.

/** The product's title and description in the page's language, in the same order ProductInfo shows them. */
export function localizedProduct(product: any, locale: string) {
  const meta = product.metadata || {}
  const title = locale === "ar" && meta.title_ar ? meta.title_ar : product.title
  const description = locale === "ar"
    ? meta.description_html_ar || meta.description_ar || product.description
    : meta.description_html || product.description
  return { title: String(title || ""), description: String(description || "") }
}

/** The variant the product page selects first: the first one in stock, else the first one. */
export function displayedVariant(product: any): any {
  const variants: any[] = product.variants || []
  const inStock = (v: any): boolean =>
    v?.manage_inventory === false || (v?.inventory_quantity !== 0 && v?.inventory_quantity !== null)
  return variants.find(inStock) || variants[0]
}
