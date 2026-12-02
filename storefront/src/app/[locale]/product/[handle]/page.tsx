import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/routing"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildProductJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo/schemas"
import { localizedProduct } from "@/lib/product-display"
import { localeUrl, metaDescription, pageMetadata } from "@/lib/seo/metadata"
import { getStoreProducts } from "@/lib/store-products"
import { getCategoryName } from "@/lib/categories"
import { getProductImages } from "@/lib/productImages"
import { getFCatalog } from "@/lib/f/data"
import { toFCategory, toFProduct } from "@/lib/f/product"
import { L, plateCls } from "@/lib/f/format"
import type { FCategory } from "@/lib/f/types"
import { Breadcrumb, type Crumb } from "@/components/f/ui/Page"
import { Icon } from "@/components/f/ui/Icon"
import { shopHref } from "@/components/f/shop/state"
import { parseFaq } from "@/components/f/shop/CategoryFaq"
import { DistLine, isDistBrand } from "@/components/f/product/DistLine"
import { ProductGallery, type Slide } from "@/components/f/product/ProductGallery"
import { ProductBuy } from "@/components/f/product/ProductBuy"
import { ProductTags } from "@/components/f/product/ProductTags"
import { ProductDetails } from "@/components/f/product/ProductDetails"
import { ProductFaq } from "@/components/f/product/ProductFaq"
import { ProductRelated, ProductRoutine } from "@/components/f/product/ProductMore"
import { relatedFor, routineFor, type RoutineStep } from "@/components/f/product/routine"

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

// A plate tint that stays the same for a product.
const tintOf = (h: string): number => Array.from(h).reduce((n: number, c: string) => n + c.charCodeAt(0), 0)

// F's product page: gallery and buying column, the details, questions, the rest of the routine and more like it.
// Everything a crawler reads is rendered here on the server; the buying column and gallery are client islands.
export default async function ProductPage(
  { params }: { params: Promise<{ handle: string; locale: string }> }
) {
  const { handle, locale } = await params
  const [product, catalog, tc, t] = await Promise.all([
    getProduct(handle, locale),
    getFCatalog(locale),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "f" }),
  ])

  if (!product) {
    notFound()
  }

  const p = toFProduct(product)
  const name = L(p.name, locale)
  const full = `${p.brand} ${name}`
  const url = localeUrl(locale, `/product/${product.handle}`)
  const category = product.categories?.[0]
  const cat: FCategory | null =
    catalog.categories.find((c: FCategory) => c.h === p.cat) || (category?.handle ? toFCategory(category, []) : null)

  const breadcrumbItems = [
    { name: tc("home"), url: localeUrl(locale) },
    { name: tc("shop"), url: localeUrl(locale, "/shop") },
    ...(category?.handle ? [{ name: getCategoryName(category, locale), url: localeUrl(locale, `/shop/${category.handle}`) }] : []),
    { name: localizedProduct(product, locale).title, url },
  ]
  const crumbs: Crumb[] = [
    { label: t("nav.home"), href: "/" },
    cat ? { label: L(cat.name, locale), href: `/shop/${cat.h}` } : { label: t("nav.shop"), href: "/shop" },
    { label: name },
  ]

  // The cutout on its plate first, then the store photos filling their frames.
  const photos = getProductImages(product, 8)
  const slides: Slide[] = [
    ...(p.img ? [{ src: p.img, cut: true, alt: full }] : []),
    ...photos.map((src: string, i: number) => ({
      src,
      cut: false,
      alt: !p.img && i === 0 ? full : t("pd.photoAlt", { name: full, i: i + 1 }),
    })),
  ]
  const steps = routineFor(p, catalog.products)
  const related = relatedFor(p, catalog.products, new Set(steps.map((x: RoutineStep) => x.p.h)))

  return (
    <>
      <JsonLd data={[buildProductJsonLd(product, locale), buildBreadcrumbJsonLd(breadcrumbItems)]} />
      <section className="pd-top" data-tone="milk" aria-labelledby="pd-title">
        <div className="wrap">
          <Breadcrumb items={crumbs} className="pd-crumbs" />
          <div className="pd-grid">
            <ProductGallery slides={slides} tone={plateCls(tintOf(p.h))} name={full} />
            <div className="pd-info">
              {p.brand ? (
                <Link className="pd-brand" href={shopHref({ brand: p.brand })} aria-label={t("pd.brandLink", { brand: p.brand })}>{p.brand}</Link>
              ) : null}
              {isDistBrand(p.brand) ? (
                <p className="pd-only"><Icon name="shield" size={18} /><span><DistLine /></span></p>
              ) : null}
              <h1 className="disp pd-h1" id="pd-title"><bdi>{name}</bdi></h1>
              <ProductBuy p={p} url={url} />
              <ProductTags p={p} />
              <ProductDetails product={product} />
            </div>
          </div>
        </div>
      </section>
      <ProductFaq p={p} store={parseFaq(product.metadata?.faq)} url={url} />
      <ProductRoutine p={p} steps={steps} />
      <ProductRelated list={related} cat={cat} />
    </>
  )
}
