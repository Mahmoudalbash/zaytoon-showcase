import { serverMenu } from "@/zaytoon/data/serverMenu";

// The restaurant's own advertising pixels, in a frame of their own: their code
// can read this empty page and nothing of the menu, the cart or the customer.
const RULES: Record<string, RegExp> = {
  meta: /^\d{8,20}$/,
  tiktok: /^[A-Z0-9]{10,30}$/,
  snapchat: /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/,
  google: /^G-[A-Z0-9]{5,15}$/,
};

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tracking = (await serverMenu(slug))?.seed?.state.parts.restaurant.tracking ?? {};
  const ids = Object.fromEntries(Object.entries(RULES).filter(([k, rule]) => rule.test(tracking[k] ?? "")).map(([k]) => [k, tracking[k]]));
  return new Response(PAGE.replace("__IDS__", JSON.stringify(ids)), {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=60", "X-Robots-Tag": "noindex", "Referrer-Policy": "origin" },
  });
}

const PAGE = `<!doctype html><meta charset="utf-8"><title></title><script>
var ids=__IDS__;
function load(src){var s=document.createElement("script");s.async=true;s.src=src;document.head.append(s)}
if(ids.meta){!function(f,n){n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};f._fbq=n;n.push=n;n.loaded=true;n.version="2.0";n.queue=[]}(window);load("https://connect.facebook.net/en_US/fbevents.js");fbq("init",ids.meta)}
if(ids.tiktok){!function(w){w.TiktokAnalyticsObject="ttq";var t=w.ttq=w.ttq||[];t.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];t.setAndDefer=function(o,m){o[m]=function(){o.push([m].concat([].slice.call(arguments)))}};t.methods.forEach(function(m){t.setAndDefer(t,m)});t._i={};t._i[ids.tiktok]=[];t._i[ids.tiktok]._u="https://analytics.tiktok.com/i18n/pixel/events.js";t._t={};t._t[ids.tiktok]=+new Date;t._o={};t._o[ids.tiktok]={}}(window);load("https://analytics.tiktok.com/i18n/pixel/events.js?sdkid="+ids.tiktok+"&lib=ttq")}
if(ids.snapchat){!function(w){var a=w.snaptr=function(){a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};a.queue=[]}(window);load("https://sc-static.net/scevent.min.js");snaptr("init",ids.snapchat)}
if(ids.google){window.dataLayer=[];window.gtag=function(){dataLayer.push(arguments)};load("https://www.googletagmanager.com/gtag/js?id="+ids.google);gtag("js",new Date);gtag("config",ids.google,{send_page_view:false})}
var EVENTS={view:["PageView","Pageview","PAGE_VIEW","page_view"],item:["ViewContent","ViewContent","VIEW_CONTENT","view_item"],cart:["AddToCart","AddToCart","ADD_CART","add_to_cart"],checkout:["InitiateCheckout","InitiateCheckout","START_CHECKOUT","begin_checkout"],order:["Purchase","Purchase","PURCHASE","purchase"]};
addEventListener("message",function(e){
  if(e.origin!==location.origin||!e.data||e.data.type!=="zaytoon-px"||!EVENTS[e.data.event])return;
  var d=e.data,n=EVENTS[d.event],list=d.items||[],money=d.value===undefined?{}:{value:d.value,currency:d.currency},id=list.map(function(i){return i.id});
  try{if(ids.meta)fbq("track",n[0],Object.assign({},money,id.length?{content_ids:id,content_type:"product"}:{}),d.ref?{eventID:d.ref}:undefined)}catch(x){}
  try{if(ids.tiktok){d.event==="view"?ttq.page():ttq.track(n[1],Object.assign({},money,id.length?{contents:list.map(function(i){return{content_id:i.id,quantity:i.qty||1}}),content_type:"product"}:{}),d.ref?{event_id:d.ref}:undefined)}}catch(x){}
  try{if(ids.snapchat)snaptr("track",n[2],Object.assign({},d.value===undefined?{}:{price:d.value,currency:d.currency},id.length?{item_ids:id}:{},d.ref?{transaction_id:d.ref}:{}))}catch(x){}
  try{if(ids.google)gtag("event",n[3],Object.assign({},money,id.length?{items:list.map(function(i){return{item_id:i.id,quantity:i.qty||1}})}:{},d.ref?{transaction_id:d.ref}:{}))}catch(x){}
});
</script>`;
