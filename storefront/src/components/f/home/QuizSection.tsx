import { useTranslations } from "next-intl"
import { QuizFacts, QuizShare } from "@/components/f/quiz/QuizBits"
import { QuizCard } from "@/components/f/quiz/QuizCard"
import type { QuizData } from "@/components/f/quiz/logic"
import { QUIZ_TITLE_ID } from "./data"

/** The routine quiz on the home page's butter band: F's intro, facts and share block beside the quiz card. */
export function QuizSection({ data, shareUrl }: { data: QuizData; shareUrl: string }) {
  const t = useTranslations("f.qz")
  return (
    <section className="panel butter hm-quiz" data-tone="butter" aria-labelledby={QUIZ_TITLE_ID}>
      <div className="wrap hm-quiz-grid">
        <div className="hm-quiz-intro">
          <h2 id={QUIZ_TITLE_ID} className="disp h2">{t("title")}</h2>
          <p className="sub">{t("sub")}</p>
          <QuizFacts />
          <QuizShare url={shareUrl} className="hm-quiz-share" />
        </div>
        <QuizCard level={3} data={data} shareUrl={shareUrl} />
      </div>
    </section>
  )
}
