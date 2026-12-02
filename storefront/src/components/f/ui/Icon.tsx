import { FLIP, ICONS } from "@/lib/f/icons"

interface IconProps {
  name: string
  size?: number
  className?: string
  /** Gives the icon a name for screen readers; without it the icon is decorative. */
  label?: string
}

/** F's line icons. Directional ones (arrow, back, chev) flip in Arabic through the ic-flip class. */
export function Icon({ name, size = 22, className, label }: IconProps) {
  const body = ICONS[name] || ICONS.drop
  const cls = "ic" + (FLIP[name] ? " ic-flip" : "") + (className ? " " + className : "")
  return (
    <svg
      className={cls}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  )
}
