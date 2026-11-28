// Dependency-free building blocks shared by all transactional emails.
// Table-based markup with inline styles so Gmail, Outlook and Apple Mail render it the same.

export const EMAIL_COLORS = {
  ink: "#2D2A32",
  muted: "#6B6573",
  line: "#F0EBF4",
  brand: "#B23A74",
  panel: "#FDF4F8",
  canvas: "#FEFAF6",
}

export interface EmailItem {
  title: string
  variant?: string
  quantity: number
  unitPrice: number
}

/** Every customer-supplied value goes through this before it is placed in HTML. */
export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export function formatJOD(amount: number): string {
  return `${(Number(amount) || 0).toFixed(2)} JOD`
}

const cell = `padding: 10px 0; border-bottom: 1px solid ${EMAIL_COLORS.line}; font-size: 14px; vertical-align: top;`

export function itemsTable(items: EmailItem[]): string {
  const rows = items
    .map((item: EmailItem) => {
      const variant = item.variant
        ? `<br><span style="color: ${EMAIL_COLORS.muted}; font-size: 13px;">${escapeHtml(item.variant)}</span>`
        : ""
      return `
        <tr>
          <td style="${cell} color: ${EMAIL_COLORS.ink};">${escapeHtml(item.title)}${variant}</td>
          <td style="${cell} padding-left: 12px; padding-right: 12px; color: ${EMAIL_COLORS.muted}; text-align: center; white-space: nowrap;">&times;&nbsp;${item.quantity}</td>
          <td style="${cell} color: ${EMAIL_COLORS.ink}; text-align: right; white-space: nowrap;">${formatJOD(item.unitPrice * item.quantity)}</td>
        </tr>`
    })
    .join("")

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse;">${rows}</table>`
}

export interface TotalRow {
  label: string
  value: string
  tone?: "normal" | "discount" | "total"
}

export function totalsTable(rows: TotalRow[]): string {
  const body = rows
    .map((row: TotalRow) => {
      const isTotal = row.tone === "total"
      const color = row.tone === "discount" ? EMAIL_COLORS.brand : EMAIL_COLORS.ink
      const style = isTotal
        ? `padding: 12px 0 0; font-size: 17px; font-weight: 700; color: ${EMAIL_COLORS.ink}; border-top: 2px solid ${EMAIL_COLORS.ink};`
        : `padding: 5px 0; font-size: 14px; color: ${color};`
      return `
        <tr>
          <td style="${style}">${escapeHtml(row.label)}</td>
          <td style="${style} text-align: right; white-space: nowrap;">${escapeHtml(row.value)}</td>
        </tr>`
    })
    .join("")

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; margin-top: 8px;">${body}</table>`
}

/** A labelled block of plain lines (address, notes...). Lines are escaped here. */
export function infoPanel(label: string, lines: string[]): string {
  const content = lines.filter(Boolean).map(escapeHtml).join("<br>")
  return `
    <div style="background: ${EMAIL_COLORS.panel}; border-radius: 12px; padding: 16px; margin-top: 16px;">
      <p style="margin: 0 0 6px; font-size: 13px; color: ${EMAIL_COLORS.muted};">${escapeHtml(label)}</p>
      <p style="margin: 0; font-size: 14px; line-height: 1.5; color: ${EMAIL_COLORS.ink};">${content}</p>
    </div>`
}

interface LayoutArgs {
  /** Inbox preview line shown next to the subject. Plain text. */
  preheader: string
  /** Trusted HTML built from the helpers above. */
  body: string
  footer?: string
}

export function emailLayout({ preheader, body, footer }: LayoutArgs): string {
  return `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
  <body style="margin: 0; padding: 0; background: ${EMAIL_COLORS.canvas};">
    <span style="display: none; max-height: 0; overflow: hidden; opacity: 0;">${escapeHtml(preheader)}</span>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background: ${EMAIL_COLORS.canvas};">
      <tr>
        <td align="center" style="padding: 32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 560px; font-family: 'Segoe UI', Helvetica, Arial, sans-serif;">
            <tr>
              <td style="padding: 0 4px 20px; font-size: 22px; font-weight: 700; color: ${EMAIL_COLORS.brand};">GlowReaJo</td>
            </tr>
            <tr>
              <td style="background: #FFFFFF; border-radius: 16px; padding: 28px 24px;">${body}</td>
            </tr>
            <tr>
              <td style="padding: 20px 4px 0; font-size: 12px; line-height: 1.5; color: ${EMAIL_COLORS.muted};">
                ${footer ?? "Authentic Korean skincare, delivered across Jordan."}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}
