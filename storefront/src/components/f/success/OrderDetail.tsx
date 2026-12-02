"use client"

import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { useSiteSettings } from "@/context/SiteSettingsContext"
import { Icon } from "@/components/f/ui/Icon"
import { Pill } from "@/components/f/ui/Pill"
import { LinePic } from "@/components/f/checkout/LinePic"
import { showPhone } from "@/components/f/checkout/digits"
import { CITIES } from "@/components/f/checkout/types"
import { items, money, plateCls } from "@/lib/f/format"
import { savedLineName, type SavedLine, type SavedOrder } from "./order"

function OrderLine({ line, index }: { line: SavedLine; index: number }) {
  const t = useTranslations("f.os")
  const locale = useLocale()
  const name = savedLineName(line, locale)
  const href = line.handle ? `/product/${line.handle}` : null
  const pic = <LinePic cutout={line.cutout} image={line.image} sizes="72px" />
  const plateCn = "os-plate " + plateCls(index)
  return (
    <li className="os-line">
      {href ? (
        <Link className={plateCn} href={href} tabIndex={-1} aria-hidden="true">{pic}</Link>
      ) : (
        <span className={plateCn} aria-hidden="true">{pic}</span>
      )}
      <div className="os-line-txt">
        {line.brand ? <p className="os-line-b">{line.brand}</p> : null}
        {href ? <Link className="os-line-n" href={href}><bdi>{name}</bdi></Link> : <p className="os-line-n"><bdi>{name}</bdi></p>}
        <p className="os-line-m">
          {line.variant ? <><bdi>{line.variant}</bdi>{t("sep")}</> : null}
          {t("qty", { n: line.quantity })}
        </p>
      </div>
      <p className="os-line-p">{money(line.price * line.quantity, locale)}</p>
    </li>
  )
}

/**
 * The placed order: its products and sums, the amount to pay on delivery, where it goes, and WhatsApp with the
 * order number ready. Parts the saved order does not carry are left out.
 */
export function OrderDetail({ order, num }: { order: SavedOrder; num: string }) {
  const t = useTranslations("f")
  const locale = useLocale()
  const site = useSiteSettings()
  const lines = order.lines || []
  const cust = order.customer
  const cityName = cust?.city && CITIES.includes(cust.city) ? t(`city.${cust.city}`) : ""
  const count = lines.reduce((s: number, l: SavedLine) => s + l.quantity, 0)
  const subtotal = order.subtotal ?? lines.reduce((s: number, l: SavedLine) => s + l.price * l.quantity, 0)
  const ship = Number(order.shipping) || 0
  const name = cust ? `${cust.firstName} ${cust.lastName}`.trim() : ""
  const wa = site?.whatsapp ? `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(t("os.waMsg", { id: num }))}` : ""
  return (
    <div className="os-grid">
      {lines.length ? (
        <div className="os-card">
          <h2 className="disp os-h2" id="os-items-h">{t("os.itemsTitle")} <span className="os-h2-n">{items(count, locale)}</span></h2>
          <ul className="os-lines" role="list">
            {lines.map((l: SavedLine, i: number) => <OrderLine key={l.id + "|" + i} line={l} index={i} />)}
          </ul>
          <dl className="os-tot">
            <div><dt>{t("cart.subtotal")}</dt><dd>{money(subtotal, locale)}</dd></div>
            {order.discount ? (
              <div className="os-tot-disc"><dt>{t("cart.discount", { code: order.code || "" })}</dt><dd>{money(-order.discount, locale)}</dd></div>
            ) : null}
            <div className={ship ? undefined : "os-tot-free"}>
              <dt>{t("os.shipping")}{cityName ? ` (${cityName})` : ""}</dt>
              <dd>{ship ? money(ship, locale) : t("os.shipFree")}</dd>
            </div>
            <div className="os-tot-all"><dt>{t("cart.total")}</dt><dd>{money(order.total, locale)}</dd></div>
          </dl>
        </div>
      ) : null}

      <div className="os-side">
        <section className="os-cod" aria-labelledby="os-cod-h">
          <span className="os-cod-ic" aria-hidden="true"><Icon name="cash" size={28} /></span>
          <h2 className="os-box-t" id="os-cod-h">{t("os.codTitle")}</h2>
          <p className="disp os-cod-amt">{money(order.total, locale)}</p>
          <p className="os-cod-l">{t("os.codLine")}</p>
        </section>

        {cust ? (
          <section className="os-box" aria-labelledby="os-del-h">
            <h2 className="os-box-t" id="os-del-h">{t("os.deliverTitle")}</h2>
            <ul className="os-dl" role="list">
              {name ? <li><Icon name="user" size={20} /><span>{name}</span></li> : null}
              <li>
                <Icon name="pin" size={20} />
                <span>{cust.address ? <>{cust.address}<br /></> : null}{cityName ? cityName + t("os.sep") : ""}{t("os.jordan")}</span>
              </li>
              {cust.phone ? <li><Icon name="phone" size={20} /><bdi className="os-num-t" dir="ltr">{showPhone(cust.phone)}</bdi></li> : null}
              {cust.email ? <li><Icon name="mail" size={20} /><bdi className="os-num-t co-mail" dir="ltr">{cust.email}</bdi></li> : null}
              {cust.notes?.trim() ? <li><Icon name="message" size={20} /><span>{cust.notes}</span></li> : null}
            </ul>
            <p className="os-time"><Icon name="truck" size={18} /><span>{t("os.next3Line")}</span></p>
          </section>
        ) : null}

        {wa ? (
          <section className="os-wa" aria-labelledby="os-wa-h">
            <h2 className="os-box-t" id="os-wa-h">{t("os.waTitle")}</h2>
            <p className="os-wa-l">{t("os.waLine")}</p>
            <Pill kind="ink" size="s" icon="whatsapp" href={wa}>{t("os.waBtn")}</Pill>
          </section>
        ) : null}
      </div>
    </div>
  )
}
