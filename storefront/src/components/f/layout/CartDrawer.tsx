"use client"

import { useRef } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import type { CartItem } from "@/context/CartContext"
import { useBag } from "@/hooks/useBag"
import { useDialog } from "@/hooks/useDialog"
import { Icon } from "@/components/f/ui/Icon"
import { Pill } from "@/components/f/ui/Pill"
import { Empty } from "@/components/f/ui/Bits"
import { FreeShip, PromoField } from "@/components/f/ui/BagBits"
import { items, money } from "@/lib/f/format"
import { CartLine } from "./CartLine"

function CartPanel() {
  const t = useTranslations("f.cart")
  const locale = useLocale()
  const bag = useBag()
  const ref = useRef<HTMLElement>(null)
  const close = bag.close
  useDialog(true, close, ref, { initial: "#cd-title" })
  return (
    <div className="ovl">
      <div className="scrim" aria-hidden="true" onClick={close} />
      <section className="cd" role="dialog" aria-modal="true" aria-labelledby="cd-title" ref={ref}>
        <div className="cd-head">
          <h2 className="disp cd-title" id="cd-title" tabIndex={-1}>
            {t("title")} {bag.count ? <span className="cd-n">{items(bag.count, locale)}</span> : null}
          </h2>
          <button type="button" className="ib" aria-label={t("close")} onClick={close}><Icon name="close" /></button>
        </div>
        {bag.empty ? (
          <div className="cd-body cd-empty">
            <Empty
              icon="bag"
              level={3}
              title={t("emptyTitle")}
              line={t("emptyLine")}
              action={<Pill kind="ink" href="/shop" onClick={close}>{t("emptyCta")}</Pill>}
            />
            <Link className="lnk cd-quiz" href="/routine" onClick={close}>{t("emptyQuiz")}</Link>
          </div>
        ) : (
          <>
            <div className="cd-body">
              <FreeShip />
              <ul className="cd-lines" role="list">
                {bag.lines.map((l: CartItem, i: number) => <CartLine key={l.id} item={l} index={i} onLeave={close} />)}
              </ul>
              <PromoField />
              <div className="cd-notes">
                <p><Icon name="truck" size={18} /><span>{t("shipNote")}</span></p>
                <p><Icon name="cash" size={18} /><span>{t("cod")}</span></p>
              </div>
            </div>
            <div className="cd-foot">
              <dl className="cd-sum">
                <div className={bag.discount ? "" : "cd-total"}><dt>{t("subtotal")}</dt><dd>{money(bag.subtotal, locale)}</dd></div>
                {bag.discount && bag.promo ? (
                  <div className="cd-disc"><dt>{t("discount", { code: bag.promo.code })}</dt><dd>{money(-bag.discount, locale)}</dd></div>
                ) : null}
                {bag.discount ? <div className="cd-total"><dt>{t("total")}</dt><dd>{money(bag.net, locale)}</dd></div> : null}
              </dl>
              <Pill kind="ink" block href="/checkout" iconEnd="arrow" onClick={close}>{t("checkout")}</Pill>
            </div>
          </>
        )}
      </section>
    </div>
  )
}

/**
 * The bag, from the inline end: lines on small plates with quantity and remove, the free delivery ring, the promo
 * field, the total and checkout. Focus moves in, Escape closes, the page behind is inert (see Shell).
 */
export function CartDrawer() {
  const bag = useBag()
  return bag.isOpen ? <CartPanel /> : null
}
