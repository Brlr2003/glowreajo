import type { SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import {
  ORDER_EMAIL_FIELDS,
  getOrderNotificationRecipients,
  sendAdminOrderNotificationEmail,
  sendOrderConfirmationEmail,
  toOrderEmailData,
  type OrderEmailData,
} from "../lib/order-email"

// Runs on the server after checkout completes, so the emails no longer depend on
// the shopper's browser staying open, and they are built from the saved order.
export default async function orderPlacedHandler({ event, container }: any) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const orderId = event.data?.id

  if (!orderId) {
    logger.warn("[OrderPlaced] Event has no order id")
    return
  }

  let data: OrderEmailData
  try {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data: orders } = await query.graph({
      entity: "order",
      fields: ORDER_EMAIL_FIELDS,
      filters: { id: orderId },
    })
    if (!orders?.[0]) {
      logger.warn(`[OrderPlaced] Order ${orderId} not found, no emails sent`)
      return
    }
    data = toOrderEmailData(orders[0])
  } catch (err: any) {
    logger.error(`[OrderPlaced] Could not load order ${orderId}: ${err?.message}`)
    return
  }

  const recipients = await getOrderNotificationRecipients(container)

  // Sent one after the other (not in parallel) to stay under Resend's rate limit.
  try {
    const messageId = await sendOrderConfirmationEmail(data, recipients)
    logger.info(`[OrderPlaced] Confirmation for order #${data.orderId} sent to the customer (${messageId})`)
  } catch (err: any) {
    logger.error(`[OrderPlaced] Customer email for order #${data.orderId} failed: ${err?.message}`)
  }

  try {
    const messageId = await sendAdminOrderNotificationEmail(data, recipients)
    logger.info(`[OrderPlaced] Alert for order #${data.orderId} sent to ${recipients.join(", ")} (${messageId})`)
  } catch (err: any) {
    logger.error(`[OrderPlaced] Store alert for order #${data.orderId} to ${recipients.join(", ")} failed: ${err?.message}`)
  }
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
