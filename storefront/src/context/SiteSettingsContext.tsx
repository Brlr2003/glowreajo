"use client"

import { createContext, useContext } from "react"
import type { PublicSiteSettings } from "@/lib/site-settings"

/**
 * Site Settings fetched once on the server in the [locale] layout, so the phone, WhatsApp and
 * announcement are in the server HTML (crawlers read it) and no component fetches them again.
 */
const SiteSettingsContext = createContext<PublicSiteSettings | null>(null)

export function SiteSettingsProvider({
  value,
  children,
}: {
  value: PublicSiteSettings | null
  children: React.ReactNode
}) {
  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>
}

/** null when the API was unreachable during the render; callers fall back to their defaults. */
export function useSiteSettings(): PublicSiteSettings | null {
  return useContext(SiteSettingsContext)
}
