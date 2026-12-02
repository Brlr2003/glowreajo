"use client"

import { useLocale, useTranslations } from "next-intl"
import type { CartItem } from "@/context/CartContext"
import { useBag } from "@/hooks/useBag"
import { Icon } from "@/components/f/ui/Icon"
import { Pill } from "@/components/f/ui/Pill"
import { FreeShip, PromoField } from "@/components/f/ui/BagBits"
import { items, money, plateCls } from "@/lib/f/format"
import { LinePic } from "./LinePic"

function SumLine({ item, name, index }: { item: CartItem; name: string; index: number }) {
  const t = useTranslations("f.co")
  const locale = useLocale()
  return (
    <li className="co-sl">
      <span className={"co-sl-plate " + plateCls(index)}>
        <LinePic cutout={item.cutout} image={item.image} sizes="56px" />
      </span>
      <span className="co-sl-txt">
        {item.brand ? <span className="co-sl-b">{item.brand}</span> : null}
        <span className="co-sl-n"><bdi>{name}</bdi></span>
        <span className="co-sl-m">
          {item.variant ? <><bdi>{item.variant}</bdi>{t("sep")}</> : null}
          {t("qty", { n: item.quantity })}
        </span>
      </span>
      <span className="co-sl-p">{money(item.price * item.quantity, locale)}</span>
    </li>
  )
}

interface SummaryProps {
  city: string
  step: number
  open: boolean
  onToggle: () => void
  onNext: () => void
}

/**
 * The order summary: the lines (from step 2 on; step 1 shows them in the main card), the promo code, the free
 * delivery ring, subtotal, discount, delivery by city and the total. Beside the steps on desktop; a folding bar on
 * phones from step 2 on.
 */
export function Summary({ city, step, open, onToggle, onNext }: SummaryProps) {
  const t = useTranslations("f")
  const locale = useLocale()
  const bag = useBag()
  const fold = step > 0
  const ship = bag.shipping(city || undefined)
  const total = bag.total(city || undefined)
  const label = (
    <>
      <span className="co-sum-t">{t("co.summary")}</span>
      <span className="co-sum-n">{items(bag.count, locale)}</span>
    </>
  )
  const shipDt = city ? t("co.shipCity", { city: t(`city.${city}`) }) : t("co.shipping")
  const shipDd = ship === 0 ? t("co.shipFree") : ship != null ? money(ship, locale) : t("co.shipLater")
  return (
    <aside className={"co-sum" + (fold ? " is-fold" : "") + (open ? " is-open" : "")} id="co-sum" aria-labelledby="co-sum-h">
      {fold ? (
        <>
          <h2 className="co-sum-h co-sum-wide" id="co-sum-h">{label}</h2>
          <h2 className="co-sum-h co-sum-narrow">
            <button type="button" className="co-sum-tog" aria-expanded={open} aria-controls="co-sum-body" onClick={onToggle}>
              <span className="co-sum-lbl">{label}</span>
              <span className="co-sum-tot">{money(total, locale)}</span>
              <Icon name="chev-down" size={20} className="co-sum-chev" />
            </button>
          </h2>
        </>
      ) : (
        <h2 className="co-sum-h" id="co-sum-h">{label}</h2>
      )}
      <div className="co-sum-body" id="co-sum-body">
        {fold ? (
          <ul className="co-sl-list" role="list">
            {bag.lines.map((l: CartItem, i: number) => <SumLine key={l.id} item={l} name={bag.lineName(l)} index={i} />)}
          </ul>
        ) : null}
        <PromoField />
        <FreeShip />
        <dl className="co-tot">
          <div><dt>{t("cart.subtotal")}</dt><dd>{money(bag.subtotal, locale)}</dd></div>
          {bag.discount && bag.promo ? (
            <div className="co-tot-disc"><dt>{t("cart.discount", { code: bag.promo.code })}</dt><dd>{money(-bag.discount, locale)}</dd></div>
          ) : null}
          <div className={ship === 0 ? "co-tot-free" : undefined}><dt>{shipDt}</dt><dd>{shipDd}</dd></div>
          <div className="co-tot-all"><dt>{ship == null ? t("co.totalBefore") : t("cart.total")}</dt><dd>{money(total, locale)}</dd></div>
        </dl>
        <p className="co-sum-time"><Icon name="truck" size={18} /><span>{t("co.deliveryTime")}</span></p>
        {step === 0 ? <Pill kind="ink" block iconEnd="arrow" onClick={onNext}>{t("co.toDetails")}</Pill> : null}
      </div>
    </aside>
  )
}
