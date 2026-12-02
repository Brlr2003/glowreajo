import { useLocale, useTranslations } from "next-intl"
import { L } from "@/lib/f/format"
import type { FCategory, FProduct } from "@/lib/f/types"
import { ProductCard, ProductGrid } from "@/components/f/ui/ProductCard"
import { Section, SectionHead } from "@/components/f/ui/Page"
import { Pill } from "@/components/f/ui/Pill"
import { STEPS, stepOf, type RoutineStep } from "./routine"
import { RoutineAdd } from "./RoutineAdd"

/** "Complete your routine": the other steps in order, each with its number, and one pill that adds them all. */
export function ProductRoutine({ p, steps }: { p: FProduct; steps: RoutineStep[] }) {
  const t = useTranslations("f.pd")
  if (!steps.length) return null
  const si = stepOf(p)
  return (
    <Section labelledby="pd-rt-t" className="pd-rt">
      <SectionHead
        id="pd-rt-t"
        title={t("rtT")}
        sub={si != null ? t("rtSub", { n: si + 1, step: t(`step.${STEPS[si]}`) }) : t("rtSubFree")}
        action={<RoutineAdd products={steps.map((x: RoutineStep) => x.p)} />}
      />
      <ol className="pgrid pd-cards" role="list" aria-label={t("rtList")}>
        {steps.map((x: RoutineStep, k: number) => (
          <li key={x.p.h} className="pd-rt-i">
            <p className="pd-rt-k">
              <span className="pd-rt-n" aria-hidden="true">{x.n}</span>
              <span><span className="sr">{t("rtStep", { n: x.n })}: </span>{t(`step.${x.key}`)}</span>
            </p>
            <ProductCard product={x.p} index={k} as="div" />
          </li>
        ))}
      </ol>
    </Section>
  )
}

/** "You may also like": more from the category (or F's picks when it has few), with a link to the whole category. */
export function ProductRelated({ list, cat }: { list: FProduct[]; cat: FCategory | null }) {
  const t = useTranslations("f.pd")
  const locale = useLocale()
  if (!list.length) return null
  const sameCat = !!cat && list.every((x: FProduct) => x.cats.includes(cat.h))
  return (
    <Section labelledby="pd-rel-t" className="pd-rel">
      <SectionHead
        id="pd-rel-t"
        title={t("relT")}
        sub={cat ? t(sameCat ? "relSub" : "relMix", { cat: L(cat.name, locale) }) : null}
        action={cat ? <Pill kind="ink" size="s" href={`/shop/${cat.h}`}>{t("relAll")}</Pill> : null}
      />
      <ProductGrid products={list} lazyFrom={0} className="pd-cards" label={t("relT")} />
    </Section>
  )
}
