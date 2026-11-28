import { getTranslations } from "next-intl/server"
import { getCategories } from "@/lib/categories"
import { ShopPageClient } from "@/components/shop/ShopPageClient"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildBreadcrumbJsonLd } from "@/lib/seo/schemas"
import { localeUrl } from "@/lib/seo/metadata"
import { getStoreProducts, toCardProduct } from "@/lib/store-products"

export default async function ShopPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const [products, categories, tc] = await Promise.all([
    getStoreProducts("limit=200", locale).then((all: any[]) => all.map(toCardProduct)),
    getCategories(locale),
    getTranslations({ locale, namespace: "common" }),
  ])

  const breadcrumbItems = [
    { name: tc("home"), url: localeUrl(locale) },
    { name: tc("shop"), url: localeUrl(locale, "/shop") },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbItems)} />
      <ShopPageClient initialProducts={products} categories={categories} />
    </>
  )
}
