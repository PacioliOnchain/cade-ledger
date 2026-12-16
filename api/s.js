import {parse,toQuery,getNow,summary,fm,fx,fnum,fmon} from './_model.js';
export const config={runtime:'edge'};
const BOT=/bot|crawl|spider|facebookexternalhit|slack|discord|telegram|whatsapp|linkedin|embed|preview|skype|signal|vercel/i;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export default async function handler(req){
  const u=new URL(req.url);
  const {v,h}=parse(u.searchParams);const q=toQuery(v,h);
  const dest=`${u.origin}/#${q}`;
  if(!BOT.test(req.headers.get('user-agent')||''))return new Response(null,{status:302,headers:{location:dest,'cache-control':'no-store'}});
  const {NOW}=await getNow(false);const s=summary(v,h,NOW);
  const title=`PUMPCADE at ${fm(s.last.mc)}, ${h} year${h>1?'s':''} after Cade launches`;
  const desc=`${fx(s.mult)} from ${fm(NOW.mc)} today. Launch ${fmon(Date.UTC(Math.floor(v.launch/100),v.launch%100-1,1))}, ${fnum(v.users)} users, ${+v.mult}x multiple. Build your own case on the Cade Ledger.`;
  const img=`${u.origin}/api/card?${q}`;
  const html=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="The Cade Ledger">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(u.origin+'/s?'+q)}"><meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@PacioliOnchain">
<meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(img)}">
</head><body><p><a href="${esc(dest)}">Open this scenario on the Cade Ledger</a></p><script>location.replace(${JSON.stringify(dest)})</script></body></html>`;
  return new Response(html,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=600, s-maxage=600'}});
}
