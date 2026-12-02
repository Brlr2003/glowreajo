"use client"

import { useLocale, useTranslations } from "next-intl"
import { useBag } from "@/hooks/useBag"
import { Icon } from "@/components/f/ui/Icon"
import { Pill } from "@/components/f/ui/Pill"
import { money } from "@/lib/f/format"
import { StepHead } from "./Bits"
import { showPhone } from "./digits"
import type { CoInfo } from "./types"
import type { PlaceError } from "./usePlaceOrder"

interface ConfirmProps {
  info: CoInfo
  error: PlaceError | null
  onEdit: () => void
  onBack: () => void
  onPlace: () => void
  onReview: () => void
}

/** Step 4: where it goes, cash on delivery with the amount to pay, and the button that places the order. */
export function ConfirmStep({ info, error, onEdit, onBack, onPlace, onReview }: ConfirmProps) {
  const t = useTranslations("f")
  const locale = useLocale()
  const bag = useBag()
  const total = bag.total(info.city || undefined)
  const where = (info.city ? t(`city.${info.city}`) + t("co.sep") : "") + t("co.jordan")
  return (
    <div className="co-card">
      <StepHead title={t("co.confirmTitle")} />
      <section className="co-box" aria-labelledby="co-dl-h">
        <div className="co-box-h">
          <h3 id="co-dl-h">{t("co.deliveryDetails")}</h3>
          <button type="button" className="lnk co-edit" aria-label={t("co.editDetails")} onClick={onEdit}>
            <Icon name="edit" size={18} />
            {t("co.edit")}
          </button>
        </div>
        <ul className="co-dl" role="list">
          <li><Icon name="user" size={20} /><span><strong>{info.firstName} {info.lastName}</strong></span></li>
          <li><Icon name="pin" size={20} /><span>{info.address}<br />{where}</span></li>
          <li><Icon name="phone" size={20} /><bdi className="co-num" dir="ltr">{showPhone(info.phone)}</bdi></li>
          <li><Icon name="mail" size={20} /><bdi className="co-mail" dir="ltr">{info.email}</bdi></li>
          {info.notes.trim() ? <li><Icon name="message" size={20} /><span>{info.notes}</span></li> : null}
        </ul>
        <p className="co-time"><Icon name="clock" size={18} /><span>{t("co.deliveryTime")}</span></p>
      </section>
      <section className="co-pay" aria-labelledby="co-pay-h">
        <span className="co-pay-ic" aria-hidden="true"><Icon name="cash" size={26} /></span>
        <div>
          <h3 id="co-pay-h">{t("co.cod")}</h3>
          <p>{t("co.payOnArrival", { amount: money(total, locale) })}</p>
          <p className="co-pay-l">{t("co.codLine")}</p>
        </div>
      </section>
      {error ? (
        <div className="co-err" id="co-err" role="alert" tabIndex={-1}>
          <Icon name="alert" size={20} />
          <span className="co-err-t">{error.key === "errStock" ? t("co.errStock", { name: error.name || "" }) : t("co.errOrder")}</span>
          {error.key === "errStock" ? <button type="button" className="lnk" onClick={onReview}>{t("co.toReview")}</button> : null}
        </div>
      ) : null}
      <div className="co-nav">
        <Pill kind="line" size="s" icon="back" onClick={onBack}>{t("co.back")}</Pill>
        <Pill kind="cherry" icon="check" className="co-next" onClick={onPlace}>{t("co.place")}</Pill>
      </div>
    </div>
  )
}
