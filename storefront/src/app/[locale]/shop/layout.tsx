import { sectionMetadata } from "@/lib/seo/metadata"

export const generateMetadata = sectionMetadata("/shop", "shopTitle", "shopDescription")

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children
}
