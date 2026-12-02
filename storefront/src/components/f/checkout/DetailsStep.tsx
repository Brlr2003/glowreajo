"use client"

import type { ChangeEvent, FormEvent } from "react"
import { useTranslations } from "next-intl"
import { Field, Input, Select, Textarea, describedBy } from "@/components/f/ui/Fields"
import { Pill } from "@/components/f/ui/Pill"
import { StepHead } from "./Bits"
import { CITIES, type CoInfo, type InfoErrors } from "./types"

type FieldEvent = ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>

interface DetailsProps {
  info: CoInfo
  errs: InfoErrors
  onField: (k: keyof CoInfo, v: string) => void
  onSubmit: (e: FormEvent<HTMLFormElement>) => void
  onBack: () => void
}

/**
 * Step 2: the store's fields (first and last name, a mobile after +962, email, city, address, notes), each with a
 * visible label, a hint where it helps and its error tied to it. Values stay as typed; placeOrder gets them as before.
 */
export function DetailsStep({ info, errs, onField, onSubmit, onBack }: DetailsProps) {
  const t = useTranslations("f")
  const on = (k: keyof CoInfo) => (e: FieldEvent) => onField(k, e.currentTarget.value)
  const err = (k: keyof CoInfo): string | undefined => (errs[k] ? t(`co.${errs[k]}`) : undefined)
  const cities = CITIES.map((k: string) => ({ value: k, label: t(`city.${k}`) }))
  return (
    <form className="co-card" id="co-form" onSubmit={onSubmit} noValidate>
      <StepHead title={t("co.detailsTitle")} sub={t("co.detailsSub")} />
      <div className="co-fields">
        <div className="co-pair">
          <Input id="co-first" label={t("co.firstName")} value={info.firstName} error={err("firstName")} autoComplete="given-name" onChange={on("firstName")} />
          <Input id="co-last" label={t("co.lastName")} value={info.lastName} error={err("lastName")} autoComplete="family-name" onChange={on("lastName")} />
        </div>
        <Field id="co-phone" label={t("co.phone")} hint={t("co.phoneHint")} error={err("phone")}>
          <div className={"co-tel" + (errs.phone ? " is-err" : "")} dir="ltr">
            <span className="co-tel-cc" aria-hidden="true">+962</span>
            <input
              id="co-phone"
              className="inp co-tel-in"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              maxLength={20}
              placeholder={t("co.phonePh")}
              value={info.phone}
              aria-invalid={!!errs.phone}
              aria-describedby={describedBy("co-phone", true, !!errs.phone)}
              onChange={on("phone")}
            />
          </div>
        </Field>
        <Input
          id="co-email"
          type="email"
          dir="ltr"
          label={t("co.email")}
          hint={t("co.emailHint")}
          placeholder={t("co.emailPh")}
          value={info.email}
          error={err("email")}
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          onChange={on("email")}
        />
        <Select id="co-city" label={t("co.city")} hint={t("cart.shipNote")} value={info.city} options={cities} placeholder={t("co.cityPh")} error={err("city")} onChange={on("city")} />
        <Input id="co-address" label={t("co.address")} hint={t("co.addressHint")} value={info.address} error={err("address")} autoComplete="street-address" onChange={on("address")} />
        <Textarea id="co-notes" label={t("co.notes")} optional value={info.notes} placeholder={t("co.notesPh")} rows={3} onChange={on("notes")} />
      </div>
      <div className="co-nav">
        <Pill kind="line" size="s" icon="back" onClick={onBack}>{t("co.back")}</Pill>
        <Pill kind="ink" type="submit" iconEnd="arrow" className="co-next">{t("co.toVerify")}</Pill>
      </div>
    </form>
  )
}
