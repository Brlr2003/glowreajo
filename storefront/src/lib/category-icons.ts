import {
  Droplets,
  FlaskConical,
  Pipette,
  Layers,
  Sun,
  Leaf,
  Package,
  Sparkles,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

const iconMap: Record<string, LucideIcon> = {
  droplets: Droplets,
  flask: FlaskConical,
  pipette: Pipette,
  layers: Layers,
  sun: Sun,
  leaf: Leaf,
  package: Package,
  sparkles: Sparkles,
}

// The Glowrea brand kit has four colors, so the color picked in Category Settings now chooses between two
// blush tints, with the icon in burgundy (rose icons on blush fall under 3:1 contrast).
const BLUSH = "text-primary bg-accent/50"
const PALE = "text-primary bg-warm-accent"
const colorMap: Record<string, string> = {
  blue: BLUSH,
  purple: PALE,
  pink: BLUSH,
  green: PALE,
  yellow: BLUSH,
  teal: PALE,
  rose: BLUSH,
  orange: PALE,
}

const DEFAULT_ICON: LucideIcon = Sparkles
const DEFAULT_COLOR = BLUSH

export function getCategoryIcon(key?: string): LucideIcon {
  if (!key) return DEFAULT_ICON
  return iconMap[key.toLowerCase()] || DEFAULT_ICON
}

export function getCategoryColor(key?: string): string {
  if (!key) return DEFAULT_COLOR
  return colorMap[key.toLowerCase()] || DEFAULT_COLOR
}
