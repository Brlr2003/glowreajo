import { readFileSync } from "fs"
import { join } from "path"
import { BLOG_MODULE } from "../modules/blog"
import { NEW_BLOGS, AUTHOR, AUTHOR_AR } from "./blogs-data"
import type { BlogSeed } from "./blogs-data"

// The 50 posts dated 2026-05-18 to 2026-11-30 (about 1.3 MB). They are read as JSON at run time, so neither the
// build nor ts-node on the 2GB server has to type-check a file that size. A missing file fails the step, and the
// deploy runs it again next time.
function readBlogBatch(name: string): BlogSeed[] {
  for (const dir of [__dirname, join(process.cwd(), "src", "scripts")]) {
    try {
      return JSON.parse(readFileSync(join(dir, name), "utf8"))
    } catch (e: any) {
      if (e?.code !== "ENOENT") throw e
    }
  }
  throw new Error(`${name} not found next to the seed script`)
}

const ALL_BLOGS: BlogSeed[] = [...NEW_BLOGS, ...readBlogBatch("blogs-data-2026-h2.json")]

// The seed is create-only, so edits to a live post never reach the server. Exception: these posts take their
// content and content_ar from the file again when those differ (added to say GlowReaJo is the only distributor
// of La Vie JAD in Jordan). Every other field, and every other post, is left as the admin last saved it.
const REFRESH_FROM_FILE = [
  "face-mist-hydration-does-it-work",
  "tea-tree-oil-for-acne-what-evidence-says",
]

export default async function seedBlogs({ container }: { container: any }) {
  const logger = container.resolve("logger")
  const blogService = container.resolve(BLOG_MODULE) as any

  logger.info(`Seeding ${ALL_BLOGS.length} blog posts (idempotent by slug)...`)

  let created = 0
  let updated = 0
  let skipped = 0

  for (const post of ALL_BLOGS) {
    const [existing] = await blogService.listAndCountBlogPosts(
      { slug: post.slug },
      { take: 1 }
    )

    if (existing.length > 0) {
      const current = existing[0]
      const changed = current.content !== post.content || current.content_ar !== post.content_ar
      if (REFRESH_FROM_FILE.includes(post.slug) && changed) {
        await blogService.updateBlogPosts({
          id: current.id,
          content: post.content,
          content_ar: post.content_ar,
        })
        updated++
        logger.info(`  ✓ Updated content: ${post.slug}`)
      } else {
        skipped++
      }
      continue
    }

    await blogService.createBlogPosts({
      ...post,
      author: AUTHOR,
      author_ar: AUTHOR_AR,
      status: "published",
    })
    created++
    logger.info(`  ✓ Created: ${post.slug}`)
  }

  logger.info(`Blog seed complete. Created: ${created}, Updated: ${updated}, Skipped (already existed): ${skipped}`)
}
