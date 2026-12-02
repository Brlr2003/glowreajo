import type { Metadata } from "next"
import { getLocale, getTranslations } from "next-intl/server"
import { getFCatalog } from "@/lib/f/data"
import type { FProduct } from "@/lib/f/types"
import { makePicker } from "@/components/f/home/pick"
import { NotFoundView, type NfCutout } from "@/components/f/notfound/NotFoundView"

// F's picks for the 404 (F ids): the most loved, and three cutouts for the head. Sold out ones give way to an
// in-stock product of the same kind (components/f/home/pick.ts).
const PICKS = ["p10", "p03", "p06", "p08"]
const ART = ["p05", "p10", "p03"]

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const t = await getTranslations({ locale, namespace: "f.nf" })
  return { title: t("crumb"), robots: { index: false, follow: true } }
}

/**
 * The store's 404 (unknown addresses reach it through [...rest]/page.tsx, which calls notFound(), so the status
 * stays 404), rendered on the server inside the normal header and footer.
 */
export default async function NotFound() {
  const locale = await getLocale()
  // The same cached request as the layout's catalog.
  const { products } = await getFCatalog(locale)
  const { pick } = makePicker(products)

  const used = new Set<string>()
  const picks: FProduct[] = []
  for (const ref of PICKS) {
    const r = pick(ref, {}, used)
    if (!r) continue
    used.add(r.p.h)
    picks.push(r.p)
  }
  // Fewer than four in stock: fill up from the store order.
  for (const p of products) {
    if (picks.length >= PICKS.length) break
    if (p.inStock && !used.has(p.h)) {
      used.add(p.h)
      picks.push(p)
    }
  }

  const artUsed = new Set<string>()
  const art: NfCutout[] = []
  for (const ref of ART) {
    const r = pick(ref, { img: true }, artUsed)
    if (!r || !r.p.img) continue
    artUsed.add(r.p.h)
    art.push({ h: r.p.h, img: r.p.img })
  }

  return <NotFoundView picks={picks} art={art} />
}
