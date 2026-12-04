import { createHash } from "node:crypto"
import { checkNewPassword, isBreachedPassword } from "../password-policy"

const sha = (p: string) => createHash("sha1").update(p).digest("hex").toUpperCase()
const reply = (body: string, ok = true) => jest.fn().mockResolvedValue({ ok, text: async () => body }) as any

describe("password policy", () => {
  it("finds a breached password and sends only a 5 character prefix", async () => {
    const h = sha("password1234")
    const f = reply(`0018A45C4D1DEF81644B54AB7F969B88D65:3\n${h.slice(5)}:42\n`)
    expect(await isBreachedPassword("password1234", f)).toBe(true)
    expect(f.mock.calls[0][0]).toBe(`https://api.pwnedpasswords.com/range/${h.slice(0, 5)}`)
  })
  it("ignores padding rows with a zero count", async () => {
    expect(await isBreachedPassword("a-long-unique-pass", reply(`${sha("a-long-unique-pass").slice(5)}:0\n`))).toBe(false)
  })
  it("accepts the password when the service is down", async () => {
    expect(await isBreachedPassword("whatever-long", (async () => { throw new Error("x") }) as any)).toBe(false)
    expect(await isBreachedPassword("whatever-long", reply("", false))).toBe(false)
  })
  it("rejects short and non-string passwords without calling out", async () => {
    const f = reply("")
    expect(await checkNewPassword("short", f)).toBe("short")
    expect(await checkNewPassword(undefined, f)).toBe("short")
    expect(f).not.toHaveBeenCalled()
  })
  it("returns ok for a clean password", async () => {
    expect(await checkNewPassword("correct horse battery", reply("ABCDE:1\n"))).toBe("ok")
  })
})
