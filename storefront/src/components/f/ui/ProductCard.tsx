"use client"

import Image from "next/image"
import { memo, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { useSnapTrack } from "@/hooks/useSnapTrack"
import { L, plateCls } from "@/lib/f/format"
import { isLocalImage } from "@/lib/productImages"
import type { FProduct } from "@/lib/f/types"
import { AddBtn } from "./AddBtn"
import { Icon } from "./Icon"
import { Price } from "./Price"

const CARD_SHOTS = 4

interface ProductCardProps {
  product: FProduct
  /** Position in the list: picks the plate tint. */
  index?: number
  /** The first image loads eagerly when false (cards above the fold). */
  lazy?: boolean
  level?: 2 | 3 | 4
  /** Show F's one-line pitch when the product has one. */
  why?: boolean
  as?: "li" | "div"
  className?: string
}

/**
 * F's card: a plate holding a row of shots to swipe (the cutout on its tint, then store photos filling the plate),
 * dots, arrows for a mouse, the round add button, then brand, name and price. Every link goes to the product page.
 */
function ProductCardInner({ product: p, index = 0, lazy = true, level = 3, why, as = "li", className }: ProductCardProps) {
  const locale = useLocale()
  const t = useTranslations("f.ui")
  const shots = [
    ...(p.img ? [{ src: p.img, cut: true }] : []),
    ...p.photos.map((src: string) => ({ src, cut: false })),
  ].slice(0, CARD_SHOTS)
  const n = shots.length
  const track = useSnapTrack(n)
  const [warm, setWarm] = useState(false)
  const heat = () => { if (!warm) setWarm(true) }
  const go = (i: number) => { heat(); track.go((i + n) % n) }
  const name = L(p.name, locale)
  const full = `${p.brand} ${name}`
  const Tag = as
  const Hn = `h${level}` as "h2" | "h3" | "h4"
  return (
    <Tag className={"pc" + (className ? " " + className : "")}>
      <div className={"pc-plate " + plateCls(index)} onPointerEnter={heat} onFocusCapture={heat}>
        <Link className="pc-img" href={`/product/${p.h}`} tabIndex={-1} aria-hidden="true" draggable={false}>
          <div className="pc-track" ref={track.ref} onScroll={track.onScroll} tabIndex={-1}>
            {shots.map((s, i) => (
              <div key={s.src} className="pc-slide">
                <Image
                  className={s.cut ? "ph" : "ph cover"}
                  src={s.src}
                  alt=""
                  fill
                  sizes="(max-width: 720px) 50vw, 300px"
                  priority={i === 0 && !lazy}
                  loading={i === 0 ? (lazy ? "lazy" : undefined) : warm ? "eager" : "lazy"}
                  unoptimized={isLocalImage(s.src)}
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </Link>
        {n > 1 ? (
          <>
            <button type="button" className="pc-nav pc-prev" tabIndex={-1} aria-hidden="true" onClick={() => go(track.cur - 1)}><Icon name="back" size={18} /></button>
            <button type="button" className="pc-nav pc-next" tabIndex={-1} aria-hidden="true" onClick={() => go(track.cur + 1)}><Icon name="arrow" size={18} /></button>
            <div className="dots">
              <div className="dots-in">
                {shots.map((s, k) => (
                  <button key={s.src} type="button" className={track.cur === k ? "dot on" : "dot"} aria-pressed={track.cur === k} aria-label={t("photo", { i: k + 1, n, name: full })} onClick={() => go(k)}>
                    <span />
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : null}
        <AddBtn product={p} className="pc-add" />
      </div>
      <p className="pc-brand">{p.brand}</p>
      <Hn className="pc-name">
        <Link href={`/product/${p.h}`} dir="auto"><bdi>{name}</bdi></Link>
      </Hn>
      {why && p.why ? <p className="pc-why">{L(p.why, locale)}</p> : null}
      <Price price={p.price} was={p.was} className="pc-price" />
      {!p.inStock ? <p className="pc-out">{t("outOfStock")}</p> : null}
    </Tag>
  )
}

export const ProductCard = memo(ProductCardInner)

interface ProductGridProps {
  products: FProduct[]
  /** Cards from this index on load lazily (default 4). */
  lazyFrom?: number
  /** Offset for the plate tints when a grid continues another. */
  start?: number
  level?: 2 | 3 | 4
  why?: boolean
  label?: string
  className?: string
}

/** F's grid: 4 columns, 2 on phones. */
export function ProductGrid({ products, lazyFrom = 4, start = 0, level, why, label, className }: ProductGridProps) {
  return (
    <ul className={"pgrid" + (className ? " " + className : "")} role="list" aria-label={label}>
      {products.map((p: FProduct, i: number) => (
        <ProductCard key={p.h} product={p} index={start + i} lazy={i >= lazyFrom} level={level} why={why} />
      ))}
    </ul>
  )
}
