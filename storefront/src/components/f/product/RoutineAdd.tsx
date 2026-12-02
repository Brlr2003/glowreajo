"use client"

import { useLocale, useTranslations } from "next-intl"
import { useBag } from "@/hooks/useBag"
import { money } from "@/lib/f/format"
import type { FProduct } from "@/lib/f/types"
import { Pill } from "@/components/f/ui/Pill"

/** "Add them all (price)": every step of the routine into the bag, one of each, with one message. */
export function RoutineAdd({ products }: { products: FProduct[] }) {
  const t = useTranslations("f.pd")
  const locale = useLocale()
  const { addMany } = useBag()
  const list = products.filter((p: FProduct) => p.inStock)
  if (!list.length) return null
  const total = list.reduce((sum: number, p: FProduct) => sum + p.price, 0)
  return <Pill kind="cherry" icon="bag" onClick={() => addMany(list, t("rtAdded"))}>{t("rtAdd", { price: money(total, locale) })}</Pill>
}
