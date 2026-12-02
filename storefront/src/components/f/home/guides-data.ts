import { medusaFetch } from "@/lib/medusa-fetch"

// Server side: F's three reading guides on the home and quiz pages, as live blog posts.

export interface Guide {
  slug: string
  title: string
  /** 1 to 3: F's short line for it is hm.guide<n>d. */
  n: number
  band: string
}

const GUIDES = [
  { slug: "how-to-layer-korean-skincare-products-correct-order", band: "pl2" },
  { slug: "korean-skincare-dry-skin-hydration-routine", band: "pl3" },
  { slug: "korean-skincare-acne-prone-skin-gentle-routine", band: "pl4" },
]

/** F's three reading guides, as live posts (their current titles); a post that is gone is left out. */
export async function getGuides(locale: string): Promise<Guide[]> {
  const found = await Promise.all(
    GUIDES.map(async (g: { slug: string; band: string }, i: number): Promise<Guide | null> => {
      try {
        const data = await medusaFetch<{ blog_post: any }>(`/store/blog/${g.slug}?locale=${locale}`, { revalidate: 60 })
        const post = data.blog_post
        return post?.title ? { slug: g.slug, title: String(post.title), n: i + 1, band: g.band } : null
      } catch {
        return null
      }
    })
  )
  return found.filter((g: Guide | null): g is Guide => !!g)
}
