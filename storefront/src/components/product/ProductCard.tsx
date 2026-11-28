"use client"

import { memo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Link } from "@/i18n/routing"
import { ShoppingBag, Check, ZoomIn } from "lucide-react"
import { useTranslations, useLocale } from "next-intl"
import { useCart } from "@/context/CartContext"
import { useToast } from "@/context/ToastContext"
import { Badge } from "@/components/ui/Badge"
import { formatPrice } from "@/lib/formatPrice"
import { getCompareAtPrice } from "@/lib/compareAtPrice"
import { getProductImage } from "@/lib/demo-images"
import { getProductImages, isLocalImage } from "@/lib/productImages"
import { ImageZoomModal } from "./ImageZoomModal"
import { CardImageCarousel } from "./CardImageCarousel"
import { extractVariantSize } from "@/lib/variantSize"

interface ProductCardProps {
  product: any
}

export const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
  const [added, setAdded] = useState(false)
  const [zoomOpen, setZoomOpen] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const tc = useTranslations("common")
  const t = useTranslations("product")
  const locale = useLocale()
  const { addItem } = useCart()
  const { addToast } = useToast()

  const variants: any[] = product.variants || []
  const hasMultipleVariants = variants.length > 1
  const variantPrices = variants.map((v: any) => {
    return v?.calculated_price?.calculated_amount
      ?? v?.prices?.find((p: any) => p.currency_code === "jod")?.amount
      ?? 0
  }).filter((p: number) => p > 0)
  const minPrice = variantPrices.length ? Math.min(...variantPrices) : 0
  const maxPrice = variantPrices.length ? Math.max(...variantPrices) : 0
  const variant = variants[0]
  const priceAmount = minPrice || (variant?.calculated_price?.calculated_amount ?? 0)
  const compareAtPrice = getCompareAtPrice(priceAmount, product.metadata)
  const title = locale === "ar" && (product.metadata as any)?.title_ar ? (product.metadata as any).title_ar : product.title
  const brand = (product.metadata as any)?.brand || ""
  const size = extractVariantSize(product, variant)
  const images = getProductImages(product)
  const imgSrc = images[0]
  const zoomSrc = images[activeImage] || imgSrc
  const allOutOfStock = variants.length > 0 && variants.every((v: any) => {
    const managed = v?.manage_inventory !== false
    const qty = v?.inventory_quantity
    return managed && (qty === 0 || qty === null)
  })
  const isOutOfStock = allOutOfStock
  const productHref = `/product/${product.handle}`

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isOutOfStock) return
    if (hasMultipleVariants) {
      window.location.href = `/${locale}${productHref}`
      return
    }

    addItem({
      id: variant?.id || product.id,
      variantId: variant?.id || product.id,
      productId: product.id,
      handle: product.handle,
      title: product.title,
      variant: variant?.title || "",
      price: priceAmount,
      quantity: 1,
      image: imgSrc,
      brand,
      compareAtPrice: compareAtPrice ?? undefined,
      inventoryQuantity: variant?.inventory_quantity ?? undefined,
    })

    addToast({
      message: t("addedToCart", { product: product.title }),
      type: "success",
    })

    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <>
      <motion.div
        className="group flex flex-col h-full rounded-2xl bg-surface shadow-soft overflow-hidden transition-shadow hover:shadow-card"
        whileHover={{ y: -4 }}
      >
        <div className="relative aspect-square bg-gradient-to-br from-primary/5 to-secondary/5 overflow-hidden">
          <CardImageCarousel
            images={images}
            alt={title}
            href={productHref}
            fallbackSrc={getProductImage(product.handle)}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            onIndexChange={setActiveImage}
          />
          <div className="pointer-events-none absolute top-3 start-3 flex flex-wrap gap-1.5">
            {isOutOfStock && <Badge variant="sale">{tc("outOfStock")}</Badge>}
            {product.tags?.map((tag: any) => (
              <Badge key={tag.id} variant="bestseller">{tag.value}</Badge>
            ))}
          </div>
          {/* Mouse and trackpad only: on touch screens a tap on the photo opens the product page. */}
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            aria-label={t("zoomImage")}
            className="absolute top-3 end-3 z-10 hidden h-8 w-8 items-center justify-center rounded-full bg-white/80 text-text-primary opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity shadow-soft hover:bg-white pointer-fine:flex"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col flex-1 p-4">
          {brand && (
            <Link
              href={`/shop?brand=${encodeURIComponent(brand)}`}
              className="text-xs font-medium text-text-muted uppercase tracking-wide mb-1 hover:text-primary transition-colors w-fit"
            >
              {brand}
            </Link>
          )}
          <Link href={productHref} className="block">
            <h3 className="font-medium text-text-primary text-sm leading-snug line-clamp-2 group-hover:text-primary transition-colors">
              {title}
            </h3>
          </Link>
          {size && !hasMultipleVariants && (
            <p className="mt-1 text-xs text-text-muted">{size}</p>
          )}
          {hasMultipleVariants && (
            <p className="mt-1 text-xs text-text-muted">
              {variants.map((v: any) => extractVariantSize(product, v)).filter(Boolean).join(" · ")}
            </p>
          )}
          <div className="mt-auto pt-3 flex items-center justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading text-lg font-bold text-primary">
                {priceAmount
                  ? hasMultipleVariants && minPrice !== maxPrice
                    ? t("fromPrice", { price: formatPrice(minPrice, locale) })
                    : formatPrice(priceAmount, locale)
                  : "N/A"}
              </span>
              {compareAtPrice && !hasMultipleVariants && (
                <span className="text-xs text-text-muted line-through">
                  {formatPrice(compareAtPrice, locale)}
                </span>
              )}
            </div>
            <motion.button
              onClick={handleAddToCart}
              whileTap={isOutOfStock ? undefined : { scale: 0.9 }}
              disabled={isOutOfStock}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                isOutOfStock
                  ? "bg-border/30 text-text-muted cursor-not-allowed"
                  : added
                    ? "bg-success text-white"
                    : "bg-primary/10 text-primary hover:bg-primary hover:text-white"
              }`}
            >
              <AnimatePresence mode="wait">
                {added ? (
                  <motion.div key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                    <Check className="h-5 w-5" />
                  </motion.div>
                ) : (
                  <motion.div key="bag" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                    <ShoppingBag className="h-5 w-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </motion.div>
      <ImageZoomModal
        src={zoomSrc}
        alt={title}
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        unoptimized={isLocalImage(zoomSrc)}
      />
    </>
  )
})
