import { CONTENT_TYPES } from "../content-types"

const link = (v: string) => CONTENT_TYPES["press"].schema.shape.url.safeParse(v).success

describe("links staff can enter in website content", () => {
  it("accepts web addresses and paths on our own site", () => {
    for (const v of ["", "https://www.vogue.com/article", "http://example.org", "/collections/alphabet", "/"]) expect({ v, ok: link(v) }).toEqual({ v, ok: true })
  })

  it("refuses script links and addresses that only look like paths", () => {
    for (const v of ["javascript:alert(1)", "data:text/html,x", "//evil.example", "/\\evil.example", "https://", "/a b"]) expect({ v, ok: link(v) }).toEqual({ v, ok: false })
  })
})
