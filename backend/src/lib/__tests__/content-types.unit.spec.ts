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

describe("boutique map fields", () => {
  const boutique = CONTENT_TYPES["boutiques"].schema
  const base = { handle: "hong-kong", name: "Hong Kong", address: "12 Wyndham Street", hours: "11:30 to 19:30" }

  it("accepts coordinates, an empty map, and a map picture", () => {
    expect(boutique.safeParse({ ...base, latitude: 22.28091, longitude: 114.15638 }).success).toBe(true)
    expect(boutique.safeParse({ ...base, latitude: null, longitude: null, map_image_url: null }).success).toBe(true)
    expect(boutique.safeParse({ ...base, map_image_url: "https://cdn.example.com/map.png" }).success).toBe(true)
  })

  it("refuses coordinates off the globe", () => {
    expect(boutique.safeParse({ ...base, latitude: 122.28, longitude: 114.15 }).success).toBe(false)
    expect(boutique.safeParse({ ...base, latitude: 22.28, longitude: 214.15 }).success).toBe(false)
  })

  it("refuses script and off-site tricks in the map link and map picture", () => {
    for (const key of ["map_url", "map_image_url", "image_url"]) {
      for (const v of ["javascript:alert(1)", "JaVaScRiPt:alert(1)", "data:image/svg+xml,<svg onload=alert(1)>", "vbscript:x", "//evil.example/x.png"]) {
        expect({ key, v, ok: boutique.safeParse({ ...base, [key]: v }).success }).toEqual({ key, v, ok: false })
      }
    }
  })

  it("refuses text where the map needs numbers", () => {
    expect(boutique.safeParse({ ...base, latitude: "22px); background:url(//evil" as any, longitude: 114 }).success).toBe(false)
    expect(boutique.safeParse({ ...base, latitude: Number.NaN, longitude: 114 }).success).toBe(false)
  })
})
