import { FROM_EMAIL, sendEmail } from "./resend"
import { SITE_SETTINGS_MODULE } from "../modules/site-settings"
import {
  adminOrderEmail,
  customerOrderEmail,
  shipmentEmail,
  type OrderEmailData,
} from "./order-email-templates"

export type { OrderEmailData }

/** Fields query.graph needs to build the order emails. The order module computes the totals. */
export const ORDER_EMAIL_FIELDS = [
  "id",
  "display_id",
  "email",
  "metadata",
  "item_subtotal",
  "shipping_total",
  "discount_total",
  "total",
  "items.title",
  "items.product_title",
  "items.variant_title",
  "items.quantity",
  "items.unit_price",
  "items.adjustments.code",
  "shipping_address.first_name",
  "shipping_address.last_name",
  "shipping_address.address_1",
  "shipping_address.city",
  "shipping_address.phone",
]

const GENERIC_VARIANT_TITLES = new Set(["default", "default variant", "default title"])
const DEFAULT_NOTIFICATION_EMAIL = "info@glowreajo.com"

/** Totals come back as plain numbers or as Medusa BigNumber objects, depending on the code path. */
function toNumber(value: any): number {
  const n = Number(value?.numeric ?? value ?? 0)
  return Number.isFinite(n) ? n : 0
}

export function toOrderEmailData(order: any): OrderEmailData {
  const address = order.shipping_address || {}
  const lineItems: any[] = order.items || []

  const items = lineItems.map((item: any) => {
    const title = item.product_title || item.title || "Item"
    const variant = String(item.variant_title || "").trim()
    const showVariant = variant && variant !== title && !GENERIC_VARIANT_TITLES.has(variant.toLowerCase())
    return {
      title,
      variant: showVariant ? variant : undefined,
      quantity: toNumber(item.quantity),
      unitPrice: toNumber(item.unit_price),
    }
  })

  const promoCodes = new Set<string>()
  lineItems.forEach((item: any) => (item.adjustments || []).forEach((adj: any) => adj?.code && promoCodes.add(adj.code)))

  return {
    id: order.id,
    orderId: String(order.display_id ?? order.id),
    email: order.email,
    name: [address.first_name, address.last_name].filter(Boolean).join(" ") || "Customer",
    phone: address.phone || undefined,
    address: address.address_1 || "",
    city: address.city || "",
    items,
    subtotal: toNumber(order.item_subtotal),
    shipping: toNumber(order.shipping_total),
    discount: toNumber(order.discount_total),
    total: toNumber(order.total),
    promoCode: Array.from(promoCodes).join(", ") || undefined,
    notes: order.metadata?.order_notes || undefined,
  }
}

function parseEmails(value?: string | null): string[] {
  return (value || "")
    .split(/[,;\s]+/)
    .map((email: string) => email.trim())
    .filter((email: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
}

/**
 * Who gets the "new order" alert: ORDER_NOTIFICATION_EMAILS (comma separated) if set,
 * otherwise the contact email from Site Settings in the admin, otherwise info@glowreajo.com.
 */
export async function getOrderNotificationRecipients(container: any): Promise<string[]> {
  const fromEnv = parseEmails(process.env.ORDER_NOTIFICATION_EMAILS)
  if (fromEnv.length) return fromEnv

  try {
    const service = container.resolve(SITE_SETTINGS_MODULE)
    const [settings] = await service.listSiteSettings({ key: "main" }, { take: 1 })
    const fromSettings = parseEmails(settings?.email)
    if (fromSettings.length) return fromSettings
  } catch {
    // Site settings are optional; fall back to the default inbox.
  }
  return [DEFAULT_NOTIFICATION_EMAIL]
}

/** Customer confirmation. Replies go to the store inbox rather than the no-reply sender. */
export async function sendOrderConfirmationEmail(data: OrderEmailData, replyTo?: string[]) {
  const { subject, html } = customerOrderEmail(data)
  return sendEmail({
    from: `GlowReaJo <${FROM_EMAIL}>`,
    to: data.email,
    subject,
    html,
    replyTo,
    idempotencyKey: `order-confirmation/${data.id}`,
  })
}

/** Store alert. Replying to it writes to the customer. */
export async function sendAdminOrderNotificationEmail(data: OrderEmailData, recipients: string[]) {
  const { subject, html } = adminOrderEmail(data)
  return sendEmail({
    from: `GlowReaJo Orders <${FROM_EMAIL}>`,
    to: recipients,
    subject,
    html,
    replyTo: data.email,
    idempotencyKey: `order-alert/${data.id}`,
  })
}

export async function sendShipmentNotificationEmail(data: { email: string; name: string; orderId: string }) {
  const { subject, html } = shipmentEmail(data)
  return sendEmail({ from: `GlowReaJo <${FROM_EMAIL}>`, to: data.email, subject, html })
}
