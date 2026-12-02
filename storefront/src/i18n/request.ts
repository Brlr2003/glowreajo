import { getRequestConfig } from "next-intl/server"
import { routing } from "./routing"
import deepmerge from "deepmerge"

// Direction F's strings live in messages/f/<locale>/<group>.json, one file per page group, each keyed by the
// group's prefix (common: app, nav, cart, ui...; home: hm; shop: sh; ...). They are read as the "f" namespace:
// useTranslations("f") then t("nav.shop"), or useTranslations("f.hm").
const F_GROUPS = ["common", "home", "quiz", "blog", "shop", "product", "checkout", "success", "about", "contact", "faq", "notfound"]

async function loadMessages(locale: string): Promise<Record<string, any>> {
  const base = (await import(`./messages/${locale}.json`)).default
  const groups = await Promise.all(F_GROUPS.map(async (g) => (await import(`./messages/f/${locale}/${g}.json`)).default))
  return { ...base, f: groups.reduce((all: Record<string, any>, g: Record<string, any>) => deepmerge(all, g), {}) }
}

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale
  }

  const localeMessages = await loadMessages(locale)

  // For non-default locales, merge with the default locale as fallback
  // so missing keys gracefully show the other language's text
  if (locale !== routing.defaultLocale) {
    const defaultMessages = await loadMessages(routing.defaultLocale)
    return {
      locale,
      messages: deepmerge(defaultMessages, localeMessages),
    }
  }

  return {
    locale,
    messages: localeMessages,
  }
})
