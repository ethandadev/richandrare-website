import type { Dictionary } from "@/lib/dictionary"
import type { ServiceLink } from "./service-links"
import { ParcelIcon, PhoneIcon, ReturnIcon } from "./icons"

/** Delivery, returns and the client service phone, under the bag and checkout totals. */
export function summaryServices(t: Dictionary, settings: Record<string, string | undefined>, href: (p: string) => string): ServiceLink[] {
  const phone = settings.cs_phone
  return [
    { href: href("/info/delivery"), label: t.home.service_delivery, icon: <ParcelIcon /> },
    { href: href("/info/returns"), label: t.home.service_returns, icon: <ReturnIcon /> },
    ...(phone ? [{ href: `tel:${phone.replace(/\s/g, "")}`, label: phone, icon: <PhoneIcon />, tabular: true }] : []),
  ]
}
