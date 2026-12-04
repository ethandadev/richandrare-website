import type { Boutique } from "@/lib/types"
import type { Locale } from "@/lib/i18n"
import { MapTiles } from "./map-tiles"
import { coordsOf, inMainlandChina, type Coords } from "@/lib/boutique-geo"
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
  // Two sentences, joined with the full stop of the page language.
  const frameLabel = /^(zh|ja)/.test(locale) ? `${alt}。${primary.label}` : `${alt}. ${primary.label}`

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
          <MapTiles tiles={tilesAround(c)} size={TILE} label={alt} />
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
