import { getProductImage } from "./demo-images"

/** Tiny tinted SVG shown while product images load. */
export const IMAGE_BLUR_PLACEHOLDER =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjZjVmMGViIi8+PC9zdmc+"

/**
 * Product photos in display order: the thumbnail chosen in the admin first,
 * then the rest by rank, without duplicates. Falls back to the placeholder.
 */
export function getProductImages(product: any, max = 6): string[] {
  const ranked = [...(product?.images || [])]
    .sort((a: any, b: any) => (a?.rank ?? 0) - (b?.rank ?? 0))
    .map((img: any) => img?.url)
  const urls = Array.from(new Set([product?.thumbnail, ...ranked].filter(Boolean))) as string[]
  return urls.length ? urls.slice(0, max) : [getProductImage(product?.handle || "")]
}

/**
 * Images that skip the Next image optimizer: the site's own files (product cutouts in /f/c, F's photos in /f/site,
 * the logo), which are already small WebP or SVG files that Cloudflare caches, and a local backend in development.
 * Store photos from the backend still go through the optimizer to be resized.
 */
export function isLocalImage(src: string): boolean {
  return src.startsWith("/") || src.startsWith("http://localhost")
}
