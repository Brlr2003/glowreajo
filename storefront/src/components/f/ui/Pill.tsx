import type { ReactNode, MouseEventHandler } from "react"
import { Link } from "@/i18n/routing"
import { Icon } from "./Icon"

type PillKind = "cta" | "ink" | "cherry" | "card" | "line" | "ghost"

interface PillProps {
  kind?: PillKind
  size?: "s"
  /** A site path ("/shop") renders a localized Link; "https://..." opens in a new tab; none renders a button. */
  href?: string
  onClick?: MouseEventHandler<HTMLElement>
  icon?: string
  iconEnd?: string
  block?: boolean
  disabled?: boolean
  type?: "button" | "submit"
  className?: string
  children?: ReactNode
  [aria: `aria-${string}`]: string | boolean | undefined
}

/** F's pill button or link (.pill .pill-<kind>). */
export function Pill({ kind = "ink", size, href, onClick, icon, iconEnd, block, disabled, type = "button", className, children, ...aria }: PillProps) {
  const cls = `pill pill-${kind}${size === "s" ? " pill-s" : ""}${block ? " pill-block" : ""}${className ? " " + className : ""}`
  const isz = size === "s" ? 18 : 20
  const kids = (
    <>
      {icon ? <Icon name={icon} size={isz} /> : null}
      {children}
      {iconEnd ? <Icon name={iconEnd} size={isz} /> : null}
    </>
  )
  if (href != null) {
    if (/^(https?:|mailto:|tel:)/i.test(href)) {
      const ext = /^https?:/i.test(href)
      return <a className={cls} href={href} target={ext ? "_blank" : undefined} rel={ext ? "noopener noreferrer" : undefined} onClick={onClick} {...aria}>{kids}</a>
    }
    return <Link className={cls} href={href} onClick={onClick} aria-disabled={disabled || undefined} {...aria}>{kids}</Link>
  }
  return <button type={type} className={cls} disabled={disabled} onClick={onClick} {...aria}>{kids}</button>
}

interface ChipProps {
  /** A toggle filter: aria-pressed. */
  pressed?: boolean
  /** A link to the page that shows now: aria-current. */
  current?: boolean
  href?: string
  onClick?: MouseEventHandler<HTMLElement>
  icon?: string
  count?: number
  className?: string
  children?: ReactNode
}

/** F's chip: a filter toggle (button) or a quick link. */
export function Chip({ pressed, current, href, onClick, icon, count, className, children }: ChipProps) {
  const cls = "chip" + (pressed || current ? " on" : "") + (className ? " " + className : "")
  const kids = (
    <>
      {icon ? <Icon name={icon} size={18} /> : null}
      <span>{children}</span>
      {count != null ? <span className="chip-n">{count}</span> : null}
    </>
  )
  if (href != null) {
    return <Link className={cls} href={href} onClick={onClick} aria-current={current ? "page" : undefined}>{kids}</Link>
  }
  return <button type="button" className={cls} aria-pressed={pressed == null ? undefined : pressed} onClick={onClick}>{kids}</button>
}

interface SegProps<V extends string> {
  options: { value: V; label: ReactNode; lang?: string }[]
  value: V
  onChange: (value: V) => void
  label: string
  className?: string
}

/** One choice out of a few (F's tabs look). */
export function Seg<V extends string>({ options, value, onChange, label, className }: SegProps<V>) {
  return (
    <div className={"seg" + (className ? " " + className : "")} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" className="seg-b" lang={o.lang} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
