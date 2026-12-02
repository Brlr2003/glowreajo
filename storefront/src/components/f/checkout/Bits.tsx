"use client"

import { useTranslations } from "next-intl"
import { Icon } from "@/components/f/ui/Icon"

const STEPS = ["step0", "step1", "step2", "step3"]

/** Pills with a dot for each step (never a line between them). Done steps are buttons that go back to them. */
export function Stepper({ step, onGo }: { step: number; onGo: (i: number) => void }) {
  const t = useTranslations("f.co")
  return (
    <ol className="co-steps" role="list" aria-label={t("stepsLabel")}>
      {STEPS.map((k: string, i: number) => {
        const done = i < step
        const now = i === step
        const dot = <span className="co-st-dot" aria-hidden="true">{done ? <Icon name="check" size={16} /> : i + 1}</span>
        const label = <span className="co-st-l">{t(k)}</span>
        return (
          <li key={k} className={"co-st " + (done ? "is-done" : now ? "is-now" : "is-next")} aria-current={now ? "step" : undefined}>
            {done ? (
              <button type="button" className="co-st-in" aria-label={t("stepBack", { name: t(k) })} onClick={() => onGo(i)}>
                {dot}
                {label}
              </button>
            ) : (
              <span className="co-st-in">
                {dot}
                {label}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

/** The heading every step starts with. Focus lands on it when the step changes. */
export function StepHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="co-head">
      <h2 className="disp co-step-h" id="co-step-h" tabIndex={-1}>{title}</h2>
      {sub ? <p className="co-step-sub">{sub}</p> : null}
    </div>
  )
}

/** Three bouncing dots in the accent and a line (static with reduced motion, see 20-ui.css). */
export function Loading({ label }: { label: string }) {
  return (
    <div className="loading" role="status">
      <span className="blob3" aria-hidden="true"><i /><i /><i /></span>
      <span>{label}</span>
    </div>
  )
}
