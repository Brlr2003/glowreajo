import Image from "next/image"
import { useTranslations } from "next-intl"

interface LogoProps {
  size?: "nav" | "ft" | "lg" | "sm"
  /** Light version for dark grounds (ink, cherry). Inside .inkp panels the light mark shows on its own. */
  onDark?: boolean
  /** false: the mark alone. */
  word?: boolean
  className?: string
}

/**
 * The Glowrea logo in the site's own theme: the woman emblem from the brand kit in the site's deep cherry, or pure white on
 * dark grounds (public/brand/emblem-cherry.svg, emblem-white.svg), with the name set in the page's language in the site's
 * display face, Lemonada. Both marks are in the page; CSS shows the one that suits the ground (--logo-c / --logo-l).
 */
export function Logo({ size = "nav", onDark, word = true, className }: LogoProps) {
  const t = useTranslations("f")
  const cls = `logo logo-${size} wm-serif lg-24${onDark ? " on-dark" : ""}${className ? " " + className : ""}`
  return (
    <span className={cls}>
      <Image className="logo-mark lg-c" src="/brand/emblem-cherry.svg" alt="" width={256} height={256} unoptimized priority={size === "nav"} />
      <Image className="logo-mark lg-l" src="/brand/emblem-white.svg" alt="" width={256} height={256} unoptimized />
      {word ? <span className="logo-word">{t("app.brand")}</span> : null}
    </span>
  )
}
