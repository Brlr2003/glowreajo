import type { FCategory, FProduct, FVariant } from "./types"
import { FEATURED } from "./featured"
import { CUTOUTS } from "./cutouts"
import { getCompareAtPrice } from "@/lib/compareAtPrice"
import { extractVariantSize } from "@/lib/variantSize"
import { getProductImages } from "@/lib/productImages"

// Medusa product -> F product. The same rules the F prototype's catalog used (its tools/prep_catalog.py and
// post_catalog.py): tidy brand names, skin types and concerns from metadata, brand prefix off the name.

const BRAND: Record<string, string> = {
  "DR.ALTHEA": "Dr.Althea", "BOF-Beauty Of Joseon": "Beauty of Joseon", ANUA: "Anua", "SOME BY MI": "Some By Mi",
  ISNTREE: "Isntree", EQQUALBERRY: "Eqqualberry", CILIMAX: "Cilimax", "DR.MELAXIN": "Dr.Melaxin", MEDICUBE: "Medicube",
  NUMBUZIN: "Numbuzin", APRILSKIN: "Aprilskin", "HARUHARU WONDER": "Haruharu Wonder", "KSECRET SEOUL 1988": "KSECRET Seoul 1988",
  "LA Vie JAD": "La Vie JAD", "La Vie JAD": "La Vie JAD", LANEIGE: "Laneige",
}
const SKIN: Record<string, string> = {
  sensitive: "sensitive", combination: "combination", dry: "dry", normal: "normal", oily: "oily",
  "all skin types": "all", dehydrated: "dry",
}
const CONCERN: Record<string, string> = {
  acne: "acne", congisted: "acne", "blemish-prone": "acne", "acne-prone": "acne", pores: "pores",
  dehydration: "hydration", dehydraion: "hydration", hydration: "hydration",
  irritation: "calming", "calming irritation": "calming", soothing: "calming", redness: "calming",
  "dark spots": "glow", brightening: "glow", "anti-aging": "aging", wrinkles: "aging",
  "sun protection": "sun", "puffy under eyes bag": "eyes", lips: "lips",
}
const ALIASES: Record<string, string[]> = {
  "I Am Sorry For My Skin": ["imsorryformyskin"], "Beauty of Joseon": ["boj", "beautyofjoseon"],
  "KSECRET Seoul 1988": ["seoul1988", "ksecret"], "Haruharu Wonder": ["haruharu"], "La Vie JAD": ["laviejad"],
}

const norm = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, "")
const listOf = (v: unknown): string[] => String(v ?? "").split(",").map((x: string) => x.trim().toLowerCase()).filter(Boolean)

/** "COSRX Low pH Good Morning Gel Cleanser" -> "Low pH Good Morning Gel Cleanser" (the card shows the brand above). */
export function stripBrand(name: string, brand: string): string {
  const aliases = new Set([norm(brand), ...(ALIASES[brand] || [])])
  const toks = name.split(" ")
  let latin = 0
  while (latin < toks.length && norm(toks[latin])) latin++
  for (let k = Math.min(7, latin, toks.length - 1); k > 0; k--) {
    if (aliases.has(norm(toks.slice(0, k).join(" ")))) {
      const rest = toks.slice(k).join(" ").replace(/^[,\-: ]+/, "").trim()
      return rest && /^[\x00-\x7F]/.test(rest) ? rest[0].toUpperCase() + rest.slice(1) : rest
    }
  }
  return name
}

function inStock(v: any): boolean {
  return v?.manage_inventory === false || v?.allow_backorder === true || (Number(v?.inventory_quantity) || 0) > 0
}

function toVariant(product: any, v: any): FVariant {
  const price = Number(v?.calculated_price?.calculated_amount) || 0
  return {
    id: String(v?.id || ""),
    title: String(v?.title || ""),
    size: extractVariantSize(product, v),
    price,
    was: getCompareAtPrice(price, product?.metadata),
    inStock: inStock(v),
    stock: v?.manage_inventory === false ? null : Number(v?.inventory_quantity) || 0,
  }
}

export function toFProduct(p: any): FProduct {
  const m = p?.metadata || {}
  const h = String(p?.handle || "")
  const title = String(p?.title || "")
  const brand = BRAND[m.brand] || m.brand || title.split(" ")[0] || ""
  const variants = (p?.variants || []).map((v: any) => toVariant(p, v))
  const first = variants.find((v: FVariant) => v.inStock) || variants[0]
  const featured = FEATURED[h]
  const concerns = new Set([...listOf(m.concerns), ...listOf(m.skin_type)].map((x: string) => CONCERN[x]).filter(Boolean))
  return {
    id: String(p?.id || ""),
    h,
    name: featured?.name || { en: stripBrand(title, brand), ar: stripBrand(String(m.title_ar || title), brand) },
    brand,
    price: first?.price || 0,
    was: first?.was ?? null,
    cat: p?.categories?.[0]?.handle || null,
    cats: (p?.categories || []).map((c: any) => String(c.handle)),
    size: (typeof m.size === "string" && m.size.trim()) || null,
    skin: Array.from(new Set(listOf(m.skin_type).map((x: string) => SKIN[x]).filter(Boolean))).sort(),
    concerns: Array.from(concerns).sort(),
    img: CUTOUTS.has(h) ? `/f/c/${h}.webp` : null,
    photos: getProductImages(p, 3),
    variants,
    variantId: first?.id || "",
    inStock: variants.some((v: FVariant) => v.inStock),
    order: Number.isFinite(Number(m.sort_order)) ? Number(m.sort_order) : 999,
    ...(featured?.why ? { why: featured.why } : {}),
    ...(featured ? { featured: featured.fid } : {}),
  }
}

export function toFCategory(c: any, products: FProduct[]): FCategory {
  const meta = c?.metadata || {}
  const desc = meta.description || c?.description
  return {
    id: String(c?.id || ""),
    h: String(c?.handle || ""),
    name: { en: String(c?.name || ""), ar: String(meta.name_ar || c?.name || "") },
    icon: meta.icon || null,
    count: products.filter((p: FProduct) => p.cats.includes(c?.handle)).length,
    ...(desc ? { description: { en: String(desc), ar: String(meta.description_ar || desc) } } : {}),
  }
}
