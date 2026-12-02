"use client"

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { useBag } from "@/hooks/useBag"
import { PageHead } from "@/components/f/ui/Page"
import { Empty } from "@/components/f/ui/Bits"
import { Loading, Stepper } from "./Bits"
import { ConfirmStep } from "./ConfirmStep"
import { DetailsStep } from "./DetailsStep"
import { ReviewStep } from "./ReviewStep"
import { Summary } from "./Summary"
import { VerifyStep } from "./VerifyStep"
import { focusFirstError, narrow, scrollToEl } from "./dom"
import { usePlaceOrder } from "./usePlaceOrder"
import { BLANK_INFO, NO_OTP, validateInfo, type CoInfo, type InfoErrors, type OtpState } from "./types"

/**
 * The checkout in F's look, with the store's four steps in their order: 1 review the bag, 2 delivery details,
 * 3 verify the email with a six-digit code, 4 confirm and pay on delivery. The order summary sits beside the steps
 * on desktop and folds into a bar on phones. The details live in this page's state, so Back and Next never lose them.
 */
export function CheckoutView() {
  const t = useTranslations("f")
  const bag = useBag()
  const [ready, setReady] = useState(false)
  const [step, setStep] = useState(0)
  const [info, setInfo] = useState<CoInfo>(BLANK_INFO)
  const [errs, setErrs] = useState<InfoErrors>({})
  const [otp, setOtp] = useState<OtpState>(NO_OTP)
  const [sumOpen, setSumOpen] = useState(false)
  const placer = usePlaceOrder(info)
  const shownStep = useRef(step)
  const focusId = useRef("")

  // The bag loads from localStorage after the first render: until then an empty bag is not yet known to be empty.
  useEffect(() => setReady(true), [])

  // A new step: scroll to it and move focus to its heading (or to the field asked for).
  useEffect(() => {
    if (shownStep.current === step) return undefined
    shownStep.current = step
    const id = focusId.current || "co-step-h"
    focusId.current = ""
    const raf = requestAnimationFrame(() => {
      if (step === 3 && id === "co-step-h" && narrow()) {
        // On phones the confirm step opens the summary above it and starts there, focus on its toggle.
        scrollToEl("co-sum", false)
        const el = document.querySelector<HTMLElement>(".co-sum-tog") || document.getElementById("co-step-h")
        el?.focus({ preventScroll: true })
        return
      }
      scrollToEl(id)
    })
    return () => cancelAnimationFrame(raf)
  }, [step])

  // The order could not be placed: bring its message into view.
  useEffect(() => {
    if (!placer.error) return undefined
    const raf = requestAnimationFrame(() => scrollToEl("co-err"))
    return () => cancelAnimationFrame(raf)
  }, [placer.error])

  const goStep = (n: number, focus?: string) => {
    focusId.current = focus || ""
    if (placer.error) placer.clearError()
    if (n === 3 && narrow()) setSumOpen(true)
    setStep(n)
  }

  const setField = (k: keyof CoInfo, v: string) => {
    setInfo((s: CoInfo) => ({ ...s, [k]: v }))
    setErrs((x: InfoErrors) => {
      if (!x[k]) return x
      const n = { ...x }
      delete n[k]
      return n
    })
  }

  const submitDetails = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const found = validateInfo(info)
    setErrs(found)
    if (Object.keys(found).length) {
      focusFirstError(document.getElementById("co-form"))
      return
    }
    goStep(2)
  }

  const onVerified = (email: string) => {
    setOtp((o: OtpState) => ({ ...o, dest: email, verified: email }))
    goStep(3)
  }

  const crumbs = [{ label: t("nav.home"), href: "/" }, { label: t("co.title") }]

  if (placer.placing || (bag.empty && !ready)) {
    return (
      <>
        <PageHead tone="cal" title={t("co.title")} crumbs={crumbs} />
        <div className="wrap co-wait"><Loading label={placer.placing ? t("co.placing") : t("ui.loading")} /></div>
      </>
    )
  }

  if (bag.empty) {
    return (
      <>
        <PageHead tone="cal" title={t("co.title")} crumbs={crumbs} />
        <div className="wrap co-wrap">
          <div className="co-card co-empty">
            <Empty icon="bag" title={t("cart.emptyTitle")} line={t("co.emptyLine")} action={{ label: t("cart.emptyCta"), href: "/shop", icon: "bag" }}>
              <Link className="lnk co-empty-quiz" href="/routine">{t("cart.emptyQuiz")}</Link>
            </Empty>
          </div>
        </div>
      </>
    )
  }

  let body: ReactNode
  if (step === 0) {
    body = <ReviewStep />
  } else if (step === 1) {
    body = <DetailsStep info={info} errs={errs} onField={setField} onSubmit={submitDetails} onBack={() => goStep(0)} />
  } else if (step === 2) {
    body = (
      <VerifyStep
        email={info.email}
        otp={otp}
        setOtp={setOtp}
        onBack={() => goStep(1)}
        onChangeEmail={() => goStep(1, "co-email")}
        onVerified={onVerified}
      />
    )
  } else {
    body = (
      <ConfirmStep
        info={info}
        error={placer.error}
        onEdit={() => goStep(1)}
        onBack={() => goStep(2)}
        onPlace={placer.place}
        onReview={() => goStep(0)}
      />
    )
  }

  // The summary follows the bag on step 1 and comes first from step 2 on (reading and tab order follow what shows on
  // phones). Both are keyed, so the summary moves instead of remounting and the promo field keeps what was typed.
  const summary = <Summary key="sum" city={info.city} step={step} open={sumOpen} onToggle={() => setSumOpen(!sumOpen)} onNext={() => goStep(1)} />
  const main = <section key="main" className="co-main" aria-labelledby="co-step-h">{body}</section>

  return (
    <>
      <PageHead tone="cal" title={t("co.title")} sub={t("co.sub")} crumbs={crumbs}>
        <Stepper step={step} onGo={(i: number) => goStep(i)} />
      </PageHead>
      <div className="wrap co-wrap">
        <div className="co-grid">{step > 0 ? [summary, main] : [main, summary]}</div>
      </div>
    </>
  )
}
