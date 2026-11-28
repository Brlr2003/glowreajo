import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { getCategoryByHandle, getCategories, getCategoryName, getCategoryDescription } from "@/lib/categories"
import { ShopPageClient } from "@/components/shop/ShopPageClient"
import { CategoryFaq } from "@/components/shop/CategoryFaq"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildBreadcrumbJsonLd, buildCollectionJsonLd } from "@/lib/seo/schemas"
import { localeUrl, metaDescription, pageMetadata } from "@/lib/seo/metadata"
import { getStoreProducts, toCardProduct } from "@/lib/store-products"

function getProductsByCategory(categoryId: string, locale?: string) {
  return getStoreProducts(`limit=200&category_id[]=${categoryId}`, locale).then((all: any[]) => all.map(toCardProduct))
}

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

export default async function CategoryPage(
  { params }: { params: Promise<{ category: string; locale: string }> }
) {
  const { category: handle, locale } = await params
  const [cat, allCategories, tc, tm] = await Promise.all([
    getCategoryByHandle(handle, locale),
    getCategories(locale),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "metadata" }),
  ])

  if (!cat) notFound()

  const products = await getProductsByCategory(cat.id, locale)
  const catName = getCategoryName(cat, locale)
  const catDesc = getCategoryDescription(cat, locale)
  const path = `/shop/${cat.handle}`

  const breadcrumbItems = [
    { name: tc("home"), url: localeUrl(locale) },
    { name: tc("shop"), url: localeUrl(locale, "/shop") },
    { name: catName, url: localeUrl(locale, path) },
  ]

  const clientBreadcrumb = [
    { label: tc("home"), href: "/" },
    { label: tc("shop"), href: "/shop" },
    { label: catName },
  ]

  const collection = buildCollectionJsonLd(
    catName,
    metaDescription(catDesc) || tm("categoryDescription", { name: catName }),
    path,
    products.length,
    locale
  )

  return (
    <>
      <JsonLd data={[collection, buildBreadcrumbJsonLd(breadcrumbItems)]} />
      <ShopPageClient
        initialProducts={products}
        categories={allCategories}
        title={catName}
        subtitle={catDesc || tm("categoryDescription", { name: catName })}
        breadcrumbItems={clientBreadcrumb}
        hideCategoryFilter
      />
      <CategoryFaq category={cat} />
    </>
  )
}
