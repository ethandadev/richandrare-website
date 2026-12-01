import type { Boutique } from "@/lib/types"
import type { Locale } from "@/lib/i18n"
import "./boutique-map.css"

/**
 * The map beside each boutique's address.
 *
 * A map picture uploaded by staff wins. Otherwise, when the boutique has
 * coordinates, the map is drawn from OpenStreetMap tiles: plain <img> tiles
 * placed with calc(50% + offset), so the store sits in the middle at any
 * width with no script. With neither, no map is shown, only the links.
 */

const ZOOM = 16
const TILE = 256
// Tiles are fetched to cover a frame up to this size around the store (4:3, the widest the frame grows).
const HALF_W = 384
const HALF_H = 288

export type BoutiqueMapLabels = {
  google: string
  apple: string
  amap: string
  /** "{name}" is replaced. */
  alt: string
}

type Coords = { lat: number; lng: number }

function coordsOf(b: Boutique): Coords | null {
  const lat = b.latitude, lng = b.longitude
  if (typeof lat !== "number" || typeof lng !== "number" || !Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (Math.abs(lat) > 85 || Math.abs(lng) > 180) return null
  return { lat, lng }
}

/** Mainland China, where Google Maps is blocked: Amap is offered first. Hong Kong, Macau and Taiwan are left out. */
function inMainlandChina({ lat, lng }: Coords) {
  if (lat < 18 || lat > 54 || lng < 73 || lng > 135) return false
  // Rough boxes; the Hong Kong one also takes in a strip of Shenzhen along the border.
  if (lat > 22.15 && lat < 22.56 && lng > 113.83 && lng < 114.44) return false // Hong Kong
  if (lat > 22.1 && lat < 22.22 && lng > 113.52 && lng < 113.61) return false // Macau
  if (lat > 21.8 && lat < 25.4 && lng > 119.9 && lng < 122.1) return false // Taiwan
  return true
}

/** Global pixel position of a point in Web Mercator at the given zoom. */
function project({ lat, lng }: Coords, z: number) {
  const scale = TILE * 2 ** z
  const r = (lat * Math.PI) / 180
  return {
    x: ((lng + 180) / 360) * scale,
    y: ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * scale,
  }
}

function tilesAround(c: Coords) {
  const p = project(c, ZOOM)
  const px = Math.round(p.x), py = Math.round(p.y)
  const max = 2 ** ZOOM - 1
  const tiles: { key: string; src: string; left: number; top: number }[] = []
  for (let ty = Math.floor((py - HALF_H) / TILE); ty <= Math.floor((py + HALF_H) / TILE); ty++) {
    if (ty < 0 || ty > max) continue
    for (let tx = Math.floor((px - HALF_W) / TILE); tx <= Math.floor((px + HALF_W) / TILE); tx++) {
      const x = ((tx % (max + 1)) + max + 1) % (max + 1)
      tiles.push({ key: `${tx}-${ty}`, src: `https://tile.openstreetmap.org/${ZOOM}/${x}/${ty}.png`, left: tx * TILE - px, top: ty * TILE - py })
    }
  }
  return tiles
}

export function directionLinks(b: Boutique, locale: Locale, labels: BoutiqueMapLabels) {
  const c = coordsOf(b)
  const google = { key: "google", label: labels.google, href: b.map_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}` }
  const apple = {
    key: "apple", label: labels.apple,
    href: c ? `https://maps.apple.com/?ll=${c.lat},${c.lng}&q=${encodeURIComponent(b.name)}` : `https://maps.apple.com/?q=${encodeURIComponent(b.address)}`,
  }
  const amap = {
    key: "amap", label: labels.amap,
    href: c
      ? `https://uri.amap.com/marker?position=${c.lng},${c.lat}&name=${encodeURIComponent(b.name)}&coordinate=wgs84&callnative=1`
      : `https://uri.amap.com/search?keyword=${encodeURIComponent(b.address)}&callnative=1`,
  }
  const amapFirst = locale === "zh-cn" || (c ? inMainlandChina(c) : false)
  return amapFirst ? [amap, google, apple] : [google, apple, amap]
}

export function BoutiqueMap({ boutique: b, locale, labels }: { boutique: Boutique; locale: Locale; labels: BoutiqueMapLabels }) {
  const links = directionLinks(b, locale, labels)
  const c = coordsOf(b)
  const alt = labels.alt.replace("{name}", b.name)
  const primary = links[0]
  const frameLabel = `${alt}. ${primary.label}`

  let figure = null
  if (b.map_image_url) {
    figure = (
      <figure className="bmap">
        <a className="bmap-frame" href={primary.href} target="_blank" rel="noopener noreferrer" aria-label={frameLabel}>
          {/* eslint-disable-next-line @next/next/no-img-element -- staff upload from any host */}
          <img className="bmap-picture" src={b.map_image_url} alt={alt} width={1200} height={900} loading="lazy" decoding="async" />
        </a>
      </figure>
    )
  } else if (c) {
    figure = (
      <figure className="bmap">
        <a className="bmap-frame" href={primary.href} target="_blank" rel="noopener noreferrer" aria-label={frameLabel}>
          <span className="bmap-tiles" role="img" aria-label={alt}>
            {tilesAround(c).map((t) => (
              // eslint-disable-next-line @next/next/no-img-element -- map tiles, placed by hand
              <img key={t.key} src={t.src} alt="" width={TILE} height={TILE} loading="lazy" decoding="async" draggable={false}
                style={{ left: `calc(50% + ${t.left}px)`, top: `calc(50% + ${t.top}px)` }} />
            ))}
          </span>
          <svg className="bmap-pin" viewBox="0 0 24 32" width="24" height="32" aria-hidden>
            <path d="M12 31s10-10.2 10-18.5A10 10 0 0 0 2 12.5C2 20.8 12 31 12 31Z" />
            <circle cx="12" cy="12.5" r="3.6" />
          </svg>
        </a>
        <figcaption className="bmap-attr">
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>
        </figcaption>
      </figure>
    )
  }

  return (
    <>
      {figure}
      <ul className="bmap-links">
        {links.map((l) => (
          <li key={l.key}><a className="more-link" href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a></li>
        ))}
      </ul>
    </>
  )
}
