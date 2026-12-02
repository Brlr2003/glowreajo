import Image from "next/image"
import { useLocale, useTranslations } from "next-intl"
import { Pill } from "@/components/f/ui/Pill"
import { ProductGrid } from "@/components/f/ui/ProductCard"
import type { FProduct } from "@/lib/f/types"
import type { Cutout } from "./data"

/** Most loved: the admin's first eight products in stock, on F's cards. */
export function Best({ products }: { products: FProduct[] }) {
  const t = useTranslations("f.hm")
  if (!products.length) return null
  return (
    <section className="wrap sec" data-tone="milk" aria-labelledby="hm-best">
      <div className="sec-head">
        <div>
          <h2 id="hm-best" className="disp h2">{t("bestTitle")}</h2>
          <p className="sub">{t("bestSub")}</p>
        </div>
        <Pill kind="ink" size="s" href="/shop">{t("allProducts")}</Pill>
      </div>
      <ProductGrid products={products} lazyFrom={0} label={t("bestTitle")} />
    </section>
  )
}

const WHY = [1, 2, 3, 4]

/** Why Glowrea: a sticky head and four stacked sticky cards, each with a product cutout leaning in. */
export function Why({ images }: { images: Cutout[] }) {
  const locale = useLocale()
  const t = useTranslations("f.hm")
  return (
    <section className={`panel lilac hm-why-band hm-${locale}`} data-tone="lilac" aria-labelledby="hm-why-t">
      <div className="wrap hm-why">
        <div className="hm-why-head">
          <h2 id="hm-why-t" className="disp h2">{t("whyTitle")}</h2>
          <p className="sub">{t("whySub")}</p>
        </div>
        <ul className="hm-stack" role="list">
          {WHY.map((n: number, i: number) => {
            const img = images[i]
            return (
              <li key={n} className={`hm-sc hm-s${n}`}>
                <div>
                  <p className="disp hm-sc-big">{t(`why${n}big`)}</p>
                  <h3 className="disp hm-sc-t">{t(`why${n}t`)}</h3>
                  <p className="hm-sc-d">{t(`why${n}d`)}</p>
                </div>
                {img ? <Image unoptimized className="hm-sc-img" src={img.img} alt="" width={190} height={190} sizes="(max-width: 720px) 96px, 190px" /> : null}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/** Not sure? The bubble panel with three products and the WhatsApp button. */
export function Help({ images, whatsapp }: { images: Cutout[]; whatsapp: string }) {
  const t = useTranslations("f.hm")
  return (
    <section className="panel bubblep hm-help-band" data-tone="bubble" aria-labelledby="hm-help-t">
      <div className="wrap hm-help">
        <div>
          <h2 id="hm-help-t" className="disp h2">{t("helpTitle")}</h2>
          <p className="sub">{t("helpSub")}</p>
        </div>
        {images.length ? (
          <div className="hm-help-prods" aria-hidden="true">
            {images.map((c: Cutout) => (
              <Image unoptimized key={c.h} src={c.img} alt="" width={140} height={140} sizes="(max-width: 720px) 118px, 140px" />
            ))}
          </div>
        ) : null}
        <Pill kind="ink" icon="whatsapp" href={`https://wa.me/${whatsapp}`}>{t("helpBtn")}</Pill>
      </div>
    </section>
  )
}
