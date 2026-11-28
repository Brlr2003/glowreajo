import { Modules } from "@medusajs/framework/utils"

/**
 * Sets the password of an admin user. The email and password come from the
 * environment, so the password never ends up in the repo or in CI logs:
 *
 *   ADMIN_EMAIL=info@glowreajo.com ADMIN_PASSWORD='...' \
 *     docker exec -e ADMIN_EMAIL -e ADMIN_PASSWORD glowreajo-backend \
 *     npx medusa exec ./src/scripts/set-admin-password.ts
 */
export default async function setAdminPassword({ container }: { container: any }) {
  const logger = container.resolve("logger")
  const email = process.env.ADMIN_EMAIL?.trim()
  const password = process.env.ADMIN_PASSWORD

  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD before running this script")
  }

  const auth = container.resolve(Modules.AUTH)
  const result = await auth.updateProvider("emailpass", { entity_id: email, password })

  if (!result?.success) {
    throw new Error(`Could not update the password for ${email}: ${result?.error || "unknown error"}`)
  }
  logger.info(`Password updated for ${email}`)
}
