/**
 * A brand name as customers know it. Some products were imported with a "BOF-" prefix
 * ("BOF-Beauty Of Joseon"); the clean fix is in the admin data, this keeps it out of what we publish.
 */
export function cleanBrand(name: string | null | undefined): string {
  return (name || "").replace(/^BOF-/i, "").trim()
}
