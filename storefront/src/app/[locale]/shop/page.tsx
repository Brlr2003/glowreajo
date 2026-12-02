import { getTranslations } from "next-intl/server"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildBreadcrumbJsonLd } from "@/lib/seo/schemas"
import { localeUrl } from "@/lib/seo/metadata"
import { getFCatalog } from "@/lib/f/data"
import { ShopView } from "@/components/f/shop/ShopView"

// All products (and ?q= search results). The server HTML lists every product; filters only hide cards.
export default async function ShopPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const [catalog, tc] = await Promise.all([
    getFCatalog(locale),
    getTranslations({ locale, namespace: "common" }),
  ])

  const breadcrumbItems = [
    { name: tc("home"), url: localeUrl(locale) },
    { name: tc("shop"), url: localeUrl(locale, "/shop") },
  ]

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbItems)} />
      <ShopView products={catalog.products} categories={catalog.categories} cat={null} />
    </>
  )
}
