import { medusaFetch } from "@/lib/medusa-fetch"
import { getCategories, getCategoryName } from "@/lib/categories"
import { getSiteSettings } from "@/lib/site-settings"
import { getAllBlogPosts } from "@/lib/blog"
import { cleanBrand } from "@/lib/brand"
import { localeUrl } from "@/lib/seo/metadata"

// /llms.txt: a plain summary of the store for AI answer engines, in the llmstxt.org layout:
// H1, a blockquote summary, free text without headings, then H2 sections that are link lists.
// Arabic first because most customers search in Arabic; English follows.
export const revalidate = 3600

async function getBrands(): Promise<string[]> {
  try {
    const data = await medusaFetch<{ brands: string[] }>("/store/brands", { revalidate: 3600 })
    const seen = new Set<string>()
    return (data.brands || []).map(cleanBrand).filter((brand: string) => {
      const key = brand.toLowerCase()
      if (!brand || seen.has(key)) return false
      seen.add(key)
      return true
    })
  } catch {
    return []
  }
}

const link = (name: string, url: string, note?: string): string => `- [${name}](${url})${note ? `: ${note}` : ""}`

export async function GET() {
  const [categories, brands, postsAr, postsEn, settings] = await Promise.all([
    getCategories("ar"),
    getBrands(),
    getAllBlogPosts("ar", 3600),
    getAllBlogPosts("en", 3600),
    getSiteSettings("en"),
  ])
  const whatsapp = (settings?.whatsapp || "").replace(/\D/g, "")
  const instagram = settings?.instagram_url || "https://www.instagram.com/glowreajo"

  const lines = [
    "# Glowrea (غلوريا)",
    "",
    "> غلوريا متجر أونلاين في الأردن لمنتجات العناية بالبشرة الكورية الأصلية 100%، مع التوصيل لكل المحافظات خلال 1-5 أيام عمل والدفع عند الاستلام.",
    "> Glowrea is an online store in Jordan for 100% authentic Korean skincare, delivering to every city in Jordan within 1-5 business days with cash on delivery.",
    "> كان اسم المتجر سابقاً غلو ريجو (GlowReaJo). Formerly known as GlowReaJo.",
    "",
    "**الطلب والتوصيل**",
    "",
    "- الدفع عند الاستلام فقط، بدون دفع إلكتروني.",
    "- التوصيل خلال 1-5 أيام عمل لكل مدن الأردن.",
    "- رسوم التوصيل: عمّان 2 دينار، باقي المحافظات 3 دنانير، ومجاني إذا كان مجموع الطلب بعد الخصم 50 دينار أو أكثر.",
    "- كل المنتجات أصلية ومستوردة مباشرة من كوريا.",
    "- نصيحة شخصية للعناية بالبشرة على الواتساب.",
    "- الأسعار بالدينار الأردني (JOD).",
    "",
    "**Ordering and delivery**",
    "",
    "- Payment: cash on delivery only, no online payment.",
    "- Delivery: 1-5 business days anywhere in Jordan.",
    "- Delivery fee: Amman 2 JOD, other cities 3 JOD, free when the order total after discounts is 50 JOD or more.",
    "- Every product is authentic and sourced directly from Korea.",
    "- Personal skincare advice on WhatsApp.",
    "- Prices are in Jordanian dinars (JOD).",
    "",
    ...(brands.length ? [`**العلامات التجارية / Brands:** ${brands.join(", ")}`, ""] : []),
    "## الأقسام",
    "",
    link("كل المنتجات", localeUrl("ar", "/shop")),
    ...categories.map((cat: any) => link(getCategoryName(cat, "ar"), localeUrl("ar", `/shop/${cat.handle}`))),
    "",
    "## Shop by category",
    "",
    link("All products", localeUrl("en", "/shop")),
    ...categories.map((cat: any) => link(cat.name, localeUrl("en", `/shop/${cat.handle}`))),
    "",
    "## أدلة العناية بالبشرة",
    "",
    ...postsAr.map((post: any) => link(post.title, localeUrl("ar", `/blog/${post.slug}`))),
    "",
    "## Skincare guides",
    "",
    ...postsEn.map((post: any) => link(post.title, localeUrl("en", `/blog/${post.slug}`))),
    "",
    "## تواصل / Contact",
    "",
    link("الأسئلة الشائعة", localeUrl("ar", "/faq"), "الدفع والتوصيل والإرجاع"),
    link("FAQ", localeUrl("en", "/faq"), "payment, delivery and returns"),
    link("من نحن", localeUrl("ar", "/about")),
    link("About us", localeUrl("en", "/about")),
    link("Instagram", instagram),
    ...(whatsapp ? [link("WhatsApp", `https://wa.me/${whatsapp}`, "للطلب أو لاستشارة عن البشرة / to order or ask for skincare advice")] : []),
    "",
  ]

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
