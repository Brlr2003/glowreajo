import Image from "next/image"
import { isLocalImage } from "@/lib/productImages"

interface LinePicProps {
  cutout?: string
  image?: string
  sizes: string
  priority?: boolean
}

/** A bag line's picture inside its plate: the cutout standing on the tint, or the store photo filling the plate. */
export function LinePic({ cutout, image, sizes, priority }: LinePicProps) {
  const pic = cutout || image
  if (!pic) return null
  return <Image className={cutout ? "ph" : "ph cover"} src={pic} alt="" fill sizes={sizes} priority={priority} unoptimized={isLocalImage(pic)} />
}
