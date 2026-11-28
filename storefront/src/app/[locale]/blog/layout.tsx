import { sectionMetadata } from "@/lib/seo/metadata"

export const generateMetadata = sectionMetadata("/blog", "blogTitle", "blogDescription")

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children
}
