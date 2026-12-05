import { esc, isSingleEmail, safeUrl } from "../email/escape"
import { toEmailLocale, STRINGS, EMAIL_LOCALES } from "../email/strings"
import { appointmentConfirmation, orderPlaced, passwordReset, staffAppointment, type OrderEmailData } from "../email/templates"
import { checkEmail } from "../config-checks"
import { addressLines } from "../../subscribers/order-placed-email"
import { brand as brandFn, parseInboxes, sendAll, staffInboxes, staffRecipients } from "../email/send"

const brand = { logoUrl: null, homeUrl: "https://richandrare.hk", csEmail: "cs@richandrare.com" }
const order = (over: Partial<OrderEmailData> = {}): OrderEmailData => ({
  number: "1042", createdAt: new Date("2026-11-30T04:00:00Z"), email: "a@b.co", currency: "hkd",
  items: [{ title: "Ring", subtitle: "Size 52", quantity: 1, total: 12800 }],
  subtotal: 12800, discount: 0, shipping: 0, tax: 0, total: 12800, pickup: false,
  address: { name: "Ada Lee", lines: ["1 Queen's Road", "Central", "Hong Kong"] },
  giftMessage: null, outsideHongKong: false, orderUrl: "https://richandrare.hk/en/order/order_1", ...over,
})

describe("email escaping", () => {
  it("escapes markup in customer-typed text", () => {
    expect(esc(`<img src=x onerror="alert(1)">&'`)).toBe("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;&amp;&#39;")
  })

  it("puts customer text into the order email only in escaped form", () => {
    const html = orderPlaced("en", order({ giftMessage: "<script>alert(1)</script>", address: { name: "<b>x</b>", lines: [] } }), brand).html
    expect(html).not.toContain("<script>alert(1)")
    expect(html).not.toContain("<b>x</b>")
    expect(html).toContain("&lt;script&gt;")
  })

  it("accepts one plain address and refuses lists and header tricks", () => {
    expect(isSingleEmail("ada@example.com")).toBe(true)
    for (const bad of ["a@b.co,c@d.co", "a@b.co\nBcc: x@y.z", "Ada <a@b.co>", "a b@c.co", "", "a@b"]) expect(isSingleEmail(bad)).toBe(false)
  })

  it("only allows links to listed origins", () => {
    expect(safeUrl("https://richandrare.hk/en", ["https://richandrare.hk"])).toBe("https://richandrare.hk/en")
    expect(safeUrl("javascript:alert(1)", ["https://richandrare.hk"])).toBeNull()
    expect(safeUrl("https://evil.example/", ["https://richandrare.hk"])).toBeNull()
  })
})

describe("email languages", () => {
  it("maps Medusa and storefront codes to the six shop languages", () => {
    expect(toEmailLocale("zh-HK")).toBe("zh-hk")
    expect(toEmailLocale("zh-hk")).toBe("zh-hk")
    expect(toEmailLocale("zh-CN")).toBe("zh-cn")
    expect(toEmailLocale("fr-FR")).toBe("fr")
    expect(toEmailLocale("ja-JP")).toBe("ja")
  })

  it("falls back to English for anything else, including URLs passed as a language", () => {
    for (const v of [null, undefined, "", "de", "https://evil.example/", "../../admin"]) expect(toEmailLocale(v)).toBe("en")
  })

  it("has every string in every language", () => {
    const keys = Object.keys(STRINGS.en).sort()
    for (const l of EMAIL_LOCALES) {
      expect(Object.keys(STRINGS[l]).sort()).toEqual(keys)
      for (const k of keys) expect((STRINGS[l] as any)[k]).toBeTruthy()
    }
  })

  it("uses no em dashes in customer copy", () => {
    for (const l of EMAIL_LOCALES) for (const v of Object.values(STRINGS[l])) expect(v).not.toContain("—")
  })
})

