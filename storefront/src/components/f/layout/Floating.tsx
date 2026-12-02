"use client"

import { useTranslations } from "next-intl"
import { useSiteSettings } from "@/context/SiteSettingsContext"
import { useToast, type Toast } from "@/context/ToastContext"
import { useBag } from "@/hooks/useBag"
import { Icon } from "@/components/f/ui/Icon"

const DEFAULT_WHATSAPP = "962782045415"

/** F's round WhatsApp button at the bottom inline end; it steps aside while the footer fills the screen. */
export function WhatsAppFab() {
  const t = useTranslations("f.wa")
  const whatsapp = useSiteSettings()?.whatsapp || DEFAULT_WHATSAPP
  return (
    <a className="fab-wa" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label={t("fab")}>
      <Icon name="whatsapp" size={28} />
    </a>
  )
}

/**
 * The store's toasts (context/ToastContext.tsx) in F's style: one polite message at a time, the newest wins. A
 * "added to your bag" toast (the ones with a product picture) offers "view bag", unless the bag is already open.
 */
export function Toasts() {
  const t = useTranslations("f.cart")
  const { toasts, removeToast } = useToast()
  const bag = useBag()
  const toast: Toast | undefined = toasts[toasts.length - 1]
  const act = toast && toast.image && !bag.isOpen
  return (
    <div className="toasts" role="status" aria-live="polite" aria-atomic="true">
      {toast ? (
        <div className={"toast toast-" + toast.type} key={toast.id}>
          <span className="toast-msg">{toast.message}</span>
          {act ? (
            <button type="button" className="toast-act" onClick={() => { removeToast(toast.id); bag.open() }}>{t("view")}</button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
