"use client"

import { useId, useState } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/cn"
import { Collapsible } from "@/components/ui/Collapsible"

export interface FaqItem {
  q: string
  a: string
}

interface FaqAccordionProps {
  items: FaqItem[]
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const baseId = useId()

  if (items.length === 0) return null

  return (
    <div className="space-y-3">
      {items.map((item, i) => {
        const isOpen = openIndex === i
        const panelId = `${baseId}-${i}`
        return (
          <div key={i} className="rounded-2xl bg-surface shadow-soft overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : i)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="flex w-full items-center justify-between px-6 py-4 text-start"
            >
              <span className="font-medium text-text-primary pe-4">{item.q}</span>
              <ChevronDown
                className={cn("h-5 w-5 shrink-0 text-text-muted transition-transform duration-200", isOpen && "rotate-180")}
              />
            </button>
            <Collapsible open={isOpen} id={panelId} className="px-6 pb-4 text-sm text-text-secondary leading-relaxed">
              {item.a}
            </Collapsible>
          </div>
        )
      })}
    </div>
  )
}
