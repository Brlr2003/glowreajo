import { sectionMetadata } from "@/lib/seo/metadata"

export const generateMetadata = sectionMetadata("/faq", "faqTitle", "faqDescription")

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return children
}
