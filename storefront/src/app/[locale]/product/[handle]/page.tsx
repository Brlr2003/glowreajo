import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { ProductPageClient } from "@/components/product/ProductPageClient"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildProductJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo/schemas"
import { localizedProduct } from "@/lib/product-display"
import { localeUrl, metaDescription, pageMetadata } from "@/lib/seo/metadata"
import { getStoreProducts } from "@/lib/store-products"
import { getCategoryName } from "@/lib/categories"

async function getProduct(handle: string, locale?: string) {
  const products = await getStoreProducts(`handle=${encodeURIComponent(handle)}`, locale)
  return products[0] || null
}

export async function generateMetadata(
  { params }: { params: Promise<{ handle: string; locale: string }> }
): Promise<Metadata> {
  const { handle, locale } = await params
  const [product, t] = await Promise.all([
    getProduct(handle, locale),
    getTranslations({ locale, namespace: "metadata" }),
  ])

  if (!product) {
    return { title: "Product Not Found" }
  }

  const { title, description } = localizedProduct(product, locale)
  const suffix = t("productSuffix")
  const summary = metaDescription(description, 155 - suffix.length - 1)
  const image = product.thumbnail || product.images?.[0]?.url

  return pageMetadata({
    locale,
    path: `/product/${product.handle}`,
    title,
    description: summary ? `${summary} ${suffix}` : suffix,
    siteName: t("siteName"),
    image: image ? { url: image, width: 800, height: 800, alt: title } : undefined,
  })
}

export default async function ProductPage(
  { params }: { params: Promise<{ handle: string; locale: string }> }
) {
  const { handle, locale } = await params
  const [product, tc] = await Promise.all([
    getProduct(handle, locale),
    getTranslations({ locale, namespace: "common" }),
  ])

  if (!product) {
    notFound()
  }

  const category = product.categories?.[0]
  const breadcrumbItems = [
    { name: tc("home"), url: localeUrl(locale) },
    { name: tc("shop"), url: localeUrl(locale, "/shop") },
    ...(category?.handle ? [{ name: getCategoryName(category, locale), url: localeUrl(locale, `/shop/${category.handle}`) }] : []),
    { name: localizedProduct(product, locale).title, url: localeUrl(locale, `/product/${product.handle}`) },
  ]

  return (
    <>
      <JsonLd data={[buildProductJsonLd(product, locale), buildBreadcrumbJsonLd(breadcrumbItems)]} />
      <ProductPageClient product={product} />
    </>
  )
}
