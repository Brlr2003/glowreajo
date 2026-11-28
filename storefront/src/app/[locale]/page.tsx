import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { HeroSection } from "@/components/home/HeroSection"
import { BrandsBar } from "@/components/home/BrandsBar"
import { FeaturedCategories } from "@/components/home/FeaturedCategories"
import { BestSellers } from "@/components/home/BestSellers"
import { ValueProps } from "@/components/home/ValueProps"
import { InstagramTestimonials } from "@/components/home/InstagramTestimonials"
import { RoutineBuilder } from "@/components/home/RoutineBuilder"
import { SocialProof } from "@/components/home/SocialProof"
import { JsonLd } from "@/components/seo/JsonLd"
import { buildStoreJsonLd, buildWebSiteJsonLd } from "@/lib/seo/schemas"
import { pageMetadata } from "@/lib/seo/metadata"
import { getSiteSettings } from "@/lib/site-settings"
import { getStoreProducts, sortByStoreOrder, toCardProduct } from "@/lib/store-products"
import { getCategories } from "@/lib/categories"
import { getTestimonials } from "@/lib/testimonials"
import { medusaFetch } from "@/lib/medusa-fetch"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "metadata" })
  return pageMetadata({
    locale,
    path: "",
    title: t("title"),
    description: t("description"),
    siteName: t("siteName"),
    absoluteTitle: true,
  })
}

async function getBrands(): Promise<string[]> {
  try {
    const data = await medusaFetch<{ brands: string[] }>("/store/brands")
    return data.brands || []
  } catch {
    return []
  }
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  // Fetched on the server so the products are in the HTML that crawlers and AI answer engines read.
  const [categories, brands, testimonials, bestSellers, settings] = await Promise.all([
    getCategories(locale),
    getBrands(),
    getTestimonials(locale),
    // The admin orders the whole catalog (metadata.sort_order), so sort all of it and take the top 8.
    // Same request as the shop page, so it comes from the same cache entry.
    getStoreProducts("limit=200", locale).then((all: any[]) => sortByStoreOrder(all).slice(0, 8).map(toCardProduct)),
    getSiteSettings(locale),
  ])

  return (
    <>
      <JsonLd data={[buildStoreJsonLd(locale, settings), buildWebSiteJsonLd()]} />
      <HeroSection />
      <BrandsBar brands={brands} />
      <FeaturedCategories categories={categories} />
      <BestSellers products={bestSellers} />
      <ValueProps />
      <InstagramTestimonials reviews={testimonials} />
      <RoutineBuilder />
      <SocialProof />
    </>
  )
}
