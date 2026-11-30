import { useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"

const ONLY_DISTRIBUTOR_BRAND = /^la vie jad$/i

interface ProductBrandProps {
  brand: string
}

export function ProductBrand({ brand }: ProductBrandProps) {
  const t = useTranslations("product")
  if (!brand) return null
  const isOnlyDistributor = ONLY_DISTRIBUTOR_BRAND.test(brand.trim())

  return (
    <>
      <Link
        href={`/shop?brand=${encodeURIComponent(brand)}`}
        className="text-sm font-medium text-primary uppercase tracking-wide mb-2 hover:underline inline-block"
      >
        {brand}
      </Link>
      {isOnlyDistributor && (
        <p className="mb-3 text-xs text-text-muted">{t("onlyDistributor")}</p>
      )}
    </>
  )
}
