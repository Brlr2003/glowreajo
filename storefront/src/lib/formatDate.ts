// Dates are printed in Jordan time on the server and in the browser alike. Without a fixed time zone the server
// (UTC) and a visitor's browser can print different days for the same post (a post saved at midnight in Amman is
// 21:00 or 23:00 UTC the day before), which shows crawlers the wrong date and breaks React hydration.
const STORE_TIME_ZONE = "Asia/Amman"

export function formatStoreDate(iso: string | null | undefined, locale: string): string | null {
  if (!iso) return null
  return new Date(iso).toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: STORE_TIME_ZONE,
  })
}
