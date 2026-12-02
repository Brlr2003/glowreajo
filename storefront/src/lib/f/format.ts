// F's text formats, shared by the server and the browser.

const AR_MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"]
const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

const r2 = (n: number): number => Math.round((Number(n) || 0) * 100) / 100

/** "14.25 دينار" / "14.25 JOD". A negative amount keeps its minus beside the digits in Arabic too. */
export function money(n: number, locale: string): string {
  const v = r2(n)
  const abs = Math.abs(v).toFixed(2)
  const num = v < 0 ? "⁦−" + abs + "⁩" : abs
  return locale === "ar" ? `${num} دينار` : `${num} JOD`
}

/** "20 شباط 2026" / "20 February 2026", in Jordan time so the server (UTC) and the browser print the same day. */
export function fDate(iso: string | null | undefined, locale: string): string {
  if (!iso) return ""
  const d = new Date(iso)
  if (isNaN(d.getTime())) return ""
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Amman", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(d)
  const get = (t: string): number => Number(parts.find((p: Intl.DateTimeFormatPart) => p.type === t)?.value)
  const month = (locale === "ar" ? AR_MONTHS : EN_MONTHS)[get("month") - 1]
  return `${get("day")} ${month} ${get("year")}`
}

/** A count of products: "منتج واحد", "منتجين", "3 منتجات", "12 منتج" / "1 item", "3 items". */
export function items(n: number, locale: string): string {
  const c = Math.max(0, Math.round(Number(n) || 0))
  if (locale !== "ar") return c === 1 ? "1 item" : `${c} items`
  if (c === 0) return "ولا منتج"
  if (c === 1) return "منتج واحد"
  if (c === 2) return "منتجين"
  if (c <= 10) return `${c} منتجات`
  return `${c} منتج`
}

/** F's four plate tints, taken in turn down a list: pl1 butter, pl2 lilac, pl3 pink, pl4 mint. */
export function plateCls(index: number): string {
  return "pl" + ((Math.abs(Math.floor(Number(index) || 0)) % 4) + 1)
}

/** The value for the current language from { ar, en }, falling back to the other one when empty. */
export function L(pair: { ar?: string; en?: string } | null | undefined, locale: string): string {
  if (!pair) return ""
  const own = locale === "ar" ? pair.ar : pair.en
  return own || (locale === "ar" ? pair.en : pair.ar) || ""
}
