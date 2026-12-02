import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { AddBtn } from "@/components/f/ui/AddBtn"
import { Pill } from "@/components/f/ui/Pill"
import { Plate } from "@/components/f/ui/Plate"
import { Price } from "@/components/f/ui/Price"
import { L } from "@/lib/f/format"
import type { FProduct } from "@/lib/f/types"
import { isoPlus } from "./topics"

/** Beside the article: the store products it talks about (plate, name, price, add), then a WhatsApp question prompt. */
export function PostAside({ products, waHref }: { products: FProduct[]; waHref: string }) {
  const t = useTranslations("f.bl")
  const locale = useLocale()
  return (
    <aside className="bl-aside">
      {products.length ? (
        <section className="bl-prods" aria-labelledby="bl-prods-t">
          <h2 className="disp bl-prods-h" id="bl-prods-t">{t("prodsTitle")}</h2>
          <ul className="bl-prod-list" role="list">
            {products.map((p: FProduct, i: number) => {
              const href = `/product/${p.h}`
              return (
                <li key={p.h} className="bl-prod">
                  <Link className="bl-prod-plate" href={href} tabIndex={-1} aria-hidden="true">
                    <Plate product={p} index={i} alt="" sizes="72px" />
                  </Link>
                  <div className="bl-prod-txt">
                    <p className="bl-prod-brand">{p.brand}</p>
                    <Link className="bl-prod-name" href={href}><bdi>{isoPlus(L(p.name, locale), locale)}</bdi></Link>
                    <Price price={p.price} was={p.was} className="bl-prod-price" />
                  </div>
                  <AddBtn product={p} />
                </li>
              )
            })}
          </ul>
        </section>
      ) : null}
      <div className="bl-ask">
        <p className="disp bl-ask-t">{t("askTitle")}</p>
        <p className="bl-ask-l">{t("askLine")}</p>
        <Pill kind="ink" size="s" icon="whatsapp" href={waHref}>{t("askBtn")}</Pill>
      </div>
    </aside>
  )
}
