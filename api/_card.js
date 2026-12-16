import {summary,fm,fx,fpx,fnum,fmon,launchT} from './_model.js';
import {ICON} from './_icon.js';
const h=(type,style,...children)=>({type,props:{style:{display:'flex',...style},children:children.flat().filter(c=>c!==null&&c!==false&&c!==undefined)}});
const img=(src,style)=>({type:'img',props:{src,style,width:style.width,height:style.height}});

function niceStep(hi){const raw=hi/4,e=Math.pow(10,Math.floor(Math.log10(raw))),m=raw/e;return (m<=1?1:m<=2?2:m<=2.5?2.5:m<=5?5:10)*e}

function chart(R,hist,NOW,v,W,H){
  const X0=78,X1=W-26,Y0=34,Y1=H-44;
  const hs=hist.filter(p=>p.t<NOW.t-864e5);
  const t0=hs.length?hs[0].t:NOW.t-120*864e5,t1=R[R.length-1].t;
  let hi=Math.max(...R.map(r=>r.mc),...hs.map(p=>p.mc),1);const stp=niceStep(hi);hi=Math.ceil(hi*1.04/stp)*stp;
  const x=t=>X0+(X1-X0)*(t-t0)/(t1-t0),y=m=>Y1-(Y1-Y0)*m/hi;
  const P=a=>a.map((p,i)=>(i?'L':'M')+x(p.t).toFixed(1)+' '+y(p.mc).toFixed(1)).join(' ');
  const proj=[{t:NOW.t,mc:NOW.mc},...R.slice(1)];
  const histP=hs.length?P([...hs,{t:NOW.t,mc:NOW.mc}]):'';
  const lt=launchT(v),lx=x(lt),tx=x(NOW.t),last=proj[proj.length-1];
  let grid='',labels=[];
  for(let q=0;q<=hi+1;q+=stp){grid+=`<line x1="${X0}" x2="${X1}" y1="${y(q)}" y2="${y(q)}" stroke="#ececf0" stroke-width="2"/>`;labels.push(h('div',{position:'absolute',left:0,width:X0-14,top:y(q)-12,justifyContent:'flex-end',fontSize:18,color:'#8e8e93',fontWeight:500},q?fm(q):'$0'))}
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F29A1F" stop-opacity=".28"/><stop offset="1" stop-color="#F29A1F" stop-opacity="0"/></linearGradient></defs>
${grid}
<rect x="${tx}" y="${Y0}" width="${X1-tx}" height="${Y1-Y0}" fill="#F29A1F" fill-opacity=".04"/>
<line x1="${tx}" x2="${tx}" y1="${Y0}" y2="${Y1}" stroke="#c7c7cc" stroke-width="2"/>
${lt>NOW.t&&lt<t1?`<line x1="${lx}" x2="${lx}" y1="${Y0}" y2="${Y1}" stroke="#F29A1F" stroke-width="2" stroke-dasharray="6 6"/>`:''}
<path d="${P(proj)} L${x(last.t)} ${Y1} L${tx} ${Y1} Z" fill="url(#g)"/>
${histP?`<path d="${histP}" fill="none" stroke="#1d1d1f" stroke-width="3" stroke-linejoin="round"/>`:''}
<path d="${P(proj)}" fill="none" stroke="#F29A1F" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
<circle cx="${x(last.t)}" cy="${y(last.mc)}" r="9" fill="#F29A1F" stroke="#fff" stroke-width="4"/>
<circle cx="${tx}" cy="${y(NOW.mc)}" r="7" fill="#1d1d1f" stroke="#fff" stroke-width="3"/>
</svg>`;
  const src='data:image/svg+xml;base64,'+(typeof Buffer!=='undefined'?Buffer.from(svg).toString('base64'):btoa(svg));
  const tags=[tx-60>X0?h('div',{position:'absolute',left:tx-60,width:52,top:Y0-2,justifyContent:'flex-end',fontSize:17,color:'#8e8e93',fontWeight:500},'Today'):h('div',{position:'absolute',left:tx+8,top:Y1-30,fontSize:17,color:'#8e8e93',fontWeight:500},'Today')];
  if(lt>NOW.t&&lt<t1)tags.push(h('div',{position:'absolute',left:lx+8,top:Y0-4,background:'#F29A1F',color:'#fff',fontSize:17,fontWeight:600,padding:'3px 10px',borderRadius:8},'Launch'));
  const xl=[];const y0=new Date(t0).getUTCFullYear()+1,y1=new Date(t1).getUTCFullYear();
  for(let yy=y0;yy<=y1;yy++){const t=Date.UTC(yy,0,1);if(t>t0&&t<t1&&x(t)<X1-30&&x(t)>X0+20)xl.push(h('div',{position:'absolute',left:x(t)-30,width:60,top:Y1+12,justifyContent:'center',fontSize:18,color:'#8e8e93',fontWeight:500},String(yy)))}
  return h('div',{position:'relative',width:W,height:H},img(src,{position:'absolute',left:0,top:0,width:W,height:H}),...labels,...tags,...xl);
}

export function card({v,h:H,NOW,hist,host}){
  const s=summary(v,H,NOW);
  const stat=(k,val)=>h('div',{flexDirection:'column',width:150,marginBottom:18},h('div',{fontSize:18,color:'#8e8e93',fontWeight:500},k),h('div',{fontSize:27,color:'#1d1d1f',fontWeight:800,marginTop:2,letterSpacing:-0.5},val));
  const up=s.mult>=1;
  return h('div',{width:1200,height:630,background:'#f5f5f7',padding:'40px 44px 34px',flexDirection:'column',fontFamily:'Inter Tight',color:'#1d1d1f'},
    h('div',{alignItems:'center',justifyContent:'space-between'},
      h('div',{alignItems:'center'},img(ICON,{width:44,height:44,borderRadius:22}),h('div',{fontSize:30,fontWeight:800,marginLeft:14,letterSpacing:-0.5},'Cade Ledger')),
      h('div',{alignItems:'center',background:'#fff',borderRadius:999,padding:'10px 20px',fontSize:20,color:'#6e6e73',fontWeight:500},
        h('div',{width:10,height:10,borderRadius:5,background:NOW.live?'#34c759':'#c7c7cc',marginRight:10}),'PUMPCADE today',h('div',{color:'#1d1d1f',fontWeight:800,marginLeft:10},fm(NOW.mc)))),
    h('div',{flex:1,marginTop:22,justifyContent:'space-between'},
      h('div',{flexDirection:'column',width:476},
        h('div',{fontSize:24,color:'#6e6e73',fontWeight:600},`My PUMPCADE case, ${H} year${H>1?'s':''} after launch`),
        h('div',{fontSize:132,fontWeight:800,letterSpacing:-6,lineHeight:1,marginTop:8,marginLeft:-4},fm(s.last.mc)),
        h('div',{fontSize:26,fontWeight:600,marginTop:12,color:'#6e6e73'},h('div',{color:up?'#1a9e55':'#d64532',marginRight:8},(up?'+':'')+fx(s.mult)),`from today · ${fpx(s.price)} a token`),
        h('div',{flexWrap:'wrap',marginTop:30},
          stat('Launch',fmon(Date.UTC(Math.floor(v.launch/100),v.launch%100-1,1))),stat('Users',fnum(v.users)),stat('Growth',v.growth+'% a yr'),
          stat('Fee',+v.fee+'%'),stat('Multiple',+v.mult+'x'),stat('Supply burned',(s.burned*100).toFixed(1)+'%'))),
      h('div',{background:'#fff',borderRadius:28,width:620,height:430,padding:'8px 4px 0 0'},chart(s.R,hist,NOW,v,616,422))),
    h('div',{justifyContent:'space-between',alignItems:'center',fontSize:21,color:'#6e6e73',fontWeight:500,marginTop:14},
      h('div',{},'Build your own case at ',h('div',{color:'#1d1d1f',fontWeight:700,marginLeft:6},host)),
      h('div',{color:'#1d1d1f',fontWeight:700},'@PacioliOnchain')));
}
