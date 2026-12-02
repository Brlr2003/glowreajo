import Image from "next/image"
import { useTranslations } from "next-intl"
import { PageHead } from "@/components/f/ui/Page"
import { Pill } from "@/components/f/ui/Pill"
import { DistLine } from "@/components/f/product/DistLine"

const SITE = "/f/site/"

/**
 * The butter head: the store's own intro (Site Settings) under the title, F's photo of the centella ampoule with a
 * leaf cutout leaning on it, and the shop and quiz. Without a story section, the La Vie JAD line sits here instead.
 */
export function AboutHead({ intro, withDist }: { intro: string; withDist: boolean }) {
  const t = useTranslations("f")
  const crumbs = [{ label: t("nav.home"), href: "/" }, { label: t("nav.about") }]
  const aside = (
    <div className="ab-art">
      <div className="ab-frame">
        <Image unoptimized src={SITE + "ig-calm-centella-ampoule.webp"} alt={t("ab.photoAlt")} width={1000} height={1000} sizes="(max-width: 720px) 82vw, 420px" priority />
      </div>
      <Image unoptimized className="ab-leaf" src={SITE + "gen-calm-centella-leaves.webp"} alt="" width={620} height={620} sizes="(max-width: 720px) 110px, 190px" />
    </div>
  )
  const sub = withDist ? (
    <>
      {intro}
      {intro ? <br /> : null}
      <DistLine />
    </>
  ) : intro
  return (
    <PageHead tone="butter" title={t("ab.title")} sub={sub || null} crumbs={crumbs} aside={aside}>
      <Pill kind="ink" href="/shop" icon="bag">{t("ab.shop")}</Pill>
      <Pill kind="line" href="/routine" icon="heart">{t("ab.quiz")}</Pill>
    </PageHead>
  )
}
