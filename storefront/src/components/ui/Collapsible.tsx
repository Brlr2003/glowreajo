import { cn } from "@/lib/cn"

interface CollapsibleProps {
  open: boolean
  id?: string
  children: React.ReactNode
  className?: string
}

/**
 * Collapses with CSS instead of unmounting, so closed content stays in the server HTML
 * where search engines and AI answer engines can read it. `inert` keeps it out of the
 * keyboard and screen reader order while it is closed.
 */
export function Collapsible({ open, id, children, className }: CollapsibleProps) {
  return (
    <div
      id={id}
      inert={!open}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      )}
    >
      <div className="overflow-hidden">
        <div className={className}>{children}</div>
      </div>
    </div>
  )
}
