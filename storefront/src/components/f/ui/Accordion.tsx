"use client"

import { useId, useState, type ReactNode } from "react"
import { Icon } from "./Icon"
import { Rich } from "./Rich"

export interface AccItem {
  id?: string
  title: ReactNode
  body?: ReactNode
  /** Store HTML (FAQ answers, product texts). */
  html?: string
}

interface AccordionProps {
  items: AccItem[]
  single?: boolean
  /** Ids or indexes open at first. */
  defaultOpen?: (string | number)[]
  level?: 2 | 3 | 4
  onToggle?: (id: string, open: boolean) => void
  className?: string
}

/**
 * F's accordion. Closed panels stay in the server HTML (collapsed with CSS and inert, never `hidden` or unmounted),
 * so search engines and AI answer engines can read every answer (CLAUDE.md gotchas 23 and 25).
 */
export function Accordion({ items, single, defaultOpen = [], level = 3, onToggle, className }: AccordionProps) {
  const base = useId()
  const [open, setOpen] = useState<string[]>(() => defaultOpen.map(String))
  const Hn = `h${level}` as "h2" | "h3" | "h4"
  const toggle = (k: string) => {
    const was = open.includes(k)
    setOpen(was ? open.filter((x) => x !== k) : single ? [k] : [...open, k])
    onToggle?.(k, !was)
  }
  return (
    <div className={"acc" + (className ? " " + className : "")}>
      {items.map((it: AccItem, i: number) => {
        const k = it.id != null ? String(it.id) : String(i)
        const isOpen = open.includes(k)
        return (
          <div className={"acc-item" + (isOpen ? " is-open" : "")} key={k}>
            <Hn className="acc-h">
              <button type="button" className="acc-btn" id={`${base}-b${i}`} aria-expanded={isOpen} aria-controls={`${base}-p${i}`} onClick={() => toggle(k)}>
                <span>{it.title}</span>
                <Icon name="chev-down" size={20} />
              </button>
            </Hn>
            <div className="acc-wrap" id={`${base}-p${i}`} role="region" aria-labelledby={`${base}-b${i}`} inert={!isOpen}>
              <div className="acc-clip">
                <div className="acc-panel">{it.html != null ? <Rich html={it.html} /> : it.body}</div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
