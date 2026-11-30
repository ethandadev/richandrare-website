import { medusaIntegrationTestRunner } from "@medusajs/test-utils"

jest.setTimeout(120 * 1000)

const ok = { validateStatus: () => true }

medusaIntegrationTestRunner({
  testSuite: ({ api }) => {
    describe("Sign-in rate limits", () => {
      const attempt = (headers: Record<string, string> = {}, path = "/auth/customer/emailpass") =>
        api.post(path, { email: "victim@test.local", password: "wrong" }, { headers, ...ok })

      it("slows down password guessing on the shop sign-in", async () => {
        const statuses: number[] = []
        for (let i = 0; i < 12; i++) statuses.push((await attempt()).status)
        expect(statuses.slice(-1)[0]).toBe(429)
      })

      it("cannot be reset by sending a made-up Cloudflare visitor address", async () => {
        // Without Cloudflare in front, anyone can set this header to anything.
        const statuses: number[] = []
        for (let i = 0; i < 12; i++) statuses.push((await attempt({ "cf-connecting-ip": `203.0.113.${i}` }, "/auth/user/emailpass")).status)
        expect(statuses.slice(-1)[0]).toBe(429)
      })

      it("cannot be skipped with a trailing slash or different letter case", async () => {
        const statuses: number[] = []
        for (let i = 0; i < 12; i++) statuses.push((await attempt({}, i % 2 ? "/auth/user/emailpass/" : "/AUTH/user/emailpass")).status)
        expect(statuses).toContain(429)
      })
    })
  },
})
