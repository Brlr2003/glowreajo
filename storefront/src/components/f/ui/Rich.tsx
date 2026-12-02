// Store HTML (blog posts, about text, FAQ answers, product texts) in F's reading style. The HTML comes from the
// store's own admin, so it renders on the server as is (crawlers read it), with two touches: links to glowreajo.com
// become site paths, and other http links open in a new tab.

const SITE = /href="https?:\/\/(?:www\.)?glowreajo\.com(\/[^"]*)?"/gi
const OUTSIDE = /<a\s+(?![^>]*target=)([^>]*href="https?:\/\/[^"]*"[^>]*)>/gi

export function tidyStoreHtml(src: string): string {
  return String(src || "")
    .replace(SITE, (_m: string, path?: string) => `href="${path || "/"}"`)
    .replace(OUTSIDE, (_m: string, attrs: string) => `<a ${attrs} target="_blank" rel="noopener noreferrer">`)
}

export function Rich({ html, as = "div", className }: { html: string; as?: "div" | "section" | "article"; className?: string }) {
  const Tag = as
  return <Tag className={"rich" + (className ? " " + className : "")} dangerouslySetInnerHTML={{ __html: tidyStoreHtml(html) }} />
}
