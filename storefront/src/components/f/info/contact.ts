import type { SiteSettings } from "@/lib/site-settings"

// How to reach the store, from Site Settings, with the old contact page's defaults when a field is empty.

const DEFAULTS = {
  phone: "962782045415",
  whatsapp: "962782045415",
  email: "info@glowreajo.com",
  instagram_handle: "@glowreajo",
  instagram_url: "https://www.instagram.com/glowreajo/",
}

export interface ContactInfo {
  /** "+962 7 8204 5415" */
  phone: string
  /** WhatsApp number, digits only. */
  wa: string
  waText: string
  waHref: string
  email: string
  igName: string
  igUrl: string
}

const digits = (s: string): string => String(s || "").replace(/\D/g, "")

/** "+962 7 8204 5415" from "962782045415" (a landline "96265xxxxxx" reads "+962 6 5xx xxxx"), like the old page. */
export function phoneText(raw: string): string {
  const d = digits(raw)
  if (d.startsWith("962") && d.length === 12) return `+962 ${d.slice(3, 4)} ${d.slice(4, 8)} ${d.slice(8)}`
  if (d.startsWith("962") && d.length === 11) return `+962 ${d.slice(3, 4)} ${d.slice(4, 7)} ${d.slice(7)}`
  return raw.trim().startsWith("+") || !d ? raw.trim() : "+" + d
}

export function contactInfo(s: SiteSettings | null): ContactInfo {
  const wa = digits(s?.whatsapp || DEFAULTS.whatsapp)
  const igName = s?.instagram_handle || DEFAULTS.instagram_handle
  return {
    phone: phoneText(s?.phone || DEFAULTS.phone),
    wa,
    waText: phoneText(wa),
    waHref: `https://wa.me/${wa}`,
    email: s?.email || DEFAULTS.email,
    igName,
    igUrl: s?.instagram_url || `https://www.instagram.com/${igName.replace("@", "")}/`,
  }
}
