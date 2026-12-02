import { norm } from "@/components/f/layout/search"

// The store's general questions (Site Settings, general_faq) sorted into F's FAQ topics. F's prototype grouped them
// by their place in the list; here each question is matched by its words in both languages, so a question the
// admin adds, moves or rewords still lands in the right topic (anything unknown goes to "More questions").
// For today's eleven questions the result is exactly F's grouping and order.

export interface QA {
  q: string
  a: string
}

export interface FaqEntry {
  id: string
  q: string
  a: string
}

export type Topic = "order" | "products" | "skin" | "other"

/** One block on the FAQ page: a topic of the general questions, a category's or a product's own questions. */
export interface FaqGroup {
  id: string
  kind: "topic" | "cat" | "prod"
  title: string
  icon: string
  tone: string
  /** The category or product page, for their groups. */
  href?: string
  items: FaqEntry[]
}

interface Rule {
  topic: Exclude<Topic, "other">
  re: RegExp
}

// Matched against the question in normal form (norm(): lower case, one alef, ه for ة, ي for ئ, no marks).
// The order inside a topic follows the rules: delivery, payment, returns, codes; and so on.
const RULES: Rule[] = [
  { topic: "order", re: /deliver|ship|توصيل|توصل|شحن/ },
  { topic: "order", re: /\bpay|cash|دفع|كاش/ },
  { topic: "order", re: /return|exchange|refund|ارجاع|استبدال|استرجاع|ترجيع/ },
  { topic: "order", re: /promo|coupon|discount|voucher|ترويج|خصم|كوبون/ },
  { topic: "products", re: /authentic|original|genuine|fake|اصلي|مقلد|تقليد/ },
  { topic: "products", re: /shelf life|expir|صلاحيه|انتهاء/ },
  { topic: "products", re: /storage|store (my|them|it|the|your)|خزن|تخزين/ },
  { topic: "skin", re: /apply|layer|ترتيب|تطبيق/ },
  { topic: "skin", re: /sensitive|حساس/ },
  { topic: "skin", re: /result|نتايج|نتيجه/ },
  { topic: "skin", re: /sunscreen|spf|\bsun\b|واقي|شمس/ },
]

const TOPICS: { id: Topic; icon: string; tone: string }[] = [
  { id: "order", icon: "truck", tone: "pl1" },
  { id: "products", icon: "shield", tone: "pl2" },
  { id: "skin", icon: "drop", tone: "pl3" },
  { id: "other", icon: "help", tone: "pl4" },
]

interface Ranked {
  e: FaqEntry
  i: number
  rule: number
  topic: Topic
}

function rank(list: QA[]): Ranked[] {
  return list.map((x: QA, i: number): Ranked => {
    const n = norm(x.q)
    const rule = RULES.findIndex((r: Rule) => r.re.test(n))
    return { e: { id: "q" + i, q: x.q, a: x.a }, i, rule, topic: rule < 0 ? "other" : RULES[rule].topic }
  })
}

const byRule = (a: Ranked, b: Ranked): number => (a.rule < 0 ? 99 : a.rule) - (b.rule < 0 ? 99 : b.rule) || a.i - b.i

/** The general questions in F's topics (only topics that have questions), without their titles. */
export function topicGroups(list: QA[]): Omit<FaqGroup, "title">[] {
  const ranked = rank(list)
  return TOPICS.map((tp: { id: Topic; icon: string; tone: string }) => ({
    id: tp.id,
    kind: "topic" as const,
    icon: tp.icon,
    tone: tp.tone,
    items: ranked.filter((r: Ranked) => r.topic === tp.id).sort(byRule).map((r: Ranked) => r.e),
  })).filter((g: Omit<FaqGroup, "title">) => g.items.length > 0)
}

/** The contact page's three: the first question about delivery, about payment and about returns. */
export function faqTeaser(list: QA[]): FaqEntry[] {
  const ranked = rank(list)
  return [0, 1, 2].flatMap((rule: number) => {
    const hit = ranked.find((r: Ranked) => r.rule === rule)
    return hit ? [hit.e] : []
  })
}

/** A safe piece of an element id from a handle ("masks-&-treatments" to "masks-treatments"). */
export function idPart(s: string): string {
  return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}
