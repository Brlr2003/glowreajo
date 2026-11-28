import { sectionMetadata } from "@/lib/seo/metadata"

export const generateMetadata = sectionMetadata("/about", "aboutTitle", "aboutDescription")

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children
}
