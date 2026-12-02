"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Icon } from "@/components/f/ui/Icon"
import { Pill } from "@/components/f/ui/Pill"
import { cn } from "@/lib/cn"
import { focusTitle } from "./dom"
import { QUESTIONS, buildRoutine, type QuizData } from "./logic"
import { QuizResult } from "./QuizResult"
import { freshQuiz, useQuizState, type QuizState } from "./state"

interface QuizCardProps {
  /** Heading level of the question and result titles: 3 inside the home section, 2 on the quiz page. */
  level?: 2 | 3
  data: QuizData
  /** The quiz page's address in this language, for the share button. */
  shareUrl: string
  className?: string
}

/**
 * "روتينك مع غلوريا": three questions (skin, concern, budget), then a routine of real products in stock with
 * prices. The first question renders on the server; her saved answers and routine load after mount.
 */
export function QuizCard({ level = 3, data, shareUrl, className }: QuizCardProps) {
  const locale = useLocale()
  const t = useTranslations("f.qz")
  const [s, set, replace] = useQuizState()
  const uid = useId()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const [live, setLive] = useState("")
  const Hn = `h${level}` as "h2" | "h3"

  const qi = Math.min(s.step, 2)
  const q = QUESTIONS[qi]
  const cur = s[q.key]
  const inResult = s.step >= 3 && !!s.skin && !!s.concern && !!s.budget
  const routine = useMemo(
    () => (inResult ? buildRoutine({ skin: s.skin, sensitive: s.sensitive, concern: s.concern, budget: s.budget }, data) : []),
    [inResult, s.skin, s.sensitive, s.concern, s.budget, data]
  )

  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    focusTitle(titleRef.current)
  }, [s.step])

  // A new answer starts the routine over: no swaps, nothing marked as owned.
  const pickOpt = (k: string) => {
    const patch: Partial<QuizState> = { swaps: {}, owned: {} }
    patch[q.key] = k
    set(patch)
  }
  const toggleSensitive = () => set((p: QuizState) => ({ swaps: {}, owned: {}, sensitive: !p.sensitive }))
  const go = (step: number, extra: Partial<{ tab: "am" | "pm" }> = {}) => {
    moved.current = true
    set({ step, ...extra })
  }
  const next = () => {
    if (cur) go(qi + 1, { tab: "am" })
  }
  const restart = () => {
    moved.current = true
    setLive("")
    replace(freshQuiz())
  }

  return (
    <div className={cn("qz-card", `qz-${locale}`, className)}>
      {inResult ? (
        <QuizResult
          s={s}
          set={set}
          routine={routine}
          data={data}
          shareUrl={shareUrl}
          Hn={Hn}
          titleRef={titleRef}
          uid={uid}
          onEdit={() => go(0)}
          onRestart={restart}
          say={setLive}
        />
      ) : (
        <>
          <div className="qz-prog">
            <span>{t("progress", { n: qi + 1 })}</span>
            <span className="qz-bars" aria-hidden="true">
              {[0, 1, 2].map((i: number) => <span key={i} className={i <= qi ? "qz-bar on" : "qz-bar"} />)}
            </span>
          </div>
          <Hn className="disp qz-qtitle" id={uid + "-q"} tabIndex={-1} ref={titleRef}>{t(`q${qi + 1}`)}</Hn>
          <p className="qz-qhelp" id={uid + "-qh"}>{t(`q${qi + 1}h`)}</p>
          <div className="qz-opts" role="group" aria-labelledby={uid + "-q"} aria-describedby={uid + "-qh"}>
            {q.opts.map((k: string) => (
              <button type="button" key={k} className="qz-opt" aria-pressed={cur === k} onClick={() => pickOpt(k)}>
                <span className="qz-radio" aria-hidden="true" />
                <span>
                  <span className="qz-opt-t">{t(q.pre + k)}</span>
                  <span className="qz-opt-d">{t(q.pre + k + "H")}</span>
                </span>
              </button>
            ))}
          </div>
          {qi === 0 ? (
            <button type="button" className="qz-check" aria-pressed={s.sensitive} onClick={toggleSensitive}>
              <span className="qz-box" aria-hidden="true"><Icon name="check" size={16} /></span>
              <span>{t("sensitive")}</span>
            </button>
          ) : null}
          <div className="qz-nav">
            {qi > 0 ? <button type="button" className="lnk" onClick={() => go(Math.max(0, qi - 1))}>{t("back")}</button> : <span />}
            <Pill kind="ink" disabled={!cur} onClick={next}>{qi === 2 ? t("see") : t("next")}</Pill>
          </div>
        </>
      )}
      <p className="sr" aria-live="polite">{live}</p>
    </div>
  )
}