describe("email content", () => {
  it("shows the duties note only for deliveries outside Hong Kong", () => {
    expect(orderPlaced("en", order({ outsideHongKong: true }), brand).html).toContain("Import duties")
    expect(orderPlaced("en", order({ outsideHongKong: false }), brand).html).not.toContain("Import duties")
    expect(orderPlaced("en", order({ outsideHongKong: true, pickup: true }), brand).html).not.toContain("Import duties")
  })

  it("names the boutique for pickup orders instead of an address", () => {
    const html = orderPlaced("zh-hk", order({ pickup: true }), brand).html
    expect(html).toContain("取貨地點")
    expect(html).not.toContain("Ada Lee")
  })

  it("shows the boutique chosen for collection", () => {
    const html = orderPlaced("en", order({ pickup: true, pickupAddress: "Lane 336, West Jianguo Road, Shanghai" }), brand).html
    expect(html).toContain("Lane 336, West Jianguo Road, Shanghai")
  })

  it("formats money in the customer's language", () => {
    expect(orderPlaced("en", order(), brand).text).toContain("HK$12,800")
  })

  it("greets the customer by name and escapes it, or leaves the greeting out", () => {
    const named = orderPlaced("en", order({ customerName: "Ada <b>Lee" }), brand)
    expect(named.html).toContain("Dear Ada &lt;b&gt;Lee,")
    expect(named.text).toContain("Dear Ada <b>Lee,")
    expect(orderPlaced("en", order({ customerName: null }), brand).text).not.toContain("Dear")
    expect(orderPlaced("ja", order({ customerName: "王小明" }), brand).text).toContain("王小明 様")
  })

  it("confirms an appointment to the customer without echoing their message, in their language", () => {
    const r = appointmentConfirmation("fr", { name: "Ada <b>", kind: "boutique", preferredDate: "samedi 14h", piece: "Ginkgo ring" }, brand)
    expect(r.html).toContain("Bonjour Ada &lt;b&gt;,")
    expect(r.html).toContain("Visite en boutique")
    expect(r.text).toContain("Ginkgo ring")
    expect(appointmentConfirmation("en", { name: "Ada", kind: "other", preferredDate: null, piece: null }, brand).html).not.toContain("Request")
  })

  it("uses a footer line that suits every email, not only orders", () => {
    expect(passwordReset("en", "https://x.hk/r", brand).html).not.toContain("your order")
    expect(passwordReset("en", "https://x.hk/r", brand).html).toContain("Questions?")
  })

  it("keeps the reset link intact in both HTML and text", () => {
    const url = "https://richandrare.hk/fr/account/reset?token=abc.def&email=a%40b.co"
    const r = passwordReset("fr", url, brand)
    expect(r.subject).toContain("mot de passe")
    expect(r.text).toContain(url)
    expect(r.html).toContain("token=abc.def&amp;email=a%40b.co")
  })

  it("keeps line breaks out of the staff appointment subject", () => {
    const r = staffAppointment({ name: "Ada\r\nBcc: x@y.z", email: "a@b.co", phone: null, preferredContact: "email", kind: "video", boutique: null, preferredDate: null, message: null, piece: null, locale: "en" }, null, brand)
    expect(r.subject).not.toMatch(/[\r\n]/)
  })
})

describe("email settings check", () => {
  it("is quiet outside production", () => {
    expect(() => checkEmail({ NODE_ENV: "development" } as any)).not.toThrow()
  })
  it("requires a key, a sender and an https shop address in production", () => {
    expect(() => checkEmail({ NODE_ENV: "production" } as any)).toThrow()
    expect(() => checkEmail({ NODE_ENV: "production", RESEND_API_KEY: "re_x", EMAIL_FROM: "a@b.co", STOREFRONT_URL: "http://x" } as any)).toThrow()
    expect(() => checkEmail({ NODE_ENV: "production", RESEND_API_KEY: "re_x", EMAIL_FROM: "a@b.co", STOREFRONT_URL: "https://richandrare.hk" } as any)).not.toThrow()
  })
})

