/**
 * Runs in <head> before any photo starts loading, so it hears every image load.
 *
 * Photos: each <img> fades in when it has loaded instead of appearing at once, with one
 * exception: photos of the first screen (loaded eagerly: the home picture, a collection banner,
 * the first row of a grid, the main product photo) that arrive while the page itself is still
 * loading show at once, so the largest picture is never held back by a fade. Later ones, such
 * as the next photo in the product gallery, fade as before.
 * Space is already held by the frames around them (aspect ratios, fill boxes), so nothing shifts.
 * The fade uses the Web Animations API and leaves no attribute behind, so server and client HTML
 * still match at hydration. An image hidden by its own CSS (opacity 0, such as a second view
 * shown on hover) is left alone, and so is anything inside [data-no-fade].
 *
 * Accordions: opening or closing a <details> from its summary eases its height,
 * in every browser, instead of jumping. Closing keeps [open] until the panel has
 * folded and marks it [data-closing] meanwhile, so its sign can turn back at once.
 *
 * Both stand down when the visitor prefers reduced motion. Timing and easing follow styles/motion.css.
 */
export const motionScript = `(function(){
var mq=window.matchMedia("(prefers-reduced-motion: no-preference)");
function ease(){return getComputedStyle(document.documentElement).getPropertyValue("--ease").trim()||"ease-out"}
document.addEventListener("load",function(e){
  var img=e.target;
  if(!mq.matches||!img||img.tagName!=="IMG"||!img.animate||(img.getAttribute("loading")!=="lazy"&&document.readyState!=="complete")||img.closest("[data-no-fade]"))return;
  if(getComputedStyle(img).opacity==="0")return;
  img.animate([{opacity:0},{opacity:1}],{duration:240,easing:ease()});
},true);
document.addEventListener("click",function(e){
  if(!mq.matches||e.defaultPrevented||e.button!==0)return;
  var s=e.target&&e.target.closest&&e.target.closest("summary");
  var d=s&&s.parentElement;
  if(!d||d.tagName!=="DETAILS"||d.firstElementChild!==s||!d.animate)return;
  e.preventDefault();
  var st=d.__rrMotion,from=d.getBoundingClientRect().height;
  var opening=st?st.closing:!d.open;
  if(st)st.anim.cancel();
  d.style.overflow="clip";
  if(opening){d.removeAttribute("data-closing");d.open=true}else{d.setAttribute("data-closing","")}
  var to=opening?d.getBoundingClientRect().height:s.getBoundingClientRect().height+d.offsetHeight-d.clientHeight;
  var anim=d.animate([{height:from+"px"},{height:to+"px"}],{duration:260,easing:ease(),fill:"forwards"});
  st=d.__rrMotion={anim:anim,closing:!opening};
  anim.onfinish=function(){
    if(d.__rrMotion!==st)return;
    if(st.closing){d.open=false;d.removeAttribute("data-closing")}
    anim.cancel();d.style.overflow="";d.__rrMotion=null;
  };
},false);
})()`
