import { useId } from "react"
import { useTranslations } from "next-intl"
import { Copy } from "@/components/f/ui/Copy"
import { Pill } from "@/components/f/ui/Pill"
import { cn } from "@/lib/cn"

const FACTS = ["fact1", "fact2", "fact3"]

/** F's three short facts about the quiz, a dot before each. */
export function QuizFacts({ className }: { className?: string }) {
  const t = useTranslations("f.qz")
  return (
    <ul className={cn("qz-facts", className)} role="list">
      {FACTS.map((k: string) => <li key={k}>{t(k)}</li>)}
    </ul>
  )
}

/** The quiz page's address, shown without https:// ("glowreajo.com/ar/routine"). */
export function shownUrl(url: string): string {
  return url.replace(/^https?:\/\//, "")
}

/** The link to send a friend: the address with a copy button, and a WhatsApp share link (no Web Share API). */
export function QuizShare({ url, className }: { url: string; className?: string }) {
  const t = useTranslations("f.qz")
  const id = useId()
  const wa = "https://wa.me/?text=" + encodeURIComponent(t("shareMsg") + "\n" + url)
  return (
    <div className={cn("qz-share", className)} role="group" aria-labelledby={id}>
      <p className="qz-share-t" id={id}>{t("shareTitle")}</p>
      <Copy text={url} display={shownUrl(url)} label={t("shareCopy")} done={t("shareCopied")} kind="ink" className="qz-share-row" />
      <div className="qz-share-btns">
        <Pill kind="line" size="s" icon="whatsapp" href={wa}>{t("shareWa")}</Pill>
      </div>
    </div>
  )
}
