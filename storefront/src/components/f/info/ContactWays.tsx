import { useTranslations } from "next-intl"
import { Copy } from "@/components/f/ui/Copy"
import { Icon } from "@/components/f/ui/Icon"
import { Pill } from "@/components/f/ui/Pill"
import type { ContactInfo } from "./contact"

/**
 * WhatsApp first on the cherry card, then the phone and the email as selectable text with a copy button, and
 * Instagram. Everything comes from Site Settings, so it is in the server HTML.
 */
export function ContactWays({ info }: { info: ContactInfo }) {
  const t = useTranslations("f")
  return (
    <div className="ct-ways">
      <h2 className="disp ct-h2" id="ct-ways-h">{t("ct.waysTitle")}</h2>
      <div className="ct-wa">
        <div className="ct-wa-top">
          <span className="ct-wa-ic" aria-hidden="true"><Icon name="whatsapp" size={30} /></span>
          <div>
            <h3 className="disp ct-wa-t">{t("ct.waTitle")}</h3>
            <p className="ct-wa-n" dir="ltr">{info.waText}</p>
          </div>
        </div>
        <p className="ct-wa-l">{t("ct.waLine")}</p>
        <Pill kind="cta" href={info.waHref} icon="whatsapp">{t("ct.waBtn")}</Pill>
      </div>
      <ul className="ct-list" role="list">
        <li className="ct-item">
          <span className="ct-item-ic pl1" aria-hidden="true"><Icon name="phone" size={22} /></span>
          <div className="ct-item-b">
            <h3 className="ct-item-l">{t("ct.phone")}</h3>
            <Copy text={info.phone} kind="ink" className="copy-plain" label={t("ft.copyPhone")} />
          </div>
        </li>
        <li className="ct-item">
          <span className="ct-item-ic pl2" aria-hidden="true"><Icon name="mail" size={22} /></span>
          <div className="ct-item-b">
            <h3 className="ct-item-l">{t("ct.email")}</h3>
            <Copy text={info.email} kind="ink" className="copy-plain" label={t("ct.copyEmail")} />
          </div>
        </li>
        <li className="ct-item">
          <span className="ct-item-ic pl3" aria-hidden="true"><Icon name="instagram" size={22} /></span>
          <div className="ct-item-b">
            <h3 className="ct-item-l">{t("ct.ig")}</h3>
            <a className="ct-ig" href={info.igUrl} target="_blank" rel="noopener noreferrer">
              <span className="ct-ig-h" dir="ltr">{info.igName}</span>
              <span className="ct-ig-l">{t("ct.igLine")}</span>
              <Icon name="external" size={18} />
            </a>
          </div>
        </li>
      </ul>
    </div>
  )
}
