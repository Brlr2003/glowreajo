"use client"

import { useRef, useState } from "react"
import { createPortal } from "react-dom"
import { useLocale, useTranslations } from "next-intl"
import { useDialog, useScrollLock } from "@/hooks/useDialog"
import { items } from "@/lib/f/format"
import type { FProduct } from "@/lib/f/types"
import { Icon } from "@/components/f/ui/Icon"
import type { Brand } from "@/components/f/layout/search"
import { ShopFilters } from "./ShopFilters"
import { emptyF, nFilters, passes, type Filters } from "./state"

interface SheetProps {
  f: Filters
  base: FProduct[]
  brands: Brand[]
  onApply: (f: Filters) => void
  onClose: () => void
}

/**
 * The filters as a bottom sheet on tablets and phones. Changes wait in a draft until "Show N products"; closing
 * without it keeps the filters as they were. Rendered into <body> so no page wrapper can shift it.
 */
export function ShopSheet({ f, base, brands, onApply, onClose }: SheetProps) {
  const t = useTranslations("f.sh")
  const locale = useLocale()
  const [draft, setDraft] = useState<Filters>(f)
  const ref = useRef<HTMLElement>(null)
  useDialog(true, onClose, ref, { initial: "#sh-sheet-t" })
  useScrollLock(true)
  const n = base.filter((p: FProduct) => passes(p, draft)).length
  const on = nFilters(draft)
  return createPortal(
    <div className="ovl">
      <div className="scrim" aria-hidden="true" onClick={onClose} />
      <section className="sh-sheet" role="dialog" aria-modal="true" aria-labelledby="sh-sheet-t" ref={ref}>
        <div className="sh-sheet-h">
          <h2 className="disp sh-sheet-t" id="sh-sheet-t" tabIndex={-1}>{t("panelTitle")}</h2>
          <button type="button" className="ib" aria-label={t("close")} onClick={onClose}><Icon name="close" /></button>
        </div>
        <div className="sh-sheet-b">
          <ShopFilters idp="sh-s" f={draft} set={setDraft} base={base} brands={brands} />
        </div>
        <div className="sh-sheet-f">
          <button type="button" className="pill pill-line" aria-disabled={!on} onClick={() => { if (on) setDraft(emptyF()) }}>{t("clear")}</button>
          <button type="button" className="pill pill-ink sh-apply" aria-disabled={!n} onClick={() => { if (n) onApply(draft) }}>
            {n ? t("apply", { items: items(n, locale) }) : t("applyNone")}
          </button>
        </div>
      </section>
    </div>,
    document.body
  )
}
