import { readFileSync } from "node:fs"
import path from "node:path"

/**
 * Puts the Rich & Rare logo in the admin: on the sign-in page, in the top
 * corner of the sidebar (in place of the store's initial) and as the tab icon.
 * Medusa has no setting for this, so the admin page gets a small stylesheet.
 */
const dataUri = (file: string) => `data:image/png;base64,${readFileSync(path.join(__dirname, file)).toString("base64")}`

export function adminBrandPlugin() {
  const logo = dataUri("rr-logo.png")
  const icon = dataUri("icon.png")
  const css = `
/* Sidebar: store switcher shows the logo instead of "R" and the store name */
div.sticky.top-0 button[aria-haspopup="menu"]:has(span.txt-compact-xsmall-plus) { grid-template-columns: 1fr 15px; padding: 8px 8px 8px 10px; }
div.sticky.top-0 button[aria-haspopup="menu"]:has(span.txt-compact-xsmall-plus) > span:first-child { display: none; }
div.sticky.top-0 button[aria-haspopup="menu"]:has(span.txt-compact-xsmall-plus) > div p {
  font-size: 0; height: 18px; background: url(${logo}) left center / contain no-repeat;
}
.dark div.sticky.top-0 button[aria-haspopup="menu"]:has(span.txt-compact-xsmall-plus) > div p { filter: invert(1); }
/* Sign-in page: the wordmark above the form */
div.max-w-\\[280px\\] > div.mb-4:first-child {
  width: 220px; height: 26px; margin-bottom: 28px; box-shadow: none; border-radius: 0; overflow: visible; background: url(${logo}) center / contain no-repeat;
}
div.max-w-\\[280px\\] > div.mb-4:first-child::after, div.max-w-\\[280px\\] > div.mb-4:first-child > div { display: none; }
.dark div.max-w-\\[280px\\] > div.mb-4:first-child { filter: invert(1); }
`
  return {
    name: "rr-admin-brand",
    transformIndexHtml(html: string) {
      return html
        .replace(/<link[^>]+rel="icon"[^>]*>/g, "")
        .replace("</head>", `<link rel="icon" type="image/png" href="${icon}"><title>Rich &amp; Rare admin</title><style>${css}</style></head>`)
    },
  }
}
