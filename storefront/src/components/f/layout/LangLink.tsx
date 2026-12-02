"use client"

import type { MouseEvent, ReactNode } from "react"
import { useLocale } from "next-intl"
import { Link, usePathname, useRouter } from "@/i18n/routing"

/**
 * The same page in the other language. A real link (crawlers and a click without scripts get /<other>/<path>); a
 * plain click swaps the locale in place and keeps the query string, like a shop filter or a blog search.
 */
export function LangLink({ className, onDone, children }: { className?: string; onDone?: () => void; children: ReactNode }) {
  const locale = useLocale()
  const other = locale === "ar" ? "en" : "ar"
  const pathname = usePathname()
  const router = useRouter()
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return
    e.preventDefault()
    onDone?.()
    router.replace(pathname + window.location.search + window.location.hash, { locale: other })
  }
  return (
    <Link className={className} href={pathname} locale={other} lang={other} hrefLang={other} prefetch={false} onClick={go}>
      {children}
    </Link>
  )
}
