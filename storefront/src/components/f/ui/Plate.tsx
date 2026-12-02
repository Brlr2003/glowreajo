import Image from "next/image"
import type { ReactNode } from "react"
import { plateCls } from "@/lib/f/format"
import { isLocalImage } from "@/lib/productImages"
import type { FProduct } from "@/lib/f/types"

interface PlateProps {
  product?: FProduct
  /** Plate tint by position (pl1 to pl4 in turn), or a fixed tone 1 to 4. */
  index?: number
  tone?: 1 | 2 | 3 | 4
  /** Show the first store photo filling the plate instead of the cutout. */
  cover?: boolean
  src?: string
  alt?: string
  sizes?: string
  priority?: boolean
  className?: string
  children?: ReactNode
}

/**
 * F's tinted plate: the transparent cutout standing on it, or a store photo filling it (cover). Products without a
 * cutout fall back to their photo filling the plate, so a photo is never boxed on a mismatched tint.
 */
export function Plate({ product, index = 0, tone, cover, src, alt, sizes = "(max-width: 720px) 50vw, 300px", priority, className, children }: PlateProps) {
  const useCover = !!cover || (!src && !!product && !product.img)
  const pic = src || (product ? (useCover ? product.photos[0] : product.img) : null)
  const label = alt ?? (product ? `${product.brand} ${product.name.en}` : "")
  return (
    <div className={`plate ${tone ? "pl" + tone : plateCls(index)}${className ? " " + className : ""}`}>
      {pic ? (
        <Image className={useCover ? "ph cover" : "ph"} src={pic} alt={label} fill sizes={sizes} priority={priority} unoptimized={isLocalImage(pic)} />
      ) : null}
      {children}
    </div>
  )
}
