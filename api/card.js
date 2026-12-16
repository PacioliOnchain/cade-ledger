import satori from 'satori';
import {Resvg} from '@resvg/resvg-js';
import {parse,getNow} from './_model.js';
import {card} from './_card.js';
import {F500,F600,F800} from './_fonts.js';
const fonts=[[500,F500],[600,F600],[800,F800]].map(([w,b])=>({name:'Inter Tight',weight:w,style:'normal',data:Buffer.from(b,'base64')}));
export async function GET(request){
  const u=new URL(request.url);
  const {v,h}=parse(u.searchParams);
  const {NOW,hist}=await getNow(true);
  const svg=await satori(card({v,h,NOW,hist,host:u.host}),{width:1200,height:630,fonts});
  const png=new Resvg(svg,{fitTo:{mode:'width',value:1200}}).render().asPng();
  return new Response(png,{headers:{'content-type':'image/png','cache-control':'public, max-age=3600, s-maxage=3600'}});
}
