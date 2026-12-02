import type { ReactNode } from "react"
import { Icon } from "./Icon"
import { Pill } from "./Pill"

interface EmptyProps {
  icon?: string
  title: ReactNode
  line?: ReactNode
  /** { label, href } renders an ink pill; any element renders as is. */
  action?: { label: ReactNode; href: string; icon?: string } | ReactNode
  level?: 2 | 3
  className?: string
  children?: ReactNode
}

/** F's empty state: an icon on a pink plate, a title, a line and one action. */
export function Empty({ icon = "bag", title, line, action, level = 2, className, children }: EmptyProps) {
  const Hn = `h${level}` as "h2" | "h3"
  const a = action as { label?: ReactNode; href?: string; icon?: string } | null
  const act = a && typeof a === "object" && "href" in a && a.href ? <Pill kind="ink" href={a.href} icon={a.icon}>{a.label}</Pill> : (action as ReactNode)
  return (
    <div className={"empty" + (className ? " " + className : "")}>
      <span className="empty-ic" aria-hidden="true"><Icon name={icon} size={38} /></span>
      <Hn className="disp empty-t">{title}</Hn>
      {line ? <p className="empty-l">{line}</p> : null}
      {act}
      {children}
    </div>
  )
}
