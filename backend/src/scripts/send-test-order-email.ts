import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { FROM_EMAIL, sendEmail } from "../lib/resend"
import { getOrderNotificationRecipients } from "../lib/order-email"
import { adminOrderEmail, customerOrderEmail, type OrderEmailData } from "../lib/order-email-templates"

// Sends a sample of both order emails to the order-alert inbox, to check that
// Resend and the recipient address are set up. Resend's error is logged if not.
//   npx medusa exec ./src/scripts/send-test-order-email.ts
export default async function sendTestOrderEmail({ container }: { container: any }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const recipients = await getOrderNotificationRecipients(container)

  const sample: OrderEmailData = {
    id: `test_${Date.now()}`,
    orderId: "TEST",
    email: recipients[0],
    name: "Test Customer",
    phone: "0791234567",
    address: "Rainbow Street, building 12",
    city: "amman",
    items: [
      { title: "COSRX Low pH Good Morning Gel Cleanser", variant: "150ml", quantity: 1, unitPrice: 11.5 },
      { title: "SKIN1004 Madagascar Centella Mask Sheet", quantity: 2, unitPrice: 3.5 },
    ],
    subtotal: 18.5,
    shipping: 2,
    discount: 0,
    total: 20.5,
    notes: "This is a test email. No order was created.",
  }

  const emails = [
    { label: "store alert", rendered: adminOrderEmail(sample) },
    { label: "customer confirmation", rendered: customerOrderEmail(sample) },
  ]

  for (const { label, rendered } of emails) {
    try {
      const messageId = await sendEmail({
        from: `GlowReaJo <${FROM_EMAIL}>`,
        to: recipients,
        subject: `[Test] ${rendered.subject}`,
        html: rendered.html,
      })
      logger.info(`Sent test ${label} to ${recipients.join(", ")} (Resend id ${messageId})`)
    } catch (err: any) {
      logger.error(`Test ${label} to ${recipients.join(", ")} failed: ${err?.message}`)
    }
  }
}
