// Same model as the site (multiple engine). Keep in step with app.js.
export const TOK='Eg2ymQ2aQqjMcibnmTt8erC6Tvk9PVpJZCxvVPJz2agu';
export const BASE={launch:202702,ramp:12,mult:10,fade:12,users:500000,growth:50,vol:4000,fee:1,fburn:25,pass:10,pprice:20,pburn:100};
export const LIMITS={launch:[202601,203512],ramp:[1,60],mult:[0.5,200],fade:[1,60],users:[100,1e9],growth:[-90,1000],vol:[1,1e7],fee:[0,20],fburn:[0,100],pass:[0,100],pprice:[0,10000],pburn:[0,100]};
export const FALLBACK={price:0.01269,mc:12.68e6,supply:999.1e6};

export function parse(q){
  const v={...BASE};let n=0;
  for(const k of Object.keys(BASE)){const x=q.get(k);if(x!==null&&x!==''&&isFinite(+x)){const [lo,hi]=LIMITS[k];v[k]=Math.min(hi,Math.max(lo,+x));n++}}
  if(v.launch%100<1||v.launch%100>12)v.launch=BASE.launch;
  let h=+q.get('h');if(![1,2,3,5].includes(h))h=2;
  return {v,h};
}
export const toQuery=(v,h)=>Object.keys(BASE).map(k=>k+'='+(+v[k])).join('&')+'&h='+h;

async function tfetch(url,ms=3500){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(url,{signal:c.signal,headers:{accept:'application/json'}});if(!r.ok)throw new Error(r.status);return await r.json()}finally{clearTimeout(t)}}

export async function getNow(withHist){
  const NOW={...FALLBACK,t:Date.now(),live:false};let hist=[];
  try{
    const r=await tfetch('https://api.dexscreener.com/latest/dex/tokens/'+TOK);
    const ps=(r.pairs||[]).filter(p=>p.chainId==='solana'&&p.baseToken?.address===TOK&&(p.liquidity?.usd||0)>10000).sort((a,b)=>b.liquidity.usd-a.liquidity.usd);
    if(ps.length){NOW.price=+ps[0].priceUsd;NOW.mc=ps[0].marketCap||ps[0].fdv;NOW.supply=NOW.mc/NOW.price;NOW.live=true;
      if(withHist){try{const g=await tfetch('https://api.geckoterminal.com/api/v2/networks/solana/pools/'+ps[0].pairAddress+'/ohlcv/day?aggregate=1&limit=200&currency=usd');
        hist=g.data.attributes.ohlcv_list.map(c=>({t:c[0]*1e3,mc:c[4]*NOW.supply})).sort((a,b)=>a.t-b.t)}catch(e){}}}
  }catch(e){}
  return {NOW,hist};
}

export const launchT=v=>Date.UTC(Math.floor(v.launch/100),(v.launch%100)-1,1);
export function sim(v,years,NOW){
  const L=launchT(v),out=[],start=new Date(NOW.t);
  let sup=NOW.supply,t=Date.UTC(start.getUTCFullYear(),start.getUTCMonth(),1),end=Date.UTC(new Date(L).getUTCFullYear()+years,new Date(L).getUTCMonth()-1,1);
  out.push({t:NOW.t,mc:NOW.mc,sup,m:-1});
  let i=0;
  while(t<end&&i<200){
    i++;const dt=new Date(t);t=Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()+1,1);
    const m=t>=L?Math.round((t-L)/(30.44*864e5))+1:0;
    let u=0;if(m>0)u=m<=v.ramp?v.users*m/v.ramp:v.users*Math.pow(1+v.growth/100,(m-v.ramp)/12);
    const spend=u*v.vol*v.fee/100*v.fburn/100+u*v.pass/100*v.pprice*v.pburn/100;
    const prem=NOW.mc*Math.max(0,Math.min(1,1-m/v.fade));
    const mc=spend*12*v.mult+prem,price=mc/sup;
    if(price>0)sup=Math.max(sup-spend/price,sup*0.2);
    out.push({t,mc,sup,m});
  }
  return out;
}

export const fm=v=>!isFinite(v)?'–':v>=1e9?'$'+(v/1e9).toFixed(v>=1e10?1:2)+'B':v>=1e6?'$'+(v/1e6).toFixed(v>=1e8?0:v>=1e7?1:2)+'M':v>=1e3?'$'+(v/1e3).toFixed(v>=1e5?0:1)+'K':'$'+Math.max(0,v).toFixed(0);
export const fx=v=>v>=10?Math.round(v).toLocaleString('en-US')+'x':v.toFixed(1)+'x';
export const fpx=v=>v>=100?'$'+Math.round(v).toLocaleString('en-US'):v>=1?'$'+v.toFixed(2):'$'+v.toFixed(4);
export const fnum=v=>v>=1e9?+(v/1e9).toPrecision(3)+'B':v>=1e6?+(v/1e6).toPrecision(3)+'M':v>=1e3?+(v/1e3).toPrecision(3)+'K':String(+(+v).toPrecision(3));
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const fmon=t=>{const d=new Date(t);return MON[d.getUTCMonth()]+' '+d.getUTCFullYear()};

export function summary(v,h,NOW){
  const R=sim(v,h,NOW),last=R[R.length-1];
  const burned=1-last.sup/NOW.supply;
  return {R,last,mult:last.mc/NOW.mc,price:last.mc/last.sup,burned};
}
