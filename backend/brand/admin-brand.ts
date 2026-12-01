import { readFileSync } from "node:fs"
import path from "node:path"
import { motionCss, motionScript } from "./admin-motion"

/**
 * Puts the Rich & Rare logo in the admin: on the sign-in, password reset and
 * invite pages, in the top corner of the sidebar (in place of the store's
 * initial) and as the tab icon. Medusa has no setting for this, so the admin
 * page gets a small stylesheet and script.
 */
const dataUri = (file: string) => `data:image/png;base64,${readFileSync(path.join(__dirname, file)).toString("base64")}`

/** The centred column on Medusa's sign-in, password reset and invite pages (the only full-screen layouts). */
const AUTH = "div.min-h-dvh.w-dvw > div.flex-col.items-center"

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
/* Sign-in, password reset and invite pages: the wordmark above the form */
${AUTH} > div.mb-4:first-child {
  width: 220px; height: 26px; margin-bottom: 28px; box-shadow: none; border-radius: 0; overflow: visible; background: url(${logo}) center / contain no-repeat;
}
${AUTH} > div.mb-4:first-child::after, ${AUTH} > div.mb-4:first-child > * { display: none; }
.dark ${AUTH} > div.mb-4:first-child { filter: invert(1); }
/* Sign-in page: the logo says the name, so no second heading */
html[data-rr-auth="login"] ${AUTH} h1 { display: none; }
/* Links under the form: dark and underlined, readable on the grey page */
${AUTH} span.txt-small { color: var(--fg-subtle); }
${AUTH} span.txt-small a { color: var(--fg-base); text-decoration: underline; text-underline-offset: 3px; }
/* Tables: full frame, so rows don't run edge to edge */
.rr-table { border: 1px solid var(--border-base); border-radius: 8px; overflow-x: auto; overscroll-behavior-x: contain; }
.rr-table tbody tr:last-child { border-bottom: 0; }
/* Phones: a table wider than the screen scrolls sideways inside its frame, so every column and button stays reachable */
@media (max-width: 640px) {
  .rr-table table { min-width: max-content; }
  .rr-table td, .rr-table th { white-space: nowrap; }
}
/* Page tabs (Website, Staff): one line that scrolls sideways when it does not fit */
.rr-tabs { overflow-x: auto; scrollbar-width: none; flex-wrap: nowrap; }
.rr-tabs::-webkit-scrollbar { display: none; }
.rr-tabs > button { white-space: nowrap; flex-shrink: 0; }
/* Tabs kept mounted so edits survive switching: only the chosen one is shown */
[role="tabpanel"][data-state="inactive"] { display: none; }
#rr-lang { display: flex; gap: 4px; justify-content: center; margin-top: 24px; }
#rr-lang button { font: inherit; font-size: 13px; padding: 6px 10px; border-radius: 6px; color: var(--fg-subtle); background: none; border: 0; cursor: pointer; }
#rr-lang button[aria-pressed="true"] { color: var(--fg-base); background: var(--bg-component); box-shadow: var(--borders-base); }
/* Phones: 44px touch targets on the sign-in pages */
@media (max-width: 640px) {
  ${AUTH} input, ${AUTH} button, #rr-lang button { min-height: 44px; }
  ${AUTH} div.relative > div.absolute.right-0 { width: 44px; height: 44px; }
  ${AUTH} div.relative > div.absolute.right-0 > button { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; }
  ${AUTH} span.txt-small a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 6px; }
}
/* View-only website forms: keep the values readable (disabled boxes fade them below 4.5:1) */
fieldset.rr-readonly:disabled :is(input, textarea) { color: inherit; -webkit-text-fill-color: currentColor; opacity: 1; }
:root[data-rr-hide~="staff"] nav a[href$="/app/staff"], :root[data-rr-hide~="appointments"] nav a[href$="/app/appointments"] { display: none !important; }
`
  // English / Chinese switch on the sign-in, password reset and invite pages.
  // The admin reads its language from the "lng" cookie.
  // Tab titles: Medusa ends each one with "- Medusa"; show the shop's name instead.
  const script = `
(function(){
  var langs=[["en","English"],["zhTW","繁體中文"],["zhCN","简体中文"]];
  var box=${JSON.stringify(AUTH)};
  function cur(){var m=document.cookie.match(/(?:^|; )lng=([^;]+)/);return m?decodeURIComponent(m[1]):(localStorage.getItem("lng")||"en")}
  function set(l){document.cookie="lng="+l+"; path=/; max-age=31536000; samesite=lax";try{localStorage.setItem("lng",l)}catch(e){}location.reload()}
  function title(){
    var t=document.title;
    if(t==="Medusa"){document.title="Rich & Rare";return}
    var n=t.replace(/\\s*[-|\\u2013]\\s*Medusa$/,"");
    if(n===t)return;
    n=/Rich & Rare/.test(n)?n:n+" - Rich & Rare";
    if(n!==t)document.title=n;
  }
  // Sidebar entries the signed-in role cannot open are left out (the server refuses them either way).
  var acc=null,asking=false,askedAt=0;
  function access(auth,root){
    if(auth){acc=null;root.removeAttribute("data-rr-hide");return}
    if(acc||asking||Date.now()-askedAt<5000)return;
    asking=true;askedAt=Date.now();
    fetch("/admin/me/access",{credentials:"include"}).then(function(r){return r.status===403?{}:r.ok?r.json():null}).then(function(a){
      asking=false;if(!a)return;acc=a;var h=[];
      if(!a.staff_roles&&!a.change_log)h.push("staff");
      if(!a.appointments)h.push("appointments");
      root.setAttribute("data-rr-hide",h.join(" "));
    }).catch(function(){asking=false});
  }
  function mount(){
    title();
    var p=location.pathname,root=document.documentElement;
    var auth=p.indexOf("/login")>-1?"login":p.indexOf("/reset-password")>-1?"reset":p.indexOf("/invite")>-1?"invite":"";
    if(root.getAttribute("data-rr-auth")!==(auth||null)){auth?root.setAttribute("data-rr-auth",auth):root.removeAttribute("data-rr-auth")}
    access(auth,root);
    var b=document.querySelector(box);
    var el=document.getElementById("rr-lang");
    if(!auth||!b){if(el)el.remove();return}
    if(el&&b.contains(el))return;
    if(el)el.remove();
    el=document.createElement("div");el.id="rr-lang";el.setAttribute("role","group");el.setAttribute("aria-label","Language / 語言");
    var c=cur();
    langs.forEach(function(x){var btn=document.createElement("button");btn.type="button";btn.textContent=x[1];btn.setAttribute("aria-pressed",String(c===x[0]));btn.onclick=function(){set(x[0])};el.appendChild(btn)});
    b.appendChild(el);
  }
  new MutationObserver(mount).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  mount();
})();
`
  return {
    name: "rr-admin-brand",
    transformIndexHtml(html: string) {
      return html
        .replace(/<link[^>]+rel="icon"[^>]*>/g, "")
        .replace("</head>", `<link rel="icon" type="image/png" href="${icon}"><title>Rich &amp; Rare admin</title><style>${css}${motionCss}</style><script>${script}${motionScript}</script></head>`)
    },
  }
}
