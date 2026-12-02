import { useLocale, useTranslations } from "next-intl"
import { money } from "@/lib/f/format"

interface PriceProps {
  price: number
  was?: number | null
  qty?: number
  className?: string
}

/** F's price: the price in the accent, a compare-at price struck through with words for screen readers. */
export function Price({ price, was, qty = 1, className }: PriceProps) {
  const locale = useLocale()
  const t = useTranslations("f.ui")
  return (
    <p className={"price" + (className ? " " + className : "")}>
      <span className="price-now">
        {was ? <span className="sr">{t("priceNow")} </span> : null}
        {money(price * qty, locale)}
      </span>
      {was ? (
        <s className="price-was">
          <span className="sr">{t("priceWas")} </span>
          {money(was * qty, locale)}
        </s>
      ) : null}
    </p>
  )
}
