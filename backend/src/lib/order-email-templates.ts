import {
  EMAIL_COLORS as C,
  emailLayout,
  escapeHtml,
  formatJOD,
  infoPanel,
  itemsTable,
  totalsTable,
  type EmailItem,
  type TotalRow,
} from "./email-layout"

export interface OrderEmailData {
  /** Medusa order id, unique across environments. */
  id: string
  /** Human order number shown to people (display_id). */
  orderId: string
  email: string
  name: string
  phone?: string
  address: string
  city: string
  items: EmailItem[]
  subtotal: number
  shipping: number
  discount: number
  total: number
  promoCode?: string
  notes?: string
}

interface RenderedEmail {
  subject: string
  html: string
}

// The checkout stores the city key from its dropdown (e.g. "maan").
const CITY_NAMES: Record<string, string> = {
  amman: "Amman", zarqa: "Zarqa", irbid: "Irbid", aqaba: "Aqaba", salt: "Salt", madaba: "Madaba",
  karak: "Karak", jerash: "Jerash", mafraq: "Mafraq", tafilah: "Tafilah", ajloun: "Ajloun", maan: "Ma'an",
}

export function cityName(city: string): string {
  return CITY_NAMES[city.toLowerCase().trim()] || city
}

/** Customers type 07X..., 7X... or +962 7X...; returns "+962 79 123 4567" for display and the digits wa.me needs. */
export function normalizePhone(raw?: string): { display: string; digits: string } | null {
  let digits = (raw || "").replace(/\D/g, "")
  if (digits.startsWith("00")) digits = digits.slice(2)
  if (digits.startsWith("0")) digits = `962${digits.slice(1)}`
  else if (digits.length === 9 && !digits.startsWith("962")) digits = `962${digits}`
  if (digits.length < 8) return null
  const isJordanMobile = digits.length === 12 && digits.startsWith("962")
  const display = isJordanMobile
    ? `+962 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`
    : `+${digits}`
  return { display, digits }
}

function totalRows(data: OrderEmailData): TotalRow[] {
  const rows: TotalRow[] = [{ label: "Subtotal", value: formatJOD(data.subtotal) }]
  if (data.discount > 0) {
    const label = data.promoCode ? `Discount (${data.promoCode})` : "Discount"
    rows.push({ label, value: `-${formatJOD(data.discount)}`, tone: "discount" })
  }
  rows.push({ label: "Delivery", value: data.shipping > 0 ? formatJOD(data.shipping) : "Free" })
  rows.push({ label: "Total", value: formatJOD(data.total), tone: "total" })
  return rows
}

const heading = (text: string) =>
  `<h1 style="margin: 0 0 6px; font-size: 22px; line-height: 1.3; color: ${C.ink};">${text}</h1>`
const lead = (html: string) =>
  `<p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: ${C.muted};">${html}</p>`
const button = (href: string, label: string) =>
  `<a href="${escapeHtml(href)}" style="display: inline-block; margin: 12px 8px 0 0; padding: 9px 16px; border-radius: 999px; background: ${C.brand}; color: #FFFFFF; font-size: 14px; font-weight: 600; text-decoration: none;">${label}</a>`

export function customerOrderEmail(data: OrderEmailData): RenderedEmail {
  const firstName = data.name.split(" ")[0] || data.name
  const phone = normalizePhone(data.phone)
  const body = [
    heading(`Thanks for your order, ${escapeHtml(firstName)}!`),
    lead(`Order #${escapeHtml(data.orderId)} is confirmed. We're preparing it now, and it will reach you within 1-5 business days.`),
    itemsTable(data.items),
    totalsTable(totalRows(data)),
    infoPanel("Payment", [`Cash on delivery. Please have ${formatJOD(data.total)} ready when your order arrives.`]),
    infoPanel("Delivering to", [data.name, data.address, cityName(data.city), phone?.display || ""]),
    data.notes ? infoPanel("Your notes", [data.notes]) : "",
  ].join("")

  return {
    subject: `Your GlowReaJo order #${data.orderId} is confirmed`,
    html: emailLayout({
      preheader: `Order #${data.orderId}: ${formatJOD(data.total)}, cash on delivery.`,
      body,
      footer: "Questions about your order? Reply to this email and we'll get back to you.",
    }),
  }
}

export function adminOrderEmail(data: OrderEmailData): RenderedEmail {
  const phone = normalizePhone(data.phone)
  const itemCount = data.items.reduce((sum: number, item: EmailItem) => sum + item.quantity, 0)
  const city = cityName(data.city)
  const contactButtons = phone
    ? `<div>${button(`tel:+${phone.digits}`, "Call customer")}${button(`https://wa.me/${phone.digits}`, "WhatsApp customer")}</div>`
    : ""
  const body = [
    heading(`New order #${escapeHtml(data.orderId)}`),
    lead(`${formatJOD(data.total)} to collect on delivery. ${itemCount} ${itemCount === 1 ? "item" : "items"} going to ${escapeHtml(city)}.`),
    infoPanel("Customer", [data.name, phone?.display || data.phone || "No phone given", data.email]),
    contactButtons,
    infoPanel("Delivery address", [data.address, city]),
    data.notes ? infoPanel("Customer notes", [data.notes]) : "",
    `<div style="height: 20px;"></div>`,
    itemsTable(data.items),
    totalsTable(totalRows(data)),
  ].join("")

  return {
    subject: `New order #${data.orderId}: ${data.name}, ${formatJOD(data.total)}`,
    html: emailLayout({
      preheader: `${data.name} in ${city}, ${formatJOD(data.total)} cash on delivery.`,
      body,
      footer: "Reply to this email to write to the customer directly.",
    }),
  }
}

export function shipmentEmail(data: { name: string; orderId: string }): RenderedEmail {
  const body = [
    heading("Your order is on its way"),
    lead(`Hi ${escapeHtml(data.name)}, order #${escapeHtml(data.orderId)} has been shipped and will reach you soon.`),
    infoPanel("Payment", ["Cash on delivery. Please have the amount ready for the courier."]),
  ].join("")

  return {
    subject: `Your GlowReaJo order #${data.orderId} is on its way`,
    html: emailLayout({ preheader: `Order #${data.orderId} has been shipped.`, body }),
  }
}
