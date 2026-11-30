/* Thin-line icons drawn for the site: 24px grid, 1.25 stroke, matching the hairline type. */
type P = { title?: string }
const base = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.25, strokeLinecap: "round" as const, strokeLinejoin: "round" as const }

export const SearchIcon = ({ title }: P) => (
  <svg {...base} aria-hidden={!title} role={title ? "img" : undefined}>{title && <title>{title}</title>}<circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /></svg>
)
export const UserIcon = ({ title }: P) => (
  <svg {...base} aria-hidden={!title}>{title && <title>{title}</title>}<circle cx="12" cy="8.5" r="3.75" /><path d="M4.5 20c1.2-3.6 4-5.25 7.5-5.25s6.3 1.65 7.5 5.25" /></svg>
)
export const HeartIcon = ({ filled }: P & { filled?: boolean }) => (
  <svg {...base} aria-hidden fill={filled ? "currentColor" : "none"}><path d="M12 19.5s-7.5-4.4-7.5-10A4.1 4.1 0 0 1 12 7.2a4.1 4.1 0 0 1 7.5 2.3c0 5.6-7.5 10-7.5 10Z" /></svg>
)
export const BagIcon = () => (
  <svg {...base} aria-hidden><path d="M5.5 8.5h13l-1 11.5h-11l-1-11.5Z" /><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" /></svg>
)
export const MenuIcon = () => (
  <svg {...base} aria-hidden><path d="M4 7.5h16M4 12h16M4 16.5h16" /></svg>
)
export const CloseIcon = () => (
  <svg {...base} aria-hidden><path d="m6 6 12 12M18 6 6 18" /></svg>
)
export const ChevronIcon = ({ dir = "down" }: { dir?: "down" | "left" | "right" }) => (
  <svg {...base} aria-hidden style={{ transform: dir === "left" ? "rotate(90deg)" : dir === "right" ? "rotate(-90deg)" : undefined }}><path d="m7 10 5 5 5-5" /></svg>
)
export const PinIcon = () => (
  <svg {...base} aria-hidden><path d="M12 20.5s6-5.6 6-10.5a6 6 0 0 0-12 0c0 4.9 6 10.5 6 10.5Z" /><circle cx="12" cy="10" r="2.2" /></svg>
)
