import { validateEmail } from "@/lib/validateEmail"

/** The delivery details: the same fields the store's checkout has always sent to placeOrder (lib/checkout-actions). */
export interface CoInfo {
  firstName: string
  lastName: string
  phone: string
  email: string
  city: string
  address: string
  notes: string
}

export const BLANK_INFO: CoInfo = { firstName: "", lastName: "", phone: "", email: "", city: "", address: "", notes: "" }

/** The cities the store delivers to, in the order the select lists them (names in f.city). */
export const CITIES: string[] = ["amman", "zarqa", "irbid", "aqaba", "salt", "madaba", "karak", "jerash", "mafraq", "tafilah", "ajloun", "maan"]

/** The emailed code: the address it was last sent to, when, and the address that is verified. */
export interface OtpState {
  dest: string
  sentAt: number
  verified: string
}

export const NO_OTP: OtpState = { dest: "", sentAt: 0, verified: "" }

/** A message key under f.co for each field that failed. */
export type InfoErrors = Partial<Record<keyof CoInfo, string>>

/** The store's checks, unchanged: every field but the notes is required, and the email must look like one. */
export function validateInfo(info: CoInfo): InfoErrors {
  const e: InfoErrors = {}
  if (!info.firstName.trim()) e.firstName = "errRequired"
  if (!info.lastName.trim()) e.lastName = "errRequired"
  if (!info.phone.trim()) e.phone = "errRequired"
  if (!info.email.trim()) e.email = "errRequired"
  else if (!validateEmail(info.email)) e.email = "errEmail"
  if (!info.city) e.city = "errRequired"
  if (!info.address.trim()) e.address = "errRequired"
  return e
}
