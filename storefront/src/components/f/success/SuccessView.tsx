"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useLocale, useTranslations } from "next-intl"
import { Copy } from "@/components/f/ui/Copy"
import { Icon } from "@/components/f/ui/Icon"
import { PageHead, Section, SectionHead } from "@/components/f/ui/Page"
import { Pill } from "@/components/f/ui/Pill"
import { fDate } from "@/lib/f/format"
import { isLocalImage } from "@/lib/productImages"
import { OrderDetail } from "./OrderDetail"
import { takeOrder, type SavedLine, type SavedOrder } from "./order"

/** Up to three of the order's cutouts, tilted, beside the thanks (products without a cutout are left out). */
function Art({ lines }: { lines: SavedLine[] }) {
  return (
    <div className="os-art" aria-hidden="true">
      {lines.map((l: SavedLine, i: number) => (
        <Image key={l.id + "|" + i} className="os-art-img" src={l.cutout as string} alt="" width={560} height={560} sizes="170px" priority unoptimized={isLocalImage(l.cutout as string)} />
      ))}
    </div>
  )
}

/** What happens now, as the store has always said it: confirmed, preparing, out for delivery in 1-5 business days. */
function NextSteps() {
  const t = useTranslations("f.os")
  return (
    <Section tone="lilac" panel labelledby="os-next-h" className="os-next">
      <SectionHead id="os-next-h" title={t("nextTitle")} />
      <ol className="os-steps" role="list">
        <li className="os-step is-done">
          <span className="os-step-ic" aria-hidden="true"><Icon name="check" size={26} /></span>
          <h3 className="disp os-step-t">{t("next1")}</h3>
          <p className="os-step-s">{t("done")}</p>
        </li>
        <li className="os-step">
          <span className="os-step-ic pl1" aria-hidden="true"><Icon name="package" size={26} /></span>
          <h3 className="disp os-step-t">{t("next2")}</h3>
        </li>
        <li className="os-step">
          <span className="os-step-ic pl3" aria-hidden="true"><Icon name="truck" size={26} /></span>
          <h3 className="disp os-step-t">{t("next3")}</h3>
          <p className="os-step-l">{t("next3Line")}</p>
        </li>
      </ol>
    </Section>
  )
}

/**
 * The order confirmation in F's look. It reads the order checkout saved (sessionStorage glowreajo-order) and removes
 * it, as before. With no saved order (a reload, or the page opened directly) it shows the general thanks, the next
 * steps and the way back to the shop, as the store always has.
 */
export function SuccessView() {
  const t = useTranslations("f")
  const locale = useLocale()
  const [order, setOrder] = useState<SavedOrder | null>(null)

  useEffect(() => {
    // Only set when found: in development React runs this twice, and the second run finds nothing.
    const o = takeOrder()
    if (o) setOrder(o)
  }, [])

  const crumbs = [{ label: t("nav.home"), href: "/" }, { label: t("os.title") }]
  const first = (order?.customer?.firstName || "").trim().split(/\s+/)[0]
  const num = order ? "#" + order.displayId : ""
  const art = (order?.lines || []).filter((l: SavedLine) => !!l.cutout).slice(0, 3)

  return (
    <>
      <PageHead
        tone="cherry"
        title={first ? t("os.thanks", { name: first }) : t("os.thanksAnon")}
        sub={t("os.sub")}
        crumbs={crumbs}
        aside={art.length ? <Art lines={art} /> : undefined}
      >
        {order ? (
          <>
            <div className="os-num">
              <span className="os-num-l">{t("os.number")}</span>
              <Copy text={num} kind="ink" label={t("os.copy")} />
            </div>
            {order.date ? (
              <p className="os-meta"><Icon name="calendar" size={18} /><span>{t("os.placedOn", { date: fDate(order.date, locale) })}</span></p>
            ) : null}
          </>
        ) : null}
      </PageHead>

      <NextSteps />

      <Section labelledby={order?.lines?.length ? "os-items-h" : undefined} label={order?.lines?.length ? undefined : t("os.title")} className="os-detail">
        {order ? <OrderDetail order={order} num={num} /> : null}
        <div className="os-acts">
          <Pill kind="ink" href="/shop" icon="bag">{t("os.shop")}</Pill>
          <Pill kind="line" href="/" icon="home">{t("os.home")}</Pill>
        </div>
      </Section>
    </>
  )
}