describe("order email discounts and staff inboxes", () => {
  it("shows a discount line only when there is one", () => {
    expect(orderPlaced("en", order(), brand).text).not.toContain("Discount")
    const t = orderPlaced("en", order({ discount: 1280, total: 11520 }), brand).text
    expect(t).toContain("Discount")
    expect(t).toContain("HK$1,280")
    expect(t).toContain("HK$11,520")
  })

  it("keeps cents when an amount is not whole", () => {
    expect(orderPlaced("en", order({ total: 12800.5 }), brand).text).toContain("HK$12,800.50")
  })

  it("reads one or several staff addresses and drops anything else", () => {
    expect(staffInboxes({ STAFF_NOTIFY_EMAIL: "a@rr.hk, B@rr.hk; a@rr.hk, Eve <e@x.com>, bad" } as any)).toEqual(["a@rr.hk", "b@rr.hk"])
    expect(staffInboxes({ EMAIL_REPLY_TO: "cs@rr.hk" } as any)).toEqual(["cs@rr.hk"])
    expect(staffInboxes({} as any)).toEqual([])
  })

  it("reads the admin list with commas or new lines", () => {
    expect(parseInboxes("biubiu912@gmail.com, ethan@ethandadev.com\nNew@rr.hk")).toEqual(["biubiu912@gmail.com", "ethan@ethandadev.com", "new@rr.hk"])
    expect(parseInboxes("")).toEqual([])
  })

  it("prefers the admin list and falls back to the environment", async () => {
    const withRow = (value: string | null) => ({ resolve: () => ({ listSiteSettings: async () => (value === null ? [] : [{ value }]) }) }) as any
    expect(await staffRecipients(withRow("a@rr.hk, b@rr.hk"), { STAFF_NOTIFY_EMAIL: "env@rr.hk" } as any)).toEqual(["a@rr.hk", "b@rr.hk"])
    expect(await staffRecipients(withRow(""), { STAFF_NOTIFY_EMAIL: "env@rr.hk" } as any)).toEqual(["env@rr.hk"])
    expect(await staffRecipients(withRow(null), { EMAIL_REPLY_TO: "cs@rr.hk" } as any)).toEqual(["cs@rr.hk"])
  })

  it("uses EMAIL_LOGO_URL when set", () => {
    expect(brandFn({ STOREFRONT_URL: "https://test.rr.hk", EMAIL_LOGO_URL: "https://cdn.example.org/l.png" } as any).logoUrl).toBe("https://cdn.example.org/l.png")
    expect(brandFn({ STOREFRONT_URL: "https://rr.hk" } as any).logoUrl).toBe("https://rr.hk/logo-email.png")
  })

  it("does not repeat Hong Kong in the address", () => {
    expect(addressLines({ address_1: "10 Wyndham Street", city: "Hong kong", province: "Hong Kong", postal_code: "", phone: "+852 1" }, "Hong Kong SAR China")).toEqual(["10 Wyndham Street", "Hong Kong SAR China", "+852 1"])
    expect(addressLines({ address_1: "1 Rue X", postal_code: "75001", city: "Paris", province: "Paris" }, "France")).toEqual(["1 Rue X", "75001 Paris", "France"])
  })

  it("runs every send and fails if any failed", async () => {
    const ran: number[] = []
    await expect(sendAll([async () => { ran.push(1) }, async () => { throw new Error("x") }, async () => { ran.push(3) }])).rejects.toThrow("1 of 3")
    expect(ran).toEqual([1, 3])
  })

  it("refuses a staff list with a bad entry in production", () => {
    const env = { NODE_ENV: "production", RESEND_API_KEY: "k", EMAIL_FROM: "x@rr.hk", STOREFRONT_URL: "https://richandrare.hk" }
    expect(() => checkEmail({ ...env, STAFF_NOTIFY_EMAIL: "a@rr.hk,b@rr.hk" } as any)).not.toThrow()
    expect(() => checkEmail({ ...env, STAFF_NOTIFY_EMAIL: "a@rr.hk,Eve <e@x.com>" } as any)).toThrow("STAFF_NOTIFY_EMAIL")
  })
})
