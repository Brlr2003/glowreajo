import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { getCategoryByHandle, getCategoryName, getCategoryDescription } from "@/lib/categories"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildBreadcrumbJsonLd, buildCollectionJsonLd } from "@/lib/seo/schemas"
import { localeUrl, metaDescription, pageMetadata } from "@/lib/seo/metadata"
import { getFCatalog } from "@/lib/f/data"
import type { FProduct } from "@/lib/f/types"
import { ShopView } from "@/components/f/shop/ShopView"
import { CategoryFaq, parseFaq } from "@/components/f/shop/CategoryFaq"

export async function generateMetadata(
  { params }: { params: Promise<{ category: string; locale: string }> }
): Promise<Metadata> {
  const { category: handle, locale } = await params
  const [cat, t] = await Promise.all([
    getCategoryByHandle(handle, locale),
    getTranslations({ locale, namespace: "metadata" }),
  ])

  if (!cat) return { title: "Category Not Found" }

  const name = getCategoryName(cat, locale)
  const description = metaDescription(getCategoryDescription(cat, locale)) || t("categoryDescription", { name })

  return pageMetadata({
    locale,
    path: `/shop/${cat.handle}`,
    title: t("categoryTitle", { name }),
    description,
    siteName: t("siteName"),
  })
}

// One category: its products (all of them in the HTML), its description from Category Settings under the title,
// and its FAQ with FAQPage markup.
export default async function CategoryPage(
  { params }: { params: Promise<{ category: string; locale: string }> }
) {
  const { category: handle, locale } = await params
  const [cat, catalog, tc, tm] = await Promise.all([
    getCategoryByHandle(handle, locale),
    getFCatalog(locale),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "metadata" }),
  ])

  if (!cat) notFound()

  const catName = getCategoryName(cat, locale)
  const catDesc = getCategoryDescription(cat, locale)
  const path = `/shop/${cat.handle}`
  const count = catalog.products.filter((p: FProduct) => p.cats.includes(cat.handle)).length

  const breadcrumbItems = [
    { name: tc("home"), url: localeUrl(locale) },
    { name: tc("shop"), url: localeUrl(locale, "/shop") },
    { name: catName, url: localeUrl(locale, path) },
  ]

  const collection = buildCollectionJsonLd(
    catName,
    metaDescription(catDesc) || tm("categoryDescription", { name: catName }),
    path,
    count,
    locale
  )

  return (
    <>
      <JsonLd data={[collection, buildBreadcrumbJsonLd(breadcrumbItems)]} />
      <ShopView
        products={catalog.products}
        categories={catalog.categories}
        cat={{ h: cat.handle, name: catName, icon: cat.metadata?.icon || null }}
        catSub={catDesc || undefined}
        faq={<CategoryFaq faq={(locale === "ar" && parseFaq(cat.metadata?.faq_ar).length ? parseFaq(cat.metadata?.faq_ar) : parseFaq(cat.metadata?.faq))} name={catName} />}
      />
    </>
  )
}
