"use client"

import { CartProvider } from "@/context/CartContext"
import { ToastProvider } from "@/context/ToastContext"
import { SiteSettingsProvider } from "@/context/SiteSettingsContext"
import type { PublicSiteSettings } from "@/lib/site-settings"
import { FCatalogProvider, type FCatalogValue } from "@/context/FCatalogContext"
import { Shell } from "@/components/f/layout/Shell"

// Direction F's shell (components/f/layout/Shell.tsx) renders the announcement, the floating navbar, <main id="main">
// with the page (no top padding: F pages clear the floating navbar themselves), the footer, the WhatsApp button, the
// bag drawer, search and the toasts.
export function Providers({
  settings,
  catalog,
  children,
}: {
  settings: PublicSiteSettings | null
  catalog: FCatalogValue
  children: React.ReactNode
}) {
  return (
    <SiteSettingsProvider value={settings}>
      <FCatalogProvider value={catalog}>
        <CartProvider>
          <ToastProvider>
            <Shell>{children}</Shell>
          </ToastProvider>
        </CartProvider>
      </FCatalogProvider>
    </SiteSettingsProvider>
  )
}
