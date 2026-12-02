import { BLOG_MODULE } from "../modules/blog"
import { SITE_SETTINGS_MODULE } from "../modules/site-settings"

// December 2026: GlowReaJo became Glowrea, in Arabic غلوريا. This step renames the store in text that lives in
// the database: every blog post (text, SEO fields, tags, authors) and the site settings (about page, FAQ,
// announcement). Lowercase domains and handles (glowreajo.com, @glowreajo) are left alone, and running it again
// changes nothing. The deploy runs it when this file changes (glowreajo.rebrand-glowrea).

// The Latin name, but not inside a link, handle or domain. In Arabic fields it becomes the Arabic name.
const LATIN = /(?<![/@.\w-])(?:GlowReaJ[oO]|GLOWREAJO)(?![\w-]|\.com)/g
// The Arabic spellings used so far.
const ARABIC_RULES: [RegExp, string][] = [
  [/غلو\s?ريجو|جلو\s?ريجو/g, "غلوريا"],
  [/(غلوريا|جلوريا) جو(?![؀-ۿ])/g, "غلوريا"],
]

export function rename(text: string, arabic = false): string {
  const latin = text.replace(LATIN, (m: string) => (arabic ? "غلوريا" : m === "GLOWREAJO" ? "GLOWREA" : "Glowrea"))
  return ARABIC_RULES.reduce((s, [re, to]) => s.replace(re, to), latin)
}

function renamed(record: any, fields: string[]): Record<string, any> | null {
  const changes: Record<string, any> = {}
  for (const field of fields) {
    const value = record[field]
    const arabic = field.endsWith("_ar")
    if (typeof value === "string") {
      const next = rename(value, arabic)
      if (next !== value) changes[field] = next
    } else if (Array.isArray(value) && value.every((v: any) => typeof v === "string")) {
      const next = value.map((v: string) => rename(v, arabic))
      if (next.some((v: string, i: number) => v !== value[i])) changes[field] = next
    }
  }
  return Object.keys(changes).length ? changes : null
}

const BLOG_FIELDS = [
  "title", "excerpt", "content", "seo_title", "seo_description", "author", "tags",
  "title_ar", "excerpt_ar", "content_ar", "seo_title_ar", "seo_description_ar", "author_ar", "tags_ar",
]

const SETTINGS_FIELDS = [
  "announcement_content", "announcement_content_ar",
  "about_intro", "about_intro_ar", "about_story", "about_story_ar",
  "about_values", "about_values_ar", "about_kbeauty", "about_kbeauty_ar",
  "general_faq", "general_faq_ar",
]

export default async function rebrandGlowrea({ container }: { container: any }) {
  const logger = container.resolve("logger")

  const blogService = container.resolve(BLOG_MODULE) as any
  const posts = await blogService.listBlogPosts({}, { take: 5000 })
  let postsChanged = 0
  for (const post of posts) {
    const changes = renamed(post, BLOG_FIELDS)
    if (!changes) continue
    await blogService.updateBlogPosts({ id: post.id, ...changes })
    postsChanged++
    logger.info(`  ✓ Renamed in post ${post.slug}: ${Object.keys(changes).join(", ")}`)
  }

  const settingsService = container.resolve(SITE_SETTINGS_MODULE) as any
  const settings = await settingsService.listSiteSettings({}, { take: 10 })
  let settingsChanged = 0
  for (const setting of settings) {
    const changes = renamed(setting, SETTINGS_FIELDS)
    if (!changes) continue
    await settingsService.updateSiteSettings({ id: setting.id, ...changes })
    settingsChanged++
    logger.info(`  ✓ Renamed in site settings (${setting.key}): ${Object.keys(changes).join(", ")}`)
  }

  logger.info(`Rebrand to Glowrea complete. Posts changed: ${postsChanged} of ${posts.length}, site settings changed: ${settingsChanged}`)
}
