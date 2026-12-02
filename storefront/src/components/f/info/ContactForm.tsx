"use client"

import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react"
import { useTranslations } from "next-intl"
import { Icon } from "@/components/f/ui/Icon"
import { Input, Textarea } from "@/components/f/ui/Fields"
import { Pill } from "@/components/f/ui/Pill"
import { focusFirstError } from "@/components/f/checkout/dom"

type Key = "name" | "message"

const after2 = (fn: () => void) => requestAnimationFrame(() => requestAnimationFrame(fn))

/**
 * F's message form. The store has no inbox behind a contact form, so it never pretends to send: once the fields
 * are filled it opens a WhatsApp chat with the store with the message written in it, and the customer sends it
 * from her own WhatsApp. The button and the note under it say so.
 */
export function ContactForm({ wa }: { wa: string }) {
  const t = useTranslations("f.ct")
  const [f, setF] = useState<Record<Key, string>>({ name: "", message: "" })
  const [errs, setErrs] = useState<Partial<Record<Key, string>>>({})
  const [ready, setReady] = useState<{ name: string; href: string } | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const readyRef = useRef<HTMLHeadingElement>(null)

  const set = (k: Key) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const v = e.currentTarget.value
    setF((s: Record<Key, string>) => ({ ...s, [k]: v }))
    setErrs((x: Partial<Record<Key, string>>) => {
      if (!x[k]) return x
      const n = { ...x }
      delete n[k]
      return n
    })
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const x: Partial<Record<Key, string>> = {}
    if (!f.name.trim()) x.name = t("errRequired")
    if (!f.message.trim()) x.message = t("errRequired")
    setErrs(x)
    if (Object.keys(x).length) {
      focusFirstError(formRef.current)
      return
    }
    const name = f.name.trim()
    const href = `https://wa.me/${wa}?text=${encodeURIComponent(t("waHello", { name }) + "\n" + f.message.trim())}`
    window.open(href, "_blank", "noopener,noreferrer")
    setReady({ name, href })
    after2(() => readyRef.current?.focus())
  }

  // Back to the form with the message kept, to change it or open WhatsApp again.
  const edit = () => {
    setReady(null)
    after2(() => document.getElementById("ct-msg")?.focus())
  }

  return (
    <section className="ct-form" aria-labelledby="ct-form-h">
      <h2 className="disp ct-h2" id="ct-form-h">{t("formTitle")}</h2>
      {ready ? (
        <div className="ct-sent">
          <span className="ct-sent-ic" aria-hidden="true"><Icon name="whatsapp" size={36} /></span>
          <h3 className="disp ct-sent-t" tabIndex={-1} ref={readyRef}>
            {t.rich("sentTitle", { name: ready.name, bdi: (c: ReactNode) => <bdi>{c}</bdi> })}
          </h3>
          <p className="ct-sent-l">{t("sentLine")}</p>
          <div className="ct-sent-acts">
            <Pill kind="cta" size="s" href={ready.href} icon="whatsapp">{t("openWa")}</Pill>
            <Pill kind="line" size="s" icon="edit" onClick={edit}>{t("edit")}</Pill>
          </div>
        </div>
      ) : (
        <form className="ct-fields" ref={formRef} onSubmit={submit} noValidate>
          <p className="ct-form-sub">{t("formSub")}</p>
          <Input id="ct-name" label={t("name")} value={f.name} error={errs.name} autoComplete="name" onChange={set("name")} />
          <Textarea id="ct-msg" label={t("message")} value={f.message} error={errs.message} rows={5} onChange={set("message")} />
          <Pill kind="ink" type="submit" block icon="whatsapp">{t("send")}</Pill>
          <p className="ct-note"><Icon name="info" size={18} /><span>{t("note")}</span></p>
        </form>
      )}
    </section>
  )
}
