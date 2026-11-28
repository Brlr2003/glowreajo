import { getSiteSettings } from "@/lib/site-settings"
import { AboutContent, type ValueCard } from "@/components/about/AboutContent"

function parseValues(raw: string | null | undefined): ValueCard[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

// Rendered on the server so the About text is in the HTML that crawlers and AI answer engines read.
export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const settings = await getSiteSettings(locale)

  return (
    <AboutContent
      intro={settings?.about_intro || ""}
      story={settings?.about_story || ""}
      values={parseValues(settings?.about_values)}
      kbeauty={settings?.about_kbeauty || ""}
    />
  )
}
