import { useTranslations } from "next-intl"
import type { FProduct } from "@/lib/f/types"
import { Chip } from "@/components/f/ui/Pill"
import { CONCERNS, SKINS, shopHref } from "@/components/f/shop/state"

/** Skin type and concern chips: each opens the shop filtered by it. "All skin types" is a plain tag. */
export function ProductTags({ p }: { p: FProduct }) {
  const t = useTranslations("f")
  const skins = p.skin.filter((k: string) => SKINS.includes(k))
  const allSkin = p.skin.includes("all")
  const cons = p.concerns.filter((k: string) => CONCERNS.includes(k))
  if (!skins.length && !allSkin && !cons.length) return null
  return (
    <div className="pd-tags">
      {skins.length || allSkin ? (
        <div className="pd-tg">
          <p className="pd-lbl" id="pd-skin-l">{t("pd.skinL")}</p>
          <ul className="chips" role="list" aria-labelledby="pd-skin-l">
            {allSkin ? <li><span className="pd-tag">{t("skin.all")}</span></li> : null}
            {skins.map((k: string) => <li key={k}><Chip href={shopHref({ skin: k })}>{t(`skin.${k}`)}</Chip></li>)}
          </ul>
        </div>
      ) : null}
      {cons.length ? (
        <div className="pd-tg">
          <p className="pd-lbl" id="pd-con-l">{t("pd.conL")}</p>
          <ul className="chips" role="list" aria-labelledby="pd-con-l">
            {cons.map((k: string) => <li key={k}><Chip href={shopHref({ concern: k })}>{t(`concern.${k}`)}</Chip></li>)}
          </ul>
        </div>
      ) : null}
      {skins.length || cons.length ? <p className="pd-hint">{t("pd.tagsHint")}</p> : null}
    </div>
  )
}
