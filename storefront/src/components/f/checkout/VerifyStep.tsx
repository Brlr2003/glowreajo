"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { useTranslations } from "next-intl"
import { sendOtp, verifyOtp } from "@/lib/otp"
import { Icon } from "@/components/f/ui/Icon"
import { Pill } from "@/components/f/ui/Pill"
import { StepHead } from "./Bits"
import { OTP_LEN, OtpBoxes, blankCode, focusBox } from "./OtpBoxes"
import type { OtpState } from "./types"

/** A new code can be asked for 60 seconds after the last one, as before. */
const RESEND_S = 60

type Busy = "" | "sending" | "checking"

// The store answers in English; these pick F's message for each case.
const sendError = (e: unknown): string => (e instanceof Error && /valid email/i.test(e.message) ? "sendBadEmail" : "sendFailed")
const verifyError = (e: unknown): string => (e instanceof Error && /invalid or expired/i.test(e.message) ? "otpInvalid" : "verifyFailed")

interface VerifyProps {
  email: string
  otp: OtpState
  setOtp: (o: OtpState) => void
  onBack: () => void
  onChangeEmail: () => void
  onVerified: (email: string) => void
}

/**
 * Step 3: the store's email check. "Send me the code" calls sendOtp(email); the six boxes call verifyOtp(email, code)
 * as soon as the sixth digit is in; a new code can be asked for after 60 seconds. An address verified once stays
 * verified while it is not changed.
 */
export function VerifyStep({ email, otp, setOtp, onBack, onChangeEmail, onVerified }: VerifyProps) {
  const t = useTranslations("f.co")
  const [digits, setDigits] = useState<string[]>(blankCode)
  const [err, setErr] = useState("")
  const [busy, setBusyState] = useState<Busy>("")
  const [now, setNow] = useState<number>(() => Date.now())
  const [live, setLive] = useState("")
  const boxes = useRef<(HTMLInputElement | null)[]>([])
  const busyRef = useRef<Busy>("")
  const alive = useRef(true)
  const verified = !!email && otp.verified === email
  const sent = !!email && otp.dest === email && otp.sentAt > 0
  const left = sent ? Math.min(RESEND_S, Math.max(0, RESEND_S - Math.floor((now - otp.sentAt) / 1000))) : 0
  const ticking = sent && left > 0

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  useEffect(() => {
    if (!ticking) return undefined
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [ticking, otp.sentAt])

  const setBusy = (b: Busy) => {
    busyRef.current = b
    setBusyState(b)
  }
  const focusSoon = (i: number) => requestAnimationFrame(() => requestAnimationFrame(() => focusBox(boxes, i)))

  const send = async (again: boolean) => {
    if (busyRef.current) return
    setBusy("sending")
    setErr("")
    setLive(t("sending"))
    try {
      await sendOtp(email)
      if (!alive.current) return
      const ts = Date.now()
      setOtp({ dest: email, sentAt: ts, verified: "" })
      setNow(ts)
      setDigits(blankCode())
      setLive(again ? t("resent") : t("sentLive", { email }))
      focusSoon(0)
    } catch (e: unknown) {
      if (!alive.current) return
      setErr(sendError(e))
      setLive("")
    } finally {
      if (alive.current) setBusy("")
    }
  }

  const check = async (code: string) => {
    if (busyRef.current) return
    setBusy("checking")
    setLive(t("checking"))
    let fail = ""
    try {
      const result = await verifyOtp(email, code)
      if (result.verified) {
        if (alive.current) setLive(t("verified"))
        if (alive.current) onVerified(email)
      } else {
        fail = "otpInvalid"
      }
    } catch (e: unknown) {
      fail = verifyError(e)
    } finally {
      if (alive.current) setBusy("")
    }
    if (!fail || !alive.current) return
    setErr(fail)
    setLive("")
    setDigits(blankCode())
    focusSoon(0)
  }

  const onDigits = (next: string[]) => {
    setDigits(next)
    if (err) setErr("")
    const code = next.join("")
    if (code.length === OTP_LEN) check(code)
  }

  const addr = <bdi className="co-mail" dir="ltr">{email}</bdi>
  const back = <Pill kind="line" size="s" icon="back" onClick={onBack}>{t("back")}</Pill>
  const errLine = err ? (
    <p className="fld-e co-otp-e" id="co-otp-e" role="alert"><Icon name="alert" size={18} /><span>{t(err)}</span></p>
  ) : null

  if (verified) {
    return (
      <div className="co-card">
        <StepHead title={t("verifyTitle")} />
        <div className="co-note is-ok">
          <span className="co-note-ic" aria-hidden="true"><Icon name="check" size={24} /></span>
          <p className="co-note-t"><strong>{t("verified")}</strong><br />{addr}</p>
        </div>
        <div className="co-nav">
          {back}
          <Pill kind="ink" iconEnd="arrow" className="co-next" onClick={() => onVerified(email)}>{t("toConfirm")}</Pill>
        </div>
      </div>
    )
  }

  if (!sent) {
    return (
      <div className="co-card">
        <StepHead title={t("verifyTitle")} sub={t("verifySub")} />
        <div className="co-note">
          <span className="co-note-ic" aria-hidden="true"><Icon name="mail" size={24} /></span>
          <p className="co-note-t">{t("sendTo")}<br />{addr}</p>
          <button type="button" className="lnk co-note-act" onClick={onChangeEmail}>{t("changeEmail")}</button>
        </div>
        {errLine}
        <p className="sr" aria-live="polite">{live}</p>
        <div className="co-nav">
          {back}
          <Pill kind="ink" icon="mail" className="co-next" aria-busy={busy === "sending" || undefined} onClick={() => send(false)}>
            {busy === "sending" ? t("sending") : t("send")}
          </Pill>
        </div>
      </div>
    )
  }

  let status: ReactNode
  if (busy) status = <p className="co-otp-st">{busy === "checking" ? t("checking") : t("sending")}</p>
  else if (left > 0) status = <p className="co-otp-st">{t("resendIn", { s: left })}</p>
  else status = <button type="button" className="lnk" onClick={() => send(true)}>{t("resend")}</button>

  return (
    <div className="co-card">
      <StepHead title={t("verifyTitle")} />
      <p className="co-enter" id="co-otp-l">{t("enterCode")} {addr}</p>
      <OtpBoxes
        digits={digits}
        busy={!!busy}
        invalid={!!err}
        labelledBy="co-otp-l"
        describedBy={err ? "co-otp-e co-otp-tip" : "co-otp-tip"}
        boxes={boxes}
        onChange={onDigits}
      />
      {errLine}
      <p className="co-tip" id="co-otp-tip"><Icon name="info" size={18} /><span>{t("spamTip")}</span></p>
      <div className="co-otp-foot">
        {status}
        <button type="button" className="lnk" onClick={onChangeEmail}>{t("changeEmail")}</button>
      </div>
      <p className="sr" aria-live="polite">{live}</p>
      <div className="co-nav">{back}</div>
    </div>
  )
}
