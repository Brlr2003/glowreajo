"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { useSiteSettings } from "@/context/SiteSettingsContext"
import { X } from "lucide-react"

const STORAGE_KEY = "glowreajo-promo-dismissed"

function hashContent(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0
  }
  return String(hash)
}

export function PromoBanner() {
  // The announcement comes from Site Settings, read once on the server (context/SiteSettingsContext.tsx).
  const content = useSiteSettings()?.announcement || ""
  // Hidden until we know this visitor hasn't dismissed this exact announcement (localStorage).
  const [dismissed, setDismissed] = useState(true)
  const bannerRef = useRef<HTMLDivElement>(null)

  const updateHeight = useCallback(() => {
    const h = dismissed || !content ? 0 : bannerRef.current?.offsetHeight || 0
    document.documentElement.style.setProperty("--promo-banner-height", `${h}px`)
  }, [dismissed, content])

  useEffect(() => {
    if (content && localStorage.getItem(STORAGE_KEY) !== hashContent(content)) setDismissed(false)
  }, [content])

  useEffect(() => {
    updateHeight()
    window.addEventListener("resize", updateHeight)
    return () => window.removeEventListener("resize", updateHeight)
  }, [updateHeight])

  if (dismissed || !content) return null

  const handleDismiss = () => {
    setDismissed(true)
    localStorage.setItem(STORAGE_KEY, hashContent(content))
  }

  return (
    <>
      <div
        ref={bannerRef}
        className="fixed top-0 left-0 right-0 z-60 bg-linear-to-r from-primary to-secondary text-white text-center text-xs sm:text-sm py-2 px-8"
      >
        <span
          className="font-medium [&_p]:inline [&_p]:m-0"
          dangerouslySetInnerHTML={{ __html: content }}
        />
        <button
          onClick={handleDismiss}
          aria-label="Dismiss promo banner"
          className="absolute end-2 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div ref={(el) => { if (el && bannerRef.current) el.style.height = `${bannerRef.current.offsetHeight}px` }} />
    </>
  )
}
