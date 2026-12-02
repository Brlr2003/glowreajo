import { Fragment, type ReactNode } from "react"
import { useTranslations } from "next-intl"

// Glowrea is the only distributor of La Vie JAD in Jordan (the old ProductBrand note). The product page says so
// under the brand, and the shop under its lead when the brand filter is La Vie JAD alone.
const DIST_BRAND = "La Vie JAD"

export const isDistBrand = (brand: string | null | undefined): boolean =>
  String(brand || "").trim().toUpperCase() === DIST_BRAND.toUpperCase()

/** Puts node where {key} sits in an already translated string (rich values cannot be elements in next-intl). */
export function withNode(str: string, mark: string, node: ReactNode): ReactNode {
  const i = str.indexOf(mark)
  if (i < 0) return str
  return (
    <Fragment>
      {str.slice(0, i)}
      {node}
      {str.slice(i + mark.length)}
    </Fragment>
  )
}

const MARK = ""

/** The sentence, with the Latin brand name kept left to right inside Arabic. */
export function DistLine() {
  const t = useTranslations("f.pd")
  return <>{withNode(t("only", { brand: MARK }), MARK, <bdi dir="ltr" className="latin">{DIST_BRAND}</bdi>)}</>
}
