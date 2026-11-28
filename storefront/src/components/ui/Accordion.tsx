"use client"

import { useId, useState } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/cn"
import { Collapsible } from "./Collapsible"

interface AccordionProps {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
  className?: string
}

export function Accordion({ title, children, defaultOpen = false, className }: AccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const panelId = useId()

  return (
    <div className={cn("border-b border-border", className)}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="flex w-full items-center justify-between py-4 text-start font-medium text-text-primary"
      >
        {title}
        <ChevronDown
          className={cn("h-5 w-5 shrink-0 text-text-muted transition-transform duration-200", isOpen && "rotate-180")}
        />
      </button>
      <Collapsible open={isOpen} id={panelId} className="pb-4 text-text-secondary">
        {children}
      </Collapsible>
    </div>
  )
}
