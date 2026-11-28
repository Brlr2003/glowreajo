import { medusaFetch } from "./medusa-fetch"

const PAGE_SIZE = 100

/**
 * Every published post in one language, newest first, following the API's pages.
 * Stops on a short page or a page with nothing new, so an API that ignores offset can't loop.
 * Returns what it has so far if a request fails.
 */
export async function getAllBlogPosts(locale: string, revalidate = 300): Promise<any[]> {
  const posts: any[] = []
  const seen = new Set<string>()
  for (let offset = 0; offset < 5000; offset += PAGE_SIZE) {
    let page: any[]
    try {
      const data = await medusaFetch<{ blog_posts: any[] }>(
        `/store/blog?locale=${locale}&limit=${PAGE_SIZE}&offset=${offset}`,
        { revalidate }
      )
      page = data.blog_posts || []
    } catch {
      break
    }
    const fresh = page.filter((post: any) => !seen.has(post.id))
    fresh.forEach((post: any) => seen.add(post.id))
    posts.push(...fresh)
    if (page.length < PAGE_SIZE || fresh.length === 0) break
  }
  return posts
}

/** The fields a post card shows, so list pages don't send every article's full text to the browser. */
export function toBlogCard(post: any) {
  const { id, slug, title, excerpt, cover_image, tags, published_at, author } = post
  return { id, slug, title, excerpt, cover_image, tags, published_at, author }
}
