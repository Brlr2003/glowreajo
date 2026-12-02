import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts")

// Crawlers matching this get each page's title, description, canonical and hreflang inside <head>.
// Everyone else gets them streamed, which on a cold product, category or blog page lands after <head>,
// where crawlers that don't run JavaScript (GPTBot, ClaudeBot, PerplexityBot...) can miss them.
// "bot|crawl|spider|preview" covers Googlebot, Bingbot and the AI crawlers; the rest are Next's defaults
// and AI fetchers without "bot" in their name.
const HTML_LIMITED_BOTS =
  /bot|crawl|spider|slurp|preview|[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|facebookexternalhit|facebookcatalog|meta-external|WhatsApp|vkShare|tumblr|ia_archiver|googleweblight|Yeti|yandex|sogou|ChatGPT-User|Perplexity-User|Claude-User|MistralAI-User|anthropic-ai|cohere-ai/i

const nextConfig: NextConfig = {
  output: "standalone",
  htmlLimitedBots: HTML_LIMITED_BOTS,
  // The site's own images (product cutouts and F's photos in /f, logos in /brand) can sit in Cloudflare's and the
  // browser's cache for a week. Next sends public files with max-age=0, so Cloudflare asked the busy 2 GB server again
  // on every view and each tiny cutout took seconds on a cold page.
  async headers() {
    const week = "public, max-age=604800, stale-while-revalidate=604800"
    return [
      { source: "/f/:path*", headers: [{ key: "Cache-Control", value: week }] },
      { source: "/brand/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ]
  },
  // The routine quiz launched at /gloria for an hour on 2026-12-02 before moving to /routine.
  async redirects() {
    return [{ source: "/:locale(ar|en)/gloria", destination: "/:locale/routine", permanent: true }]
  },
  images: {
    // WebP only: AVIF takes many times longer to encode, and the 2 GB server encoded every size of every photo
    // on first view (pages and even static files waited behind it). Cutouts and F's photos skip the optimizer.
    formats: ["image/webp"],
    minimumCacheTTL: 2592000,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "localhost",
      },
    ],
  },
}

export default withNextIntl(nextConfig)
