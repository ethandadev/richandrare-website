/**
 * Motion for the admin: pages, drawers, modals, menus, tabs, toasts and
 * loading placeholders ease in instead of snapping. Medusa's own components
 * already fade some of these; the rules below replace those animations with
 * one timing and easing, so nothing animates twice. All movement sits inside
 * prefers-reduced-motion: no-preference, so staff who ask their system for
 * less motion get Medusa's plain admin; the blue marks for the current
 * sidebar item and tab show either way, they just don't draw in.
 *
 * Selectors key on Radix data-state / data-side, roles and aria attributes;
 * where a Medusa component has no such hook, on the animation class it
 * already carries (slide-in-from-right is the drawer, slide-in-from-bottom the
 * full-screen modal).
 */

/** Drawer panel and full-screen modal (Radix dialog contents, portalled straight into <body>). */
// Popovers also carry side-dependent slide-in classes, so only the open-state class marks a drawer or modal.
const DRAWER = `[role="dialog"][data-state][class*="data-[state=open]:slide-in-from-right"]:not([data-radix-popper-content-wrapper] > *)`
const FOCUS_MODAL = `[role="dialog"][data-state][class*="data-[state=open]:slide-in-from-bottom"]:not([data-radix-popper-content-wrapper] > *)`
/** Confirmation prompts ("Delete this product?") */
const PROMPT = `[role="alertdialog"][data-state]`
/** The dimmed backdrop behind drawers, modals and prompts. */
const OVERLAY = `[data-state][class~="bg-ui-bg-overlay"]`
/** Sidebar links (main and settings): rounded links outside the page and its dialogs. Only the current one carries aria-current. */
const SIDE_LINK = `a[href][class~="rounded-md"]:not(main a, [role="dialog"] a)`
/** Dropdown menus, popovers, selects and tooltips: Radix wraps each in a positioned wrapper. */
const POPPER = `[data-radix-popper-content-wrapper] > [data-state]`

export const motionCss = `
:root { --rr-ease: cubic-bezier(0.2, 0, 0, 1); --rr-accent: #2f6f84; }
.dark { --rr-accent: #8cc3d4; }
/* Sidebar (main and settings): a blue bar beside the current item */
${SIDE_LINK} { position: relative; }
${SIDE_LINK}::before {
  content: ""; position: absolute; left: -8px; top: 6px; bottom: 6px; width: 2px; border-radius: 2px;
  background: var(--rr-accent); transform: scaleY(0); pointer-events: none;
}
${SIDE_LINK}[aria-current="page"]::before { transform: scaleY(1); }
/* Tabs: a blue line under the active tab; with motion it draws in from the left */
[role="tab"] { position: relative; }
[role="tab"]::after {
  content: ""; position: absolute; left: 10px; right: 10px; bottom: -5px; height: 2px; border-radius: 2px;
  background: var(--rr-accent); transform: scaleX(0); transform-origin: left center; pointer-events: none;
}
[role="tab"][data-state="active"]::after { transform: scaleX(1); }
/* Progress tabs (create product): the line runs along the bottom edge of the step */
[role="tab"][class*="h-[52px]"]::after { left: 0; right: 0; bottom: 0; border-radius: 0; }
@media (prefers-reduced-motion: no-preference) {
  /* Colour changes everywhere (hover rows, sidebar items, buttons): a touch slower, same curve */
  :root { --default-transition-duration: 180ms; --default-transition-timing-function: var(--rr-ease); }

  @keyframes rr-rise { from { opacity: 0; transform: translateY(4px); } }
  @keyframes rr-fade-in { from { opacity: 0; } }
  @keyframes rr-fade-out { to { opacity: 0; } }
  @keyframes rr-drawer-in { from { transform: translateX(calc(100% + 16px)); } }
  @keyframes rr-drawer-out { to { transform: translateX(calc(100% + 16px)); } }
  @keyframes rr-modal-in { from { opacity: 0; transform: scale(0.98); } }
  @keyframes rr-modal-out { to { opacity: 0; transform: scale(0.98); } }
  @keyframes rr-pop-in { from { opacity: 0; transform: translate(var(--rr-pop-x, 0), var(--rr-pop-y, 0)); } }
  @keyframes rr-pop-out { to { opacity: 0; transform: translate(var(--rr-pop-x, 0), var(--rr-pop-y, 0)); } }

  /* Page content: each page fades in and rises 4px when it mounts (new route, or loading placeholder replaced).
     "backwards" leaves no transform behind once it has played. */
  main > div > * { animation: rr-rise 220ms var(--rr-ease) backwards; }

  /* Backdrop */
  ${OVERLAY}[data-state="open"] { animation: rr-fade-in 220ms var(--rr-ease) both; }
  ${OVERLAY}[data-state="closed"] { animation: rr-fade-out 180ms var(--rr-ease) both; }
  /* Drawers slide the whole way in from the right edge and back out */
  ${DRAWER}[data-state="open"] { animation: rr-drawer-in 250ms var(--rr-ease) both; }
  ${DRAWER}[data-state="closed"] { animation: rr-drawer-out 200ms var(--rr-ease) both; }
  /* Full-screen modals and prompts: fade with a slight scale from 98% */
  ${FOCUS_MODAL}[data-state="open"], ${PROMPT}[data-state="open"] { animation: rr-modal-in 220ms var(--rr-ease) both; }
  ${FOCUS_MODAL}[data-state="closed"], ${PROMPT}[data-state="closed"] { animation: rr-modal-out 160ms var(--rr-ease) both; }

  /* Menus, popovers, selects, tooltips: fade and slide 4px away from their trigger */
  ${POPPER}[data-side="bottom"] { --rr-pop-y: -4px; }
  ${POPPER}[data-side="top"] { --rr-pop-y: 4px; }
  ${POPPER}[data-side="left"] { --rr-pop-x: 4px; }
  ${POPPER}[data-side="right"] { --rr-pop-x: -4px; }
  ${POPPER}:is([data-state="open"], [data-state="delayed-open"], [data-state="instant-open"]) { animation: rr-pop-in 160ms var(--rr-ease) both; }
  ${POPPER}[data-state="closed"] { animation: rr-pop-out 120ms var(--rr-ease) both; }

  /* Buttons: a 1px press, colour changes keep Medusa's own transition */
  button:is([class*="bg-ui-button-"], [class*="shadow-buttons-"]) {
    transition-property: color, background-color, border-color, box-shadow, opacity, translate;
  }
  button:is([class*="bg-ui-button-"], [class*="shadow-buttons-"]):active:not(:disabled) { translate: 0 1px; transition-duration: 120ms; }

  /* The blue marks draw in rather than appear */
  ${SIDE_LINK}::before { transition: transform 220ms var(--rr-ease); }
  [role="tab"]::after { transition: transform 220ms var(--rr-ease); }
  [role="tabpanel"][data-state="active"] { animation: rr-fade-in 200ms var(--rr-ease) backwards; }

  /* Table rows fade in when they arrive (first load, next page, new filter) */
  tbody > tr { animation: rr-fade-in 180ms var(--rr-ease) backwards; }
  /* Loading placeholders fade in under their pulse instead of popping */
  .animate-pulse { animation: rr-fade-in 200ms var(--rr-ease) backwards, var(--animate-pulse); }

  /* Toasts: Sonner already slides them; quicker and on the shared curve */
  html [data-sonner-toast] { transition-duration: 240ms; transition-timing-function: var(--rr-ease); }
  html [data-sonner-toast][data-removed="true"] { transition-duration: 200ms; }
}
`

