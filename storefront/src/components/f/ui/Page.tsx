import type { ReactNode } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { Icon } from "./Icon"

export interface Crumb {
  label: string
  /** A site path; the last crumb is the current page and takes none. */
  href?: string
}

/** F's breadcrumb trail; the last item is the current page. */
export function Breadcrumb({ items, className }: { items: Crumb[]; className?: string }) {
  const t = useTranslations("f.ui")
  if (!items.length) return null
  return (
    <nav className={"crumbs" + (className ? " " + className : "")} aria-label={t("crumbs")}>
      <ol role="list">
        {items.map((it: Crumb, i: number) => {
          const last = i === items.length - 1
          return (
            <li key={i}>
              {i > 0 ? <Icon name="chev" size={14} className="crumb-sep" /> : null}
              {it.href && !last ? <Link href={it.href}>{it.label}</Link> : <span aria-current={last ? "page" : undefined}>{it.label}</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export type HeadTone = "butter" | "lilac" | "bubble" | "cherry" | "ink" | "milk" | "glo" | "hyd" | "cal" | "pro"
const NAV_TONE: Record<HeadTone, string> = { butter: "butter", lilac: "lilac", bubble: "bubble", cherry: "cherry", ink: "ink", milk: "milk", glo: "bh-glo", hyd: "bh-hyd", cal: "bh-cal", pro: "bh-pro" }

interface PageHeadProps {
  title: ReactNode
  sub?: ReactNode
  crumbs?: Crumb[]
  tone?: HeadTone
  aside?: ReactNode
  titleId?: string
  id?: string
  className?: string
  /** Buttons or chips under the title. */
  children?: ReactNode
}

/** The colored band that opens every inner page: rounded bottom corners, Lemonada H1, room for the floating navbar. */
export function PageHead({ title, sub, crumbs, tone = "butter", aside, titleId = "page-title", id, className, children }: PageHeadProps) {
  return (
    <header className={`phd phd-${tone}${className ? " " + className : ""}`} data-tone={NAV_TONE[tone]} id={id}>
      <div className={"wrap phd-grid" + (aside ? " has-aside" : "")}>
        <div className="phd-main">
          {crumbs && crumbs.length ? <Breadcrumb items={crumbs} /> : null}
          <h1 className="disp phd-h1" id={titleId}>{title}</h1>
          {sub ? <p className="phd-sub">{sub}</p> : null}
          {children ? <div className="phd-slot">{children}</div> : null}
        </div>
        {aside ? <div className="phd-aside">{aside}</div> : null}
      </div>
    </header>
  )
}

export type SectionTone = "milk" | "butter" | "lilac" | "cherry" | "bubble" | "ink"
const PANEL: Record<SectionTone, string> = { butter: "butter", lilac: "lilac", cherry: "cherryp", bubble: "bubblep", ink: "inkp", milk: "cardp" }

interface SectionProps {
  tone?: SectionTone
  /** F's rounded colored block. */
  panel?: boolean
  id?: string
  label?: string
  labelledby?: string
  /** false: no .wrap container inside. */
  wrap?: boolean
  className?: string
  children?: ReactNode
}

/** A band with data-tone (the navbar takes its color while over it). */
export function Section({ tone = "milk", panel, id, label, labelledby, wrap = true, className, children }: SectionProps) {
  const cls = (panel ? "panel " + PANEL[tone] : "sec") + (className ? " " + className : "")
  return (
    <section id={id} className={cls} data-tone={tone} aria-label={label} aria-labelledby={labelledby}>
      {wrap ? <div className="wrap">{children}</div> : children}
    </section>
  )
}

interface SectionHeadProps {
  title: ReactNode
  sub?: ReactNode
  id?: string
  action?: ReactNode
  level?: 2 | 3
  className?: string
}

/** F's heading row: Lemonada title, a line under it, an action at the end. */
export function SectionHead({ title, sub, id, action, level = 2, className }: SectionHeadProps) {
  const Hn = `h${level}` as "h2" | "h3"
  return (
    <div className={"sec-head" + (className ? " " + className : "")}>
      <div>
        <Hn id={id} className="disp h2">{title}</Hn>
        {sub ? <p className="sub">{sub}</p> : null}
      </div>
      {action || null}
    </div>
  )
}
