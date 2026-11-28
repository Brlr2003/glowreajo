import { BLOG_MODULE } from "../../../modules/blog"
import { localizeArray } from "../../helpers/localize"

const BLOG_FIELDS = ["title", "excerpt", "content", "author", "tags", "seo_title", "seo_description"]
const DEFAULT_LIMIT = 50
const MAX_LIMIT = 100

/** Published posts, newest first. Pages with ?limit (max 100) and ?offset; count is the total. */
export async function GET(req: any, res: any) {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`)
    const locale = url.searchParams.get("locale") || "en"
    const limit = Math.min(Math.max(parseInt(url.searchParams.get("limit") || "", 10) || DEFAULT_LIMIT, 1), MAX_LIMIT)
    const offset = Math.max(parseInt(url.searchParams.get("offset") || "", 10) || 0, 0)
    const blogService = req.scope.resolve(BLOG_MODULE) as any
    const [posts, count] = await blogService.listAndCountBlogPosts(
      { status: "published" },
      {
        // id breaks ties so posts published at the same moment keep their place across pages
        order: { published_at: "DESC", id: "ASC" },
        take: limit,
        skip: offset,
      }
    )
    res.json({ blog_posts: localizeArray(posts, locale, BLOG_FIELDS), count, limit, offset })
  } catch (error: any) {
    res.status(500).json({ message: error.message })
  }
}
