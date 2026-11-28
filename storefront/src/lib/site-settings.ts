import { medusaFetch } from "./medusa-fetch"

export interface SiteSettings {
  announcement_enabled: boolean
  announcement_content: string | null
  phone: string | null
  email: string | null
  whatsapp: string | null
  instagram_handle: string | null
  instagram_url: string | null
  tiktok_url: string | null
  facebook_url: string | null
  about_intro: string | null
  about_story: string | null
  about_values: string | null
  about_kbeauty: string | null
  general_faq: string | null
}

/** What client components use (contact links, the announcement bar), without the long About and FAQ texts. */
export interface PublicSiteSettings {
  phone: string | null
  email: string | null
  whatsapp: string | null
  instagram_handle: string | null
  instagram_url: string | null
  /** The announcement bar's HTML, or null when it is turned off. */
  announcement: string | null
}

export function toPublicSiteSettings(s: SiteSettings | null): PublicSiteSettings | null {
  if (!s) return null
  return {
    phone: s.phone || null,
    email: s.email || null,
    whatsapp: s.whatsapp || null,
    instagram_handle: s.instagram_handle || null,
    instagram_url: s.instagram_url || null,
    announcement: s.announcement_enabled && s.announcement_content ? s.announcement_content : null,
  }
}

export async function getSiteSettings(locale?: string): Promise<SiteSettings | null> {
  try {
    const q = locale ? `?locale=${locale}` : ""
    const data = await medusaFetch<{ site_setting: SiteSettings | null }>(
      `/store/site-settings${q}`,
      { revalidate: 60 }
    )
    return data.site_setting
  } catch {
    return null
  }
}
