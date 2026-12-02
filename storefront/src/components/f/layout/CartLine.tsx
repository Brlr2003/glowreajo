"use client"

import Image from "next/image"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import type { CartItem } from "@/context/CartContext"
import { MAX_QTY, useBag } from "@/hooks/useBag"
import { Icon } from "@/components/f/ui/Icon"
import { Price } from "@/components/f/ui/Price"
import { Qty } from "@/components/f/ui/Qty"
import { plateCls } from "@/lib/f/format"
import { isLocalImage } from "@/lib/productImages"

/** One line of the bag: the cutout on a plate (or the photo filling it), brand, name, size, quantity, price, remove. */
export function CartLine({ item, index, onLeave }: { item: CartItem; index: number; onLeave: () => void }) {
  const t = useTranslations("f.cart")
  const bag = useBag()
  const name = bag.lineName(item)
  const full = item.brand ? `${item.brand} ${name}` : name
  const pic = item.cutout || item.image
  const href = item.handle ? `/product/${item.handle}` : null
  const max = Math.min(MAX_QTY, item.inventoryQuantity || MAX_QTY)
  const remove = () => {
    bag.remove(item.id)
    requestAnimationFrame(() => document.getElementById("cd-title")?.focus())
  }
  const plate = pic ? (
    <Image className={item.cutout ? "ph" : "ph cover"} src={pic} alt="" fill sizes="80px" unoptimized={isLocalImage(pic)} />
  ) : null
  return (
    <li className="cd-line">
      {href ? (
        <Link className={"cd-plate " + plateCls(index)} href={href} onClick={onLeave} tabIndex={-1} aria-hidden="true">{plate}</Link>
      ) : (
        <span className={"cd-plate " + plateCls(index)} aria-hidden="true">{plate}</span>
      )}
      <div className="cd-info">
        {item.brand ? <p className="cd-brand">{item.brand}</p> : null}
        {href ? (
          <Link className="cd-name" href={href} onClick={onLeave}><bdi>{name}</bdi></Link>
        ) : (
          <p className="cd-name"><bdi>{name}</bdi></p>
        )}
        {item.variant ? <p className="cd-var">{t("size")}: <bdi>{item.variant}</bdi></p> : null}
        <div className="cd-row">
          <Qty value={item.quantity} max={max} label={full} onChange={(n: number) => bag.setQty(item.id, n)} />
          <Price price={item.price} was={item.compareAtPrice} qty={item.quantity} />
        </div>
      </div>
      <button type="button" className="ib cd-x" aria-label={t("removeAria", { name: full })} onClick={remove}>
        <Icon name="trash" size={20} />
      </button>
    </li>
  )
}
