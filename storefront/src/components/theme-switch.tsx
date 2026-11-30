"use client"

import { useEffect, useState } from "react"

type Mode = "system" | "light" | "dark"

export function ThemeSwitch({ labels }: { labels: { theme: string; theme_system: string; theme_light: string; theme_dark: string } }) {
  const [mode, setMode] = useState<Mode>("system")
  useEffect(() => {
    try {
      const v = localStorage.getItem("rr_theme")
      if (v === "light" || v === "dark") setMode(v)
    } catch {}
  }, [])
  const change = (m: Mode) => {
    setMode(m)
    const root = document.documentElement
    try {
      if (m === "system") localStorage.removeItem("rr_theme")
      else localStorage.setItem("rr_theme", m)
    } catch {}
    if (m === "system") root.removeAttribute("data-theme")
    else root.setAttribute("data-theme", m)
  }
  return (
    <label className="theme-switch">
      <span>{labels.theme}</span>
      <select className="select" value={mode} onChange={(e) => change(e.target.value as Mode)}>
        <option value="system">{labels.theme_system}</option>
        <option value="light">{labels.theme_light}</option>
        <option value="dark">{labels.theme_dark}</option>
      </select>
    </label>
  )
}
