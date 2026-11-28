import { sectionMetadata } from "@/lib/seo/metadata"

export const generateMetadata = sectionMetadata("/contact", "contactTitle", "contactDescription")

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children
}
