/**
 * Ring sizes offered on the product page. The code stored with the order line is the Hong Kong
 * number ("12") or "unsure". EU is the ISO 8653 size; the HK and US values match the size guide page.
 */
export const RING_SIZES: { hk: number; eu: number; us: string }[] = [
  { hk: 8, eu: 47, us: "3¾" }, { hk: 9, eu: 48, us: "4¼" }, { hk: 10, eu: 49, us: "4¾" },
  { hk: 11, eu: 50, us: "5¼" }, { hk: 12, eu: 51, us: "5½" }, { hk: 13, eu: 52, us: "6" },
  { hk: 14, eu: 53, us: "6½" }, { hk: 15, eu: 54, us: "7" }, { hk: 16, eu: 56, us: "7½" },
  { hk: 17, eu: 57, us: "7¾" }, { hk: 18, eu: 58, us: "8¼" }, { hk: 19, eu: 59, us: "8¾" },
  { hk: 20, eu: 60, us: "9" }, { hk: 21, eu: 61, us: "9½" }, { hk: 22, eu: 62, us: "10" },
]

export const RING_UNSURE = "unsure"

/** Only a known code is kept; anything else is dropped. */
export function cleanRingSize(code: unknown): string | null {
  const c = String(code ?? "")
  if (c === RING_UNSURE) return c
  return RING_SIZES.some((s) => String(s.hk) === c) ? c : null
}

/** "Ring size: HK 12 · EU 51 · US 5½" for the bag, checkout and order pages. Empty when the line has no size. */
export function ringSizeLine(code: unknown, p: { ring_size_line: string; ring_size_unsure: string }): string {
  const text = ringSizeText(cleanRingSize(code), p.ring_size_unsure)
  return text ? p.ring_size_line.replace("{size}", text) : ""
}

/** "HK 12 · EU 51 · US 5½", or the page's "not sure" wording. */
export function ringSizeText(code: string | null | undefined, unsure: string): string {
  if (!code) return ""
  if (code === RING_UNSURE) return unsure
  const s = RING_SIZES.find((r) => String(r.hk) === code)
  return s ? `HK ${s.hk} · EU ${s.eu} · US ${s.us}` : ""
}
