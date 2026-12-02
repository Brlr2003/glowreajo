"use client"

import type { ReactNode } from "react"
import { useSiteSettings } from "@/context/SiteSettingsContext"
import { Pill } from "@/components/f/ui/Pill"

interface WaPillProps {
  /** The message the chat opens with. */
  msg: string
  kind?: "ink" | "line"
  size?: "s"
  block?: boolean
  className?: string
  children: ReactNode
}

/** A WhatsApp pill to the store's number from Site Settings, with a message ready; nothing when no number is set. */
export function WaPill({ msg, kind = "line", size, block, className, children }: WaPillProps) {
  const wa = useSiteSettings()?.whatsapp
  if (!wa) return null
  const href = `https://wa.me/${wa.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`
  return <Pill kind={kind} size={size} icon="whatsapp" href={href} block={block} className={className}>{children}</Pill>
}
