"use client"

import { useMemo, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent, type ReactNode } from "react"
import { useLocale, useTranslations } from "next-intl"
import { useRouter } from "@/i18n/routing"
import { useFCatalog } from "@/context/FCatalogContext"
import { useDialog } from "@/hooks/useDialog"
import { Icon } from "@/components/f/ui/Icon"
import { items } from "@/lib/f/format"
import { brandsOf, buildIndex, searchCategories, searchProducts } from "./search"
import { QuickPicks, Results } from "./SearchResults"

/**
 * Instant search over Arabic and English names, brands, categories and concerns. Enter (or "see all") opens the
 * shop with the words in ?q=. Focus moves in, Escape closes, arrows walk the results.
 */
export function SearchOverlay({ onClose }: { onClose: () => void }) {
  const t = useTranslations("f")
  const locale = useLocale()
  const router = useRouter()
  const { products, categories } = useFCatalog()
  const [q, setQ] = useState("")
  const ref = useRef<HTMLDivElement>(null)
  useDialog(true, onClose, ref, { initial: ".so-input" })

  const index = useMemo(
    () => buildIndex(products, categories, (k: string) => t(`concern.${k}`)),
    [products, categories, t]
  )
  const brands = useMemo(() => brandsOf(products), [products])
  const query = q.trim()
  const results = useMemo(() => (query ? searchProducts(index, query, locale) : []), [index, query, locale])
  const cats = useMemo(() => (query ? searchCategories(categories, query).slice(0, 4) : []), [categories, query])

  const focusInput = () => requestAnimationFrame(() => ref.current?.querySelector<HTMLInputElement>(".so-input")?.focus())
  const pick = (text: string) => {
    setQ(text)
    focusInput()
  }
  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    if (!query) return
    onClose()
    router.push(`/shop?q=${encodeURIComponent(query)}`)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
    const box = ref.current
    if (!box) return
    const rows = Array.from(box.querySelectorAll<HTMLElement>(".so-row"))
    if (!rows.length) return
    const i = rows.indexOf(document.activeElement as HTMLElement)
    const input = box.querySelector<HTMLElement>(".so-input")
    const next = e.key === "ArrowDown" ? (i < 0 ? rows[0] : rows[Math.min(rows.length - 1, i + 1)]) : i <= 0 ? input : rows[i - 1]
    if (next) {
      e.preventDefault()
      next.focus()
    }
  }

  const quick = <QuickPicks brands={brands} onPick={pick} />
  let body: ReactNode
  if (!query) body = quick
  else if (results.length || cats.length) body = <Results cats={cats} results={results} categories={categories} onLeave={onClose} onAll={() => submit()} />
  else {
    body = (
      <>
        <div className="so-none">
          <p className="so-none-t">{t("search.none", { q: query })}</p>
          <p className="so-none-l">{t("search.noneHint")}</p>
        </div>
        {quick}
      </>
    )
  }
  const live = !query ? "" : results.length ? t("search.count", { items: items(results.length, locale) }) : t("search.none", { q: query })

  return (
    <div className="ovl">
      <div className="scrim" aria-hidden="true" onClick={onClose} />
      <div className="so-panel" role="dialog" aria-modal="true" aria-label={t("search.label")} ref={ref} onKeyDown={onKeyDown}>
        <form className="so-form" role="search" onSubmit={submit}>
          <Icon name="search" />
          <label className="sr" htmlFor="so-q">{t("search.label")}</label>
          <input
            id="so-q"
            className="so-input"
            type="search"
            value={q}
            placeholder={t("search.ph")}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="search"
            onChange={(e: ChangeEvent<HTMLInputElement>) => setQ(e.currentTarget.value)}
          />
          {q ? (
            <button type="button" className="ib" aria-label={t("search.clear")} onClick={() => { setQ(""); focusInput() }}>
              <Icon name="clear" size={22} />
            </button>
          ) : null}
          <button type="button" className="ib" aria-label={t("ui.close")} onClick={onClose}><Icon name="close" /></button>
        </form>
        <p className="sr" aria-live="polite">{live}</p>
        <div className="so-body">{body}</div>
      </div>
    </div>
  )
}
