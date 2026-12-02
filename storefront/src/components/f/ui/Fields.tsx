"use client"

import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react"
import { useTranslations } from "next-intl"
import { Icon } from "./Icon"

/** aria-describedby for a control with an optional hint and error (ids <id>-h and <id>-e). */
export function describedBy(id: string, hint?: unknown, error?: unknown): string | undefined {
  const a: string[] = []
  if (hint) a.push(id + "-h")
  if (error) a.push(id + "-e")
  return a.length ? a.join(" ") : undefined
}

interface FieldProps {
  id: string
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
  optional?: boolean
  className?: string
  children: ReactNode
}

/** Visible label, the control, a hint and an error tied to it. */
export function Field({ id, label, hint, error, optional, className, children }: FieldProps) {
  const t = useTranslations("f.ui")
  return (
    <div className={"fld" + (error ? " has-err" : "") + (className ? " " + className : "")}>
      <label className="fld-l" htmlFor={id}>
        {label}
        {optional ? <> <span className="fld-opt">({t("optional")})</span></> : null}
      </label>
      {children}
      {hint ? <p className="fld-h" id={id + "-h"}>{hint}</p> : null}
      {error ? <p className="fld-e" id={id + "-e"}><Icon name="alert" size={18} /><span>{error}</span></p> : null}
    </div>
  )
}

type Common = { label: ReactNode; hint?: ReactNode; error?: ReactNode; optional?: boolean; className?: string }

export function Input({ id, label, hint, error, optional, className, ...rest }: Common & InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId()
  const fid = id || auto
  return (
    <Field id={fid} label={label} hint={hint} error={error} optional={optional} className={className}>
      <input id={fid} className="inp" type="text" aria-invalid={!!error} aria-describedby={describedBy(fid, hint, error)} {...rest} />
    </Field>
  )
}

interface SelectProps extends Common, SelectHTMLAttributes<HTMLSelectElement> {
  options: { value: string; label: string }[]
  placeholder?: string
}

export function Select({ id, label, hint, error, optional, className, options, placeholder, value, ...rest }: SelectProps) {
  const auto = useId()
  const fid = id || auto
  const val = value == null ? "" : String(value)
  return (
    <Field id={fid} label={label} hint={hint} error={error} optional={optional} className={className}>
      <div className="sel">
        <select id={fid} className="inp" value={val} aria-invalid={!!error} aria-describedby={describedBy(fid, hint, error)} {...rest}>
          {placeholder != null ? <option value="" disabled={val !== ""}>{placeholder}</option> : null}
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <Icon name="chev-down" size={20} className="sel-ic" />
      </div>
    </Field>
  )
}

export function Textarea({ id, label, hint, error, optional, className, ...rest }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId()
  const fid = id || auto
  return (
    <Field id={fid} label={label} hint={hint} error={error} optional={optional} className={className}>
      <textarea id={fid} className="inp" rows={4} aria-invalid={!!error} aria-describedby={describedBy(fid, hint, error)} {...rest} />
    </Field>
  )
}
