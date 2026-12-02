"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { useLocale, useTranslations } from "next-intl"
import { useBag } from "@/hooks/useBag"
import { money } from "@/lib/f/format"
import { describedBy } from "./Fields"
import { Icon } from "./Icon"

/** "Have a promo code?" opens a small form that checks the code with the store; an applied code can be removed. */
export function PromoField({ open: openAtFirst, className }: { open?: boolean; className?: string }) {
  const t = useTranslations("f.cart")
  const locale = useLocale()
  const bag = useBag()
  const [open, setOpen] = useState(!!openAtFirst)
  const [code, setCode] = useState("")
  const [err, setErr] = useState("")
  const [busy, setBusy] = useState(false)
  const id = useId()
  const inRef = useRef<HTMLInputElement>(null)
  if (bag.promo) {
    return (
      <div className={"promo promo-on" + (className ? " " + className : "")}>
        <Icon name="tag" size={20} />
        <p className="promo-txt"><span className="promo-code" dir="ltr">{bag.promo.code}</span> {t("promoAppliedAmount", { amount: money(bag.discount, locale) })}</p>
        <button type="button" className="pill pill-line pill-s" onClick={() => { bag.clearCode(); setOpen(true) }}>{t("promoRemove")}</button>
      </div>
    )
  }
  const apply = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const r = await bag.applyCode(code)
    setBusy(false)
    if (r.ok) { setCode(""); setErr("") } else { setErr(r.error || ""); inRef.current?.focus() }
  }
  return (
    <div className={"promo" + (className ? " " + className : "")}>
      <button type="button" className="promo-q" aria-expanded={open} aria-controls={id + "-p"} onClick={() => setOpen(!open)}>
        <Icon name="tag" size={20} /><span>{t("promoQ")}</span><Icon name="chev-down" size={18} className="promo-chev" />
      </button>
      <form className="promo-p" id={id + "-p"} hidden={!open} onSubmit={apply} noValidate>
        <label className="sr" htmlFor={id}>{t("promoLabel")}</label>
        <div className="promo-row">
          <input id={id} ref={inRef} className="inp" type="text" value={code} placeholder={t("promoPh")} autoComplete="off" autoCapitalize="characters" spellCheck={false} enterKeyHint="done" aria-invalid={!!err} aria-describedby={describedBy(id, false, err)} onChange={(e) => { setCode(e.currentTarget.value); if (err) setErr("") }} />
          <button type="submit" className="pill pill-ink pill-s" disabled={!code.trim() || busy}>{t("promoApply")}</button>
        </div>
        {err ? <p className="fld-e" id={id + "-e"} role="alert"><Icon name="alert" size={18} /><span>{err}</span></p> : null}
      </form>
    </div>
  )
}

/** How far the bag is from free delivery: a ring that fills around a truck, a check once reached. */
export function FreeShip({ className }: { className?: string }) {
  const t = useTranslations("f.cart")
  const locale = useLocale()
  const bag = useBag()
  const pct = bag.empty ? 0 : Math.max(0, Math.min(1, bag.net / bag.freeAt))
  const free = !bag.empty && bag.freeLeft <= 0
  const R = 19
  const C = 2 * Math.PI * R
  const msg = bag.empty ? t("freeAt") : free ? t("freeYes") : t("freeLeft", { amount: money(bag.freeLeft, locale) })
  return (
    <div className={"fs" + (free ? " is-free" : "") + (className ? " " + className : "")}>
      <span className="fs-ring" aria-hidden="true">
        <svg className="fs-svg" viewBox="0 0 48 48" width="48" height="48">
          <circle className="fs-track" cx="24" cy="24" r={R} />
          {pct > 0 ? <circle className="fs-arc" cx="24" cy="24" r={R} strokeDasharray={C.toFixed(2)} strokeDashoffset={(C * (1 - pct)).toFixed(2)} /> : null}
        </svg>
        <Icon name={free ? "check" : "truck"} size={20} />
      </span>
      <p className="fs-t">{msg}</p>
    </div>
  )
}
