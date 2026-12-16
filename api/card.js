import {ImageResponse} from '@vercel/og';
import {parse,getNow} from './_model.js';
import {card} from './_card.js';
export const config={runtime:'edge'};
export default async function handler(req){
  const u=new URL(req.url);
  const {v,h}=parse(u.searchParams);
  const [{NOW,hist},...fd]=await Promise.all([getNow(true),...[500,600,800].map(w=>fetch(`${u.origin}/InterTight-${w}.woff`).then(r=>r.arrayBuffer()))]);
  const fonts=[500,600,800].map((w,i)=>({name:'Inter Tight',weight:w,style:'normal',data:fd[i]}));
  return new ImageResponse(card({v,h,NOW,hist,host:u.host}),{width:1200,height:630,fonts,headers:{'cache-control':'public, max-age=3600, s-maxage=3600'}});
}
