"use client"

import { CartProvider } from "@/context/CartContext"
import { ToastProvider } from "@/context/ToastContext"
import { SiteSettingsProvider } from "@/context/SiteSettingsContext"
import type { PublicSiteSettings } from "@/lib/site-settings"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { CartDrawer } from "@/components/layout/CartDrawer"
import { WhatsAppButton } from "@/components/ui/WhatsAppButton"
import { PromoBanner } from "@/components/layout/PromoBanner"
import { ToastContainer } from "@/components/ui/Toast"

export function Providers({
  settings,
  children,
}: {
  settings: PublicSiteSettings | null
  children: React.ReactNode
}) {
  return (
    <SiteSettingsProvider value={settings}>
      <CartProvider>
        <ToastProvider>
          <PromoBanner />
          <Header />
          <main className="pt-20">{children}</main>
          <Footer />
          <CartDrawer />
          <WhatsAppButton />
          <ToastContainer />
        </ToastProvider>
      </CartProvider>
    </SiteSettingsProvider>
  )
}
