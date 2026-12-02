"use client"

import { useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { useSiteSettings } from "@/context/SiteSettingsContext"
import { Icon } from "@/components/f/ui/Icon"

// Same key and hash as the old PromoBanner, so an announcement she already closed stays closed.
const STORAGE_KEY = "glowreajo-promo-dismissed"

function hashContent(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0
  return String(hash)
}

/**
 * The store announcement from Site Settings: a quiet cherry strip above the page, rendered on the server. The
 * floating navbar sits under it (--ann-off on .nv) and glides to its usual place as the strip scrolls away.
 * Closing it hides this exact announcement on this device.
 */
export function Announcement() {
  const t = useTranslations("f.ann")
  const html = useSiteSettings()?.announcement || ""
  const [off, setOff] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      if (html && localStorage.getItem(STORAGE_KEY) === hashContent(html)) setOff(true)
    } catch {
      // storage blocked: keep showing it
    }
  }, [html])

  useEffect(() => {
    if (!html || off) return
    const nav = () => document.querySelector<HTMLElement>(".nv")
    let raf = 0
    const sync = () => {
      raf = 0
      const bar = ref.current
      if (bar) nav()?.style.setProperty("--ann-off", `${Math.max(0, bar.getBoundingClientRect().bottom)}px`)
    }
    const req = () => {
      if (!raf) raf = requestAnimationFrame(sync)
    }
    window.addEventListener("scroll", req, { passive: true })
    window.addEventListener("resize", req)
    req()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", req)
      window.removeEventListener("resize", req)
      nav()?.style.removeProperty("--ann-off")
    }
  }, [html, off])

  if (!html || off) return null
  const close = () => {
    setOff(true)
    try {
      localStorage.setItem(STORAGE_KEY, hashContent(html))
    } catch {
      // storage blocked: closed for this visit only
    }
  }
  return (
    <div className="ann" ref={ref} role="region" aria-label={t("label")}>
      <div className="ann-t" dangerouslySetInnerHTML={{ __html: html }} />
      <button type="button" className="ann-x" aria-label={t("close")} onClick={close}>
        <Icon name="close" size={18} />
      </button>
    </div>
  )
}
