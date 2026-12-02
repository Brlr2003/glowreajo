import Image from "next/image"
import { useTranslations } from "next-intl"
import type { FProduct } from "@/lib/f/types"
import { PageHead, Section, SectionHead } from "@/components/f/ui/Page"
import { Pill } from "@/components/f/ui/Pill"
import { ProductGrid } from "@/components/f/ui/ProductCard"

export interface NfCutout {
  h: string
  img: string
}

/**
 * F's 404 inside the store's layout: the pink head with three product cutouts leaning on each other, the way home,
 * to the shop and to the routine quiz, then the most loved products (all in stock).
 */
export function NotFoundView({ picks, art }: { picks: FProduct[]; art: NfCutout[] }) {
  const t = useTranslations("f")
  const crumbs = [{ label: t("nav.home"), href: "/" }, { label: t("nf.crumb") }]
  const aside = art.length ? (
    <div className="nf-art" aria-hidden="true">
      {art.map((c: NfCutout) => (
        <Image unoptimized key={c.h} className="nf-art-img" src={c.img} alt="" width={340} height={340} sizes="(max-width: 720px) 96px, 170px" />
      ))}
    </div>
  ) : null
  return (
    <>
      <PageHead tone="bubble" title={t("nf.title")} sub={t("nf.sub")} crumbs={crumbs} aside={aside}>
        <Pill kind="ink" href="/" icon="home">{t("nf.home")}</Pill>
        <Pill kind="line" href="/shop" icon="bag">{t("nf.shop")}</Pill>
        <Pill kind="line" href="/routine" icon="heart">{t("nf.quiz")}</Pill>
      </PageHead>
      {picks.length ? (
        <Section labelledby="nf-picks" className="nf-picks">
          <SectionHead
            id="nf-picks"
            title={t("nf.picksTitle")}
            sub={t("nf.picksSub")}
            action={<Pill kind="ink" size="s" href="/shop">{t("nav.allProducts")}</Pill>}
          />
          <ProductGrid products={picks} lazyFrom={0} />
        </Section>
      ) : null}
    </>
  )
}
