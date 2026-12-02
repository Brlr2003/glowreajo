/** Arabic-Indic and Persian digits to Western ones (an Arabic keyboard types ٠٧٩). */
export function westDigits(s: string | null | undefined): string {
  return String(s ?? "")
    .replace(/[٠-٩]/g, (d: string) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d: string) => String(d.charCodeAt(0) - 0x06f0))
}

/** The 9-digit national number (7XXXXXXXX) from whatever was typed: +962, 00962, a leading 0, spaces. */
function phoneCore(raw: string): string {
  let d = westDigits(raw).replace(/\D/g, "")
  if (d.startsWith("00962")) d = d.slice(5)
  else if (d.startsWith("962") && d.length > 9) d = d.slice(3)
  if (d.startsWith("0")) d = d.slice(1)
  return d
}

/**
 * How a phone number reads on screen: "+962 7 9123 4567", the way the store writes its own number, or "+962 " and
 * what was typed when it is not 9 digits. Display only: the order keeps exactly what was typed.
 */
export function showPhone(raw: string | null | undefined): string {
  const typed = String(raw ?? "").trim()
  if (!typed) return ""
  const d = phoneCore(typed)
  return d.length === 9 ? `+962 ${d.charAt(0)} ${d.slice(1, 5)} ${d.slice(5)}` : `+962 ${typed}`
}