/**
 * Medusa's drawers and full-screen modals are routes (/products/:id/edit):
 * closing one navigates back, React removes it at once, and the slide-out
 * never plays. When an open dialog or its backdrop leaves <body>, a frozen,
 * inert copy is put back for the length of the closing animation.
 */
export const motionScript = `;
(function(){
  var mq=window.matchMedia("(prefers-reduced-motion: no-preference)");
  var sel=${JSON.stringify([DRAWER, FOCUS_MODAL, PROMPT, OVERLAY].join(","))};
  function ghost(n){
    var g=n.cloneNode(true);
    var from=n.querySelectorAll("input,textarea,select"),to=g.querySelectorAll("input,textarea,select");
    for(var i=0;i<from.length&&i<to.length;i++){if(from[i].type==="checkbox"||from[i].type==="radio")to[i].checked=from[i].checked;else if(from[i].type!=="file")to[i].value=from[i].value}
    g.removeAttribute("id");g.querySelectorAll("[id]").forEach(function(e){e.removeAttribute("id")});
    g.setAttribute("data-rr-ghost","");g.setAttribute("data-state","closed");g.setAttribute("aria-hidden","true");
    g.inert=true;g.style.pointerEvents="none";
    document.body.appendChild(g);
    var done=function(){g.remove()};
    g.addEventListener("animationend",function(e){if(e.target===g)done()});
    setTimeout(done,400);
  }
  // React empties inner portals (a select's chosen value) just before it removes the dialog,
  // in the same batch: undo those changes on the detached dialog so the copy shows what was on screen.
  function restore(n,muts){
    for(var j=muts.length-1;j>=0;j--){
      var r=muts[j],t=r.target;
      if(t===document.body||!n.contains(t))continue;
      r.addedNodes.forEach(function(a){if(a.parentNode===t)t.removeChild(a)});
      r.removedNodes.forEach(function(x){t.insertBefore(x,r.nextSibling&&r.nextSibling.parentNode===t?r.nextSibling:null)});
    }
  }
  function watch(){
    new MutationObserver(function(muts){
      if(!mq.matches)return;
      muts.forEach(function(m){if(m.target===document.body)m.removedNodes.forEach(function(n){
        if(n.nodeType===1&&n.getAttribute("data-state")==="open"&&!n.hasAttribute("data-rr-ghost")&&n.matches(sel)){restore(n,muts);ghost(n)}
      })});
    }).observe(document.body,{childList:true,subtree:true});
  }
  document.body?watch():document.addEventListener("DOMContentLoaded",watch);
})();
`
