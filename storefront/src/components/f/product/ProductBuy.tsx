"use client"

import { useEffect, useRef, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { MAX_QTY, useBag } from "@/hooks/useBag"
import { L, money } from "@/lib/f/format"
import type { FProduct, FVariant } from "@/lib/f/types"
import type { CartItem } from "@/context/CartContext"
import { Icon } from "@/components/f/ui/Icon"
import { Price } from "@/components/f/ui/Price"
import { Qty } from "@/components/f/ui/Qty"
import { FreeShip } from "@/components/f/ui/BagBits"
import { useMedia } from "@/components/f/shop/useMedia"
import { ProductBar, useInView } from "./ProductBar"
import { WaPill } from "./WaPill"
import { sizeOf, variantLabel } from "./text"

/**
 * The buying column under the name: size, price with the saving, F's pitch, sizes (each variant with its own price
 * and stock), quantity and the big add pill, WhatsApp (pre-order when sold out), delivery facts, and the phone bar.
 */
export function ProductBuy({ p, url }: { p: FProduct; url: string }) {
  const t = useTranslations("f")
  const locale = useLocale()
  const bag = useBag()
  const [vid, setVid] = useState(p.variantId)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const buyRef = useRef<HTMLDivElement>(null)
  const phone = useMedia("(max-width: 720px)")
  const buyIn = useInView(buyRef, "-96px 0px 0px 0px")
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  const hasV = p.variants.length > 1
  const v: FVariant | undefined = p.variants.find((x: FVariant) => x.id === vid) || p.variants[0]
  const price = v ? v.price : p.price
  // The compare-at price belongs to the default size (as in F).
  const was = v && v.was && (!hasV || v.id === p.variantId) ? v.was : null
  const save = was ? Math.round((was - price) * 100) / 100 : 0
  const pct = was ? Math.round((save / was) * 100) : 0
  const size = sizeOf(p, v, locale)
  const name = L(p.name, locale)
  const full = `${p.brand} ${name}`
  const soldOut = !v || !v.inStock
  const inBag = v ? bag.lines.reduce((n: number, l: CartItem) => (l.variantId === v.id ? n + l.quantity : n), 0) : 0
  const cap = v && v.stock != null ? Math.min(MAX_QTY, v.stock) : MAX_QTY
  const maxAdd = cap - inBag
  const qShown = Math.max(1, Math.min(qty, maxAdd > 0 ? maxAdd : 1))
  const blocked = soldOut || maxAdd <= 0
  const forMsg = `${full}${hasV ? ` ${size}` : ""}`

  const add = () => {
    if (blocked || !v) return
    bag.addProduct(p, qShown, v.id)
    setQty(1)
    setAdded(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 1800)
  }
  const addLabel = soldOut ? t("pd.soldOut") : added ? t("pd.added") : qShown > 1 ? t("pd.addN", { price: money(price * qShown, locale) }) : t("pd.add")

  return (
    <>
      {size ? <p className="pd-size">{t("cart.size")}: <bdi>{size}</bdi></p> : null}
      <div className="pd-pricing">
        <Price price={price} was={was} className="pd-price" />
        {save > 0 ? <p className="pd-save">{pct >= 1 ? t("pd.savePct", { amount: money(save, locale), pct }) : t("pd.save", { amount: money(save, locale) })}</p> : null}
      </div>
      {p.why ? (
        <p className="pd-why"><Icon name="heart" size={20} /><span><strong>{t("pd.why")}</strong> {L(p.why, locale)}</span></p>
      ) : null}
      {hasV ? (
        <div className="pd-vars" role="group" aria-labelledby="pd-vars-l">
          <p className="pd-lbl" id="pd-vars-l">{t("cart.size")}</p>
          <div className="pd-vrow">
            {p.variants.map((x: FVariant) => (
              <button type="button" key={x.id} className="pd-var" aria-pressed={x.id === v?.id} onClick={() => { setVid(x.id); setQty(1) }}>
                <span className="pd-var-s"><bdi>{variantLabel(x, locale)}</bdi></span>
                <span className="pd-var-p">{money(x.price, locale)}{x.inStock ? null : ` · ${t("pd.varOut")}`}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <div className="pd-buy" ref={buyRef}>
        {soldOut ? null : <Qty value={qShown} onChange={setQty} max={Math.max(1, maxAdd)} label={full} />}
        <button type="button" className={"pill pill-ink pd-add" + (added ? " is-added" : "")} aria-disabled={blocked} onClick={add}>
          <Icon name={added ? "check" : soldOut ? "clock" : "bag"} size={22} />
          <span>{addLabel}</span>
        </button>
      </div>
      {inBag ? (
        <p className="pd-inbag">
          <Icon name="check" size={18} />
          <span>{t("pd.inBag", { n: inBag })}</span>
          <button type="button" className="lnk pd-inbag-b" onClick={() => bag.open()}>{t("cart.view")}</button>
        </p>
      ) : null}
      {soldOut ? <p className="pd-soon">{t("pd.soldOutL")}</p> : maxAdd <= 0 ? <p className="pd-max">{t("pd.maxed", { max: cap })}</p> : null}
      {soldOut ? (
        <WaPill kind="ink" block className="pd-wa" msg={`${t("pd.preMsg", { name: forMsg, price: money(price, locale) })}\n\n${url}`}>{t("pd.preorder")}</WaPill>
      ) : (
        <WaPill block className="pd-wa" msg={`${t("pd.waMsg", { name: forMsg, price: money(price, locale) })}\n\n${url}`}>{t("pd.ask")}</WaPill>
      )}
      <div className="pd-facts">
        <FreeShip className="pd-fs" />
        <ul className="pd-fl" role="list">
          <li><Icon name="cash" size={22} /><span><strong>{t("ft.cod")}</strong>{t("pd.codL")}</span></li>
          <li><Icon name="truck" size={22} /><span><strong>{t("ft.delivery")}</strong>{t("pd.shipL")}</span></li>
        </ul>
      </div>
      <ProductBar show={phone && !buyIn} name={name} size={hasV ? size : ""} price={price} was={was} added={added} disabled={blocked} soldOut={soldOut} onAdd={add} />
    </>
  )
}
