import type { Boutique } from "./types"

export type Coords = { lat: number; lng: number }

export function coordsOf(b: Boutique): Coords | null {
  const lat = b.latitude, lng = b.longitude
  if (typeof lat !== "number" || typeof lng !== "number" || !Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (Math.abs(lat) > 85 || Math.abs(lng) > 180) return null
  return { lat, lng }
}

/** Mainland China, where Google Maps is blocked: Amap is offered first. Hong Kong, Macau and Taiwan are left out. */
export function inMainlandChina({ lat, lng }: Coords) {
  if (lat < 18 || lat > 54 || lng < 73 || lng > 135) return false
  // Rough boxes; the Hong Kong one also takes in a strip of Shenzhen along the border.
  if (lat > 22.15 && lat < 22.56 && lng > 113.83 && lng < 114.44) return false // Hong Kong
  if (lat > 22.1 && lat < 22.22 && lng > 113.52 && lng < 113.61) return false // Macau
  if (lat > 21.8 && lat < 25.4 && lng > 119.9 && lng < 122.1) return false // Taiwan
  return true
}

/** Country code for a boutique, from its map position: "cn" for the mainland, otherwise "hk". */
export function boutiqueCountry(b: Boutique): string {
  const c = coordsOf(b)
  return c && inMainlandChina(c) ? "cn" : "hk"
}

