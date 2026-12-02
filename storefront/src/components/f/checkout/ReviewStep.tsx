"use client"

import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import type { CartItem } from "@/context/CartContext"
import { MAX_QTY, useBag } from "@/hooks/useBag"
import { Icon } from "@/components/f/ui/Icon"
import { Price } from "@/components/f/ui/Price"
import { Qty } from "@/components/f/ui/Qty"
import { money, plateCls } from "@/lib/f/format"
import { StepHead } from "./Bits"
import { LinePic } from "./LinePic"
import { scrollToEl } from "./dom"

interface ReviewLineProps {
  item: CartItem
  name: string
  index: number
  onQty: (n: number) => void
  onRemove: () => void
}

function ReviewLine({ item, name, index, onQty, onRemove }: ReviewLineProps) {
  const t = useTranslations("f")
  const locale = useLocale()
  const full = item.brand ? `${item.brand} ${name}` : name
  const href = item.handle ? `/product/${item.handle}` : null
  // The plus stops at the stock the line was added with, as before (and at F's 10 per line, like the bag).
  const max = Math.min(MAX_QTY, item.inventoryQuantity || MAX_QTY)
  const pic = <LinePic cutout={item.cutout} image={item.image} sizes="96px" priority={index < 2} />
  const plateCn = "co-rl-plate " + plateCls(index)
  return (
    <li className="co-rl">
      {href ? (
        <Link className={plateCn} href={href} tabIndex={-1} aria-hidden="true">{pic}</Link>
      ) : (
        <span className={plateCn} aria-hidden="true">{pic}</span>
      )}
      <div className="co-rl-info">
        {item.brand ? <p className="co-rl-b">{item.brand}</p> : null}
        {href ? (
          <Link className="co-rl-n" href={href}><bdi>{name}</bdi></Link>
        ) : (
          <p className="co-rl-n"><bdi>{name}</bdi></p>
        )}
        {item.variant ? <p className="co-rl-m">{t("cart.size")}: <bdi>{item.variant}</bdi></p> : null}
        {item.quantity > 1 ? <p className="co-rl-m">{t("co.unit", { price: money(item.price, locale) })}</p> : null}
        <div className="co-rl-row">
          <Qty value={item.quantity} max={max} label={full} onChange={onQty} />
          <Price price={item.price} was={item.compareAtPrice} qty={item.quantity} className="co-rl-tot" />
        </div>
      </div>
      <button type="button" className="co-rl-x" aria-label={t("cart.removeAria", { name: full })} onClick={onRemove}>
        <Icon name="trash" size={20} />
      </button>
    </li>
  )
}

/** Step 1: the bag's lines with quantity, price and remove. */
export function ReviewStep() {
  const t = useTranslations("f.co")
  const bag = useBag()
  // The removed line's button is gone: focus the step heading, or the empty bag's heading after the last line.
  const backToHead = () => {
    requestAnimationFrame(() => {
      const h = document.getElementById("co-step-h") || document.querySelector<HTMLElement>(".co-empty .empty-t")
      if (h) scrollToEl(h)
    })
  }
  return (
    <div className="co-card">
      <StepHead title={t("reviewTitle")} sub={t("reviewSub")} />
      <ul className="co-rlist" role="list">
        {bag.lines.map((l: CartItem, i: number) => (
          <ReviewLine
            key={l.id}
            item={l}
            name={bag.lineName(l)}
            index={i}
            onQty={(n: number) => bag.setQty(l.id, n)}
            onRemove={() => {
              bag.remove(l.id)
              backToHead()
            }}
          />
        ))}
      </ul>
    </div>
  )
}
