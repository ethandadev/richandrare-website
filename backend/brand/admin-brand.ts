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
/* Tables: full frame, so rows don't run edge to edge */
.rr-table { border: 1px solid var(--border-base); border-radius: 8px; overflow: hidden; }
.rr-table tbody tr:last-child { border-bottom: 0; }
/* Sign-in page: the logo says the name, so no second heading */
div.max-w-\\[280px\\] h1 { display: none; }
#rr-lang { display: flex; gap: 4px; justify-content: center; margin-top: 24px; }
#rr-lang button { font: inherit; font-size: 13px; padding: 6px 10px; border-radius: 6px; color: var(--fg-subtle); background: none; border: 0; cursor: pointer; }
#rr-lang button[aria-pressed="true"] { color: var(--fg-base); background: var(--bg-component); box-shadow: var(--borders-base); }
`
  // English / Chinese switch on the sign-in and password reset pages. The admin reads its language from the "lng" cookie.
  const script = `
(function(){
  var langs=[["en","English"],["zhTW","繁體中文"],["zhCN","简体中文"]];
  function cur(){var m=document.cookie.match(/(?:^|; )lng=([^;]+)/);return m?decodeURIComponent(m[1]):(localStorage.getItem("lng")||"en")}
  function set(l){document.cookie="lng="+l+"; path=/; max-age=31536000; samesite=lax";try{localStorage.setItem("lng",l)}catch(e){}location.reload()}
  function mount(){
    var box=document.querySelector("div.max-w-\\\\[280px\\\\]");
    var auth=["/login","/reset-password","/invite"].some(function(x){return location.pathname.indexOf(x)>-1});
    var el=document.getElementById("rr-lang");
    if(!auth||!box){if(el)el.remove();return}
    if(el&&box.contains(el))return;
    if(el)el.remove();
    el=document.createElement("div");el.id="rr-lang";el.setAttribute("role","group");el.setAttribute("aria-label","Language / 語言");
    var c=cur();
    langs.forEach(function(x){var b=document.createElement("button");b.type="button";b.textContent=x[1];b.setAttribute("aria-pressed",String(c===x[0]));b.onclick=function(){set(x[0])};el.appendChild(b)});
    box.appendChild(el);
  }
  new MutationObserver(mount).observe(document.documentElement,{childList:true,subtree:true});
})();
`
  return {
    name: "rr-admin-brand",
    transformIndexHtml(html: string) {
      return html
        .replace(/<link[^>]+rel="icon"[^>]*>/g, "")
        .replace("</head>", `<link rel="icon" type="image/png" href="${icon}"><title>Rich &amp; Rare admin</title><style>${css}</style><script>${script}</script></head>`)
    },
  }
}
