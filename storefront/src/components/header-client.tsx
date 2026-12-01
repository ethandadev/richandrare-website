"use client"

import Link from "next/link"
import Image from "next/image"
import { Suspense, useCallback, useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import type { Locale } from "@/lib/i18n"
import type { Dictionary } from "@/lib/dictionary"
import { BagIcon, ChevronIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "./icons"
import { LangSelect } from "./lang-select"
import { useFocusTrap } from "./use-focus-trap"
import { usePresence } from "./use-presence"

export type NavCollection = { handle: string; title: string; family: "rich" | "rare"; thumb: string | null }

type Props = {
  locale: Locale
  t: Dictionary["nav"]
  categories: { handle: string; name: string }[]
  collections: NavCollection[]
  bagCount: number
  wishCount: number
  heroTone: "light" | "dark"
}

export function HeaderClient({ locale, t, categories, collections, bagCount, wishCount, heroTone }: Props) {
  const pathname = usePathname()
  const isHome = pathname === `/${locale}` || pathname === `/${locale}/` || pathname.startsWith(`/${locale}/preview/`)
  // The home picture can change tone (a rotating hero), so the header follows the picture on screen.
  const [liveTone, setLiveTone] = useState<"light" | "dark" | null>(null)
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>(".hero[data-tone]")
    if (!hero) { setLiveTone(null); return }
    const read = () => setLiveTone(hero.dataset.tone === "light" ? "light" : "dark")
    read()
    const mo = new MutationObserver(read)
    mo.observe(hero, { attributes: true, attributeFilter: ["data-tone"] })
    return () => mo.disconnect()
  }, [pathname])
  const [scrolled, setScrolled] = useState(false)
  const [mega, setMega] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [hovered, setHovered] = useState(false)
  const megaTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const megaBtn = useRef<HTMLButtonElement>(null)
  const megaRef = useRef<HTMLDivElement>(null)
  const navListRef = useRef<HTMLUListElement>(null)
  const focusIntoMega = useRef(false)
  const menuBtn = useRef<HTMLButtonElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const drawerRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Close menus when the page changes.
  useEffect(() => {
    setMega(false)
    setDrawer(false)
  }, [pathname])

  const closeMega = useCallback((focusBack = false) => {
    setMega(false)
    if (focusBack) megaBtn.current?.focus()
  }, [])

  useEffect(() => {
    if (!mega) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMega(true)
    const onClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) closeMega()
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("mousedown", onClick)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("mousedown", onClick)
    }
  }, [mega, closeMega])

  // Opened from the keyboard: move focus into the panel so Tab walks its links first.
  useEffect(() => {
    if (!mega || !focusIntoMega.current) return
    focusIntoMega.current = false
    megaRef.current?.querySelector<HTMLElement>("a[href]")?.focus()
  }, [mega])

  const megaLinks = () => Array.from(megaRef.current?.querySelectorAll<HTMLElement>("a[href]") ?? [])

  // The panel comes after the category links in the page, so Tab order is steered as if it sat right after the trigger.
  const onTriggerKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey && mega)) {
      const first = megaLinks()[0]
      if (mega && first) {
        e.preventDefault()
        first.focus()
      } else if (e.key === "ArrowDown") {
        e.preventDefault()
        focusIntoMega.current = true
        setMega(true)
      }
    }
  }

  const onMegaKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab") return
    const links = megaLinks()
    if (e.shiftKey && document.activeElement === links[0]) {
      e.preventDefault()
      megaBtn.current?.focus()
    } else if (!e.shiftKey && document.activeElement === links[links.length - 1]) {
      e.preventDefault()
      setMega(false)
      const next = navListRef.current?.querySelector<HTMLElement>(":scope > li:nth-child(2) a")
      ;(next ?? megaBtn.current)?.focus()
    }
  }

  // Close when focus moves anywhere outside the trigger and the panel.
  const onMegaBlur = (e: React.FocusEvent) => {
    const to = e.relatedTarget as Node | null
    if (!to || to === megaBtn.current || megaRef.current?.contains(to)) return
    setMega(false)
  }

  const closeDrawer = useCallback(() => {
    setDrawer(false)
    menuBtn.current?.focus()
  }, [])
  useFocusTrap(drawerRef, drawer, closeDrawer)

  useEffect(() => {
    document.documentElement.style.overflow = drawer ? "hidden" : ""
  }, [drawer])

  const hoverOpen = (open: boolean) => {
    if (megaTimer.current) clearTimeout(megaTimer.current)
    megaTimer.current = setTimeout(() => setMega(open), open ? 120 : 220)
  }

  // Panels stay in the page for their closing animation (see styles/motion.css).
  const megaState = usePresence(mega, 150)
  const drawerState = usePresence(drawer, 200)

  const overHero = isHome && !scrolled && !mega && !hovered && !drawer
  const rare = collections.filter((c) => c.family === "rare")
  const rich = collections.filter((c) => c.family === "rich")
  const href = (p: string) => `/${locale}${p}`
  const current = (p: string) => (pathname === href(p) || pathname.startsWith(href(p) + "/") ? "page" : undefined)

  return (
    <header
      ref={headerRef}
      className="site-header"
      data-home={isHome}
      data-over-hero={overHero}
      data-tone={liveTone ?? heroTone}
      onMouseEnter={() => setHovered(true)}
      onPointerMove={() => { if (!hovered) setHovered(true) }}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="wrap header-top">
        <div className="header-left">
          {/* Until the page's scripts have started (or without them) the menu is a plain link to all jewellery. */}
          {ready ? (
            <button ref={menuBtn} type="button" className="icon-btn only-mobile" aria-label={t.menu} aria-expanded={drawer} onClick={() => setDrawer(true)}>
              <MenuIcon />
            </button>
          ) : (
            <Link className="icon-btn only-mobile" href={href("/jewellery")} aria-label={t.menu}><MenuIcon /></Link>
          )}
          <Link className="icon-btn only-mobile" href={href("/search")} aria-label={t.search}><SearchIcon /></Link>
          <span className="only-desktop">
            <Suspense fallback={null}><LangSelect locale={locale} label={t.language} /></Suspense>
          </span>
          <Link className="text-link only-desktop with-icon" href={href("/search")}><SearchIcon />{t.search}</Link>
        </div>
        <Link href={href("")} className="logo-link" aria-label={t.home}>
          <span className="logo" />
        </Link>
        <div className="header-right">
          <Link className="text-link only-desktop" href={href("/client-service")}>{t.client_service}</Link>
          <Link className="icon-btn only-desktop" href={href("/account")} aria-label={t.account}><UserIcon /></Link>
          <Link className="icon-btn" href={href("/wishlist")} aria-label={t.wishlist}>
            <HeartIcon />
            {wishCount > 0 && <span className="badge-count">{wishCount}</span>}
          </Link>
          <Link className="icon-btn" href={href("/bag")} aria-label={bagCount === 1 ? t.bag_count_one : bagCount ? t.bag_count.replace("{count}", String(bagCount)) : t.bag}>
            <BagIcon />
            {bagCount > 0 && <span className="badge-count">{bagCount}</span>}
          </Link>
        </div>
      </div>

      <nav className="main-nav" aria-label={t.main}>
        <ul ref={navListRef}>
          <li onMouseEnter={() => hoverOpen(true)} onMouseLeave={() => hoverOpen(false)}>
            <button
              ref={megaBtn}
              type="button"
              className="nav-trigger"
              aria-expanded={mega}
              aria-controls="mega-jewellery"
              onClick={(e) => {
                focusIntoMega.current = e.detail === 0 && !mega
                setMega((m) => !m)
              }}
              onKeyDown={onTriggerKey}
              onBlur={onMegaBlur}
            >
              {t.jewellery}
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.handle}>
              <Link href={href(`/c/${c.handle}`)} aria-current={current(`/c/${c.handle}`)}>{c.name}</Link>
            </li>
          ))}
        </ul>
        {megaState && (
          <div
            id="mega-jewellery"
            ref={megaRef}
            className="mega"
            data-state={megaState}
            inert={megaState === "closing"}
            onMouseEnter={() => hoverOpen(true)}
            onMouseLeave={() => hoverOpen(false)}
            onKeyDown={onMegaKey}
            onBlur={onMegaBlur}
          >
            <div className="wrap mega-grid">
              <div className="mega-rare">
                <h2>Rare</h2>
                <p>{withoutFamily(t.rare_family)}</p>
                <ul>
                  {rare.map((c) => (
                    <li key={c.handle}>
                      <Link href={href(`/collections/${c.handle}`)}>
                        <div className="thumb">{c.thumb && <Image src={c.thumb} alt="" width={300} height={300} sizes="(min-width: 1500px) 180px, 150px" />}</div>
                        <span>{c.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mega-rule" />
              <div className="mega-rich">
                <h2>Rich</h2>
                <p>{withoutFamily(t.rich_family)}</p>
                <ul>
                  {rich.map((c) => (
                    <li key={c.handle}>
                      <Link href={href(`/collections/${c.handle}`)}>
                        <div className="thumb">{c.thumb && <Image src={c.thumb} alt="" width={300} height={300} sizes="(min-width: 1500px) 180px, 150px" />}</div>
                        <span>{c.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="wrap mega-foot">
              <Link href={href("/jewellery")}>{t.all_collections}</Link>
            </div>
          </div>
        )}
      </nav>

      {drawerState && (
        <>
          <div className="drawer-backdrop" data-state={drawerState} onClick={closeDrawer} />
          <div ref={drawerRef} className="drawer" data-state={drawerState} inert={drawerState === "closing"} role="dialog" aria-modal="true" aria-label={t.menu}>
            <div className="drawer-head">
              <span className="logo" style={{ width: 160 }} />
              <button type="button" className="icon-btn" aria-label={t.close_menu} onClick={closeDrawer}><CloseIcon /></button>
            </div>
            <nav aria-label={t.main}>
              <ul>
                <li>
                  <details>
                    <summary>{t.jewellery}<ChevronIcon /></summary>
                    <p className="family-label">{t.rare_family}</p>
                    <ul>{rare.map((c) => <li key={c.handle}><Link href={href(`/collections/${c.handle}`)}>{c.title}</Link></li>)}</ul>
                    <p className="family-label">{t.rich_family}</p>
                    <ul>{rich.map((c) => <li key={c.handle}><Link href={href(`/collections/${c.handle}`)}>{c.title}</Link></li>)}</ul>
                    <ul><li><Link href={href("/jewellery")}>{t.all_collections}</Link></li></ul>
                  </details>
                </li>
                {categories.map((c) => (
                  <li key={c.handle}><Link href={href(`/c/${c.handle}`)}>{c.name}</Link></li>
                ))}
              </ul>
            </nav>
            <ul className="drawer-secondary">
              <li><Link href={href("/account")}>{t.account}</Link></li>
              <li><Link href={href("/client-service")}>{t.client_service}</Link></li>
              <li><Suspense fallback={null}><LangSelect locale={locale} label={t.language} variant="inline" /></Suspense></li>
            </ul>
          </div>
        </>
      )}
    </header>
  )
}

/** "Rare: high jewellery" reads "High jewellery" under the "Rare" heading of the mega menu. */
function withoutFamily(label: string) {
  const rest = label.replace(/^(Rare|Rich)\s*[:：]\s*/, "")
  return rest.charAt(0).toLocaleUpperCase() + rest.slice(1)
}
