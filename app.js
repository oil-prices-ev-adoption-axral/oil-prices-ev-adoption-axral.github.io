{
const D=window.D, Y=D.years, ST=D.states, CODES=Object.keys(ST), $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)'), f1=v=>v.toFixed(1), f2=v=>v.toFixed(2), sg=(v,n)=>v.toFixed(n).replace('-','−');
const REG=['West','Northeast','South','Midwest'], RC={West:'var(--gas)',Northeast:'var(--blue)',South:'var(--amber)',Midwest:'var(--ev)'}, GC=['var(--slate)','var(--blue)','var(--gas)'];
let pick='CA'; try{const p=localStorage.getItem('state'); if(ST[p]) pick=p}catch(e){}
let homeYear=6, metric='ev';

/* ---------- small chart helpers ---------- */
const nice=(a,b,n)=>{const s=(b-a)/n,p=10**Math.floor(Math.log10(s)),k=[1,2,2.5,5,10].find(k=>k*p>=s)*p,o=[];for(let v=Math.ceil(a/k-1e-9)*k;v<=b+k*1e-6;v+=k)o.push(+v.toFixed(8));return o};
const ramp=t=>{t=Math.max(0,Math.min(1,t));return t<.5?`color-mix(in oklab,var(--r1) ${(t*200).toFixed(0)}%,var(--r0))`:`color-mix(in oklab,var(--r2) ${((t-.5)*200).toFixed(0)}%,var(--r1))`};
function plane(el,o){
  const w=Math.max(260,el.clientWidth),h=o.h||Math.round(Math.min(430,Math.max(280,w*.56))),m={l:o.ml??46,r:o.mr??16,t:o.yl?30:12,b:o.xl?46:28};
  const X=v=>m.l+(v-o.x[0])/(o.x[1]-o.x[0])*(w-m.l-m.r), Yy=v=>h-m.b-(v-o.y[0])/(o.y[1]-o.y[0])*(h-m.t-m.b);
  const xt=o.xt||nice(o.x[0],o.x[1],w<460?4:7), yt=o.yt||nice(o.y[0],o.y[1],5), fx=o.fx||(v=>sg(v,0)), fy=o.fy||(v=>String(v).replace('-','−'));
  let s=yt.map(v=>`<path d="M${m.l} ${Yy(v)}H${w-m.r}" stroke="var(--grid)"/><text x="${m.l-8}" y="${Yy(v)+4}" text-anchor="end">${fy(v)}</text>`).join('')+xt.map(v=>`<text x="${X(v)}" y="${h-m.b+19}" text-anchor="middle">${fx(v)}</text>`).join('');
  s+=`<path d="M${m.l} ${h-m.b}H${w-m.r}" stroke="var(--soft)"/>`;
  if(o.xl) s+=`<text x="${(m.l+w-m.r)/2}" y="${h-5}" text-anchor="middle">${o.xl}</text>`;
  if(o.yl) s+=`<text x="${m.l-38>0?4:0}" y="13">${o.yl}</text>`;
  return {w,h,m,X,Y:Yy,bg:s,out:(b,a='')=>`<svg viewBox="0 0 ${w} ${h}" height="${h}" ${a}>${s}${b}</svg>`};
}
const tip=(a)=>` data-tip="${a.join('\n').replace(/"/g,'&quot;')}"`;
const dot=(x,y,r,c,a='',e='')=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}" ${e}${a}/>`;
const ring=(x,y,r=7)=>`<circle cx="${x}" cy="${y}" r="${r+2}" fill="none" stroke="var(--stripe)" stroke-width="4" pointer-events="none"/><circle cx="${x}" cy="${y}" r="${r+4.5}" fill="none" stroke="var(--ink)" stroke-width="1.5" pointer-events="none"/>`;
function lines(el,o){
  const p=plane(el,{...o,x:[o.xs[0]-.15,o.xs.at(-1)+.15],xt:o.xs.filter((v,i)=>el.clientWidth>420||i%2==0),fx:v=>v,mr:o.mr??(o.series.length>1?82:18)}); let s='';
  const ends=o.series.length>1?o.series.map(z=>({n:z.n,y:p.Y(z.v.at(-1))})).sort((a,b)=>a.y-b.y):[];
  for(let i=1;i<ends.length;i++) if(ends[i].y-ends[i-1].y<17) ends[i].y=ends[i-1].y+17;
  for(const z of o.series){ s+=`<path fill="none" stroke="${z.c}" stroke-width="2.5" stroke-linejoin="round" d="M${z.v.slice(0,z.solid||99).map((v,i)=>p.X(o.xs[i])+' '+p.Y(v)).join('L')}"/>`;
    if(z.solid) s+=`<path fill="none" stroke="${z.c}" stroke-width="2.5" stroke-dasharray="5 5" d="M${z.v.slice(z.solid-1).map((v,i)=>p.X(o.xs[i+z.solid-1])+' '+p.Y(v)).join('L')}"/>`;
    s+=z.v.map((v,i)=>dot(p.X(o.xs[i]),p.Y(v),4.5,z.solid&&i>=z.solid?'var(--panel)':z.c,'',`stroke="${z.solid&&i>=z.solid?z.c:'var(--panel)'}" stroke-width="2"`)).join('');}
  s+=ends.map(e=>`<text class="lab" x="${p.w-(o.mr??82)+10}" y="${e.y+4}">${e.n}</text>`).join('')+(o.extra?o.extra(p):'');
  const bw=p.X(o.xs[1])-p.X(o.xs[0]);
  s+=o.xs.map((x,i)=>`<g class="col"><rect class="hit" x="${p.X(x)-bw/2}" y="${p.m.t}" width="${bw}" height="${p.h-p.m.t-p.m.b}"${tip([o.tt?o.tt(x):String(x),...o.series.map(z=>(o.series.length>1?z.n+': ':'')+o.ft(z.v[i],i))])}/></g>`).join('');
  el.innerHTML=p.out(s,`role="img" aria-label="${o.al||''}"`);
}
function scatter(el,o){
  const p=plane(el,o); let s='';
  if(o.band){const b=o.band,k=b.x.map((x,i)=>[p.X(x),p.Y(b.lo[i]),p.Y(b.hi[i]),p.Y(b.f[i])]);
    s+=`<clipPath id="c-${el.dataset.fig}"><rect x="${p.m.l}" y="${p.m.t}" width="${p.w-p.m.l-p.m.r}" height="${p.h-p.m.t-p.m.b}"/></clipPath><g clip-path="url(#c-${el.dataset.fig})"><path fill="var(--ev)" opacity=".16" d="M${k.map(q=>q[0]+' '+q[1]).join('L')}L${k.slice().reverse().map(q=>q[0]+' '+q[2]).join('L')}Z"/><path fill="none" stroke="var(--ev)" stroke-width="2.5" d="M${k.map(q=>q[0]+' '+q[3]).join('L')}"/></g>`}
  s+=(o.under?o.under(p):''); let top='';
  for(const q of o.pts){const x=p.X(q.x),y=p.Y(q.y); s+=dot(x,y,o.r||5,q.c||'var(--blue)',tip(q.t)+(q.s?` data-st="${q.s}"`:''),`stroke="var(--panel)" stroke-width="${o.sw??1.2}" opacity="${q.o??.85}" `);
    if(q.s===pick&&(q.o??1)>.3&&!o.noring) top+=ring(x,y,o.r||5)+(o.lab===false?'':`<text class="lab" x="${x+(x>p.w-120?-13:13)}" y="${y-9}" ${x>p.w-120?'text-anchor="end"':''}>${q.n}</text>`);
    else if(o.names?.includes(q.s)) top+=`<text x="${x+(x>p.w-110?-9:9)}" y="${y+4}" ${x>p.w-110?'text-anchor="end"':''}>${q.n}</text>`}
  el.innerHTML=p.out(s+top+(o.over?o.over(p):''),`role="img" aria-label="${o.al||''}"`);
}
function usmap(o){ // o.fill(code) o.tip(code)
  const one=c=>c==='DC'?`<circle cx="${D.map.DC.c[0]}" cy="${D.map.DC.c[1]}" r="${o.dc||6}" fill="${o.fill(c)}" data-st="DC"${tip(o.tip(c))} ${o.cls?.(c)?`class="${o.cls(c)}"`:''}/>`:`<path d="${D.map[c].d}" fill="${o.fill(c)}" data-st="${c}"${tip(o.tip(c))} ${o.cls?.(c)?`class="${o.cls(c)}"`:''}/>`;
  const hl=o.pick===false?'':(pick==='DC'?['hl0','hl'].map(k=>`<circle class="${k}" cx="${D.map.DC.c[0]}" cy="${D.map.DC.c[1]}" r="9"/>`).join(''):['hl0','hl'].map(k=>`<path class="${k}" d="${D.map[pick].d}"/>`).join(''));
  const nb=CODES.filter(c=>o.cls?.(c)&&c!=='DC'), rest=CODES.filter(c=>c!=='DC'&&!nb.includes(c));
  return `<svg class="map" viewBox="${o.vb||'-62 4 1024 606'}" role="img" aria-label="${o.al||'Map of US states'}">${rest.map(one).join('')}${nb.map(one).join('')}${one('DC')}${hl}</svg>`;
}
const rampKey=(a,b,u,mid)=>`<div class="ramp"><span>${a}</span><i></i><span>${b}</span><span>${u}</span></div>`;
const seg=(id,items,cur)=>`<div class="seg" role="group" data-seg="${id}">${items.map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="${v==cur}">${t}</button>`).join('')}</div>`;
const S={f2y:6,f2m:'ends',f5:'all',k2:-1,m3:0,c1:10,fac:'inc',mod:'inc',s5:null,play:0};   // view state of each figure

/* ---------- the figures ---------- */
const evTip=(c,y=6)=>[ST[c].n,`EV share ${Y[y]}: ${f2(ST[c].ev[y])}%`];
const EXT=['CA','DC','WA','HI','NV','ND','VT','MA'];
const nbMean=c=>D.nb[c]?.reduce((s,k)=>s+ST[k].ev[6],0)/D.nb[c]?.length;
const FAC={gas:{x:[2.6,4.8],xl:'Gasoline price, 2024 (dollars per gallon)',v:c=>ST[c].gas[6],f:v=>'$'+f2(v),fx:v=>'$'+f2(v),names:['CA','DC','WA','HI','AK']},
 el:{x:[10,44],xl:'Residential electricity price, 2024 (cents per kWh)',v:c=>ST[c].el[6],f:v=>f1(v)+' cents per kWh',fx:v=>v,names:['CA','DC','WA','HI','AK']},
 inc:{x:[52000,110000],xl:'Median household income, 2019–2023',v:c=>ST[c].inc,f:v=>'$'+v.toLocaleString('en-US'),fx:v=>'$'+v/1000+'k',names:['CA','DC','WA','NV','ND']},
 ports:{x:[0,2.3],xl:'Public charging ports per 1,000 people, November 2026',v:c=>ST[c].ports,f:v=>f2(v)+' per 1,000 people',fx:v=>v,names:['CA','DC','WA','HI','VT']},
 loc:{x:[0,2.7],xl:'Average EV share of neighbouring states, 2024 (%)',v:nbMean,f:v=>f2(v)+'% in neighbouring states',fx:v=>v,names:['CA','DC','WA','CO'],only:c=>D.nb[c]}};
const CAR='M4 28C2 20 6 17 14 16L24 5C26 3 29 2 32 2H54C58 2 61 3 64 6L73 15C82 16 86 19 86 25V29C86 31 85 32 83 32H8C5 32 4 31 4 28Z';
const FIG={
mod(el){const k=S.mod,M=D.mod,mx=18,b=M.none.rows[0],L=[{...b,n:'All states',me:1},...(k==='none'?[]:M[k].rows)],pc=v=>(v/mx*100).toFixed(2)+'%';
  el.innerHTML=`<div class="lanes" style="--ref:${pc(b.v)}">${L.map(r=>`<div class="ln${r.me?' me':''}"${tip([r.n,f1(r.v)+'% higher EV share','95% interval '+f1(r.lo)+'% to '+f1(r.hi)+'%'])}><span><b>${r.n}</b><small>${r.me?'No condition':r.k+' of 51'}</small></span><div class="tk"><i style="left:${pc(r.lo)};width:${pc(r.hi-r.lo)}"></i><u style="left:${pc(r.v)}"><svg viewBox="0 0 88 38" aria-hidden="true"><path fill="currentColor" d="${CAR}"/><path fill="#101619" d="M22 16L30 7H42V16Z M46 7H55L64 16H46Z"/><circle cx="22" cy="31" r="7" fill="#0b1011" stroke="#cfd9d6" stroke-width="2.5"/><circle cx="68" cy="31" r="7" fill="#0b1011" stroke="#cfd9d6" stroke-width="2.5"/></svg><strong>${f1(r.v)}%</strong></u></div></div>`).join('')}<div class="ln ax"><span></span><div class="tk">${[0,5,10,15].map(v=>`<s style="left:${pc(v)}">${v}%</s>`).join('')}</div></div></div>`},
fac(el){const k=S.fac,F=FAC[k];scatter(el,{h:Math.min(430,Math.max(320,el.clientWidth*.62)),r:6,x:F.x,y:[-.1,4.4],yt:[0,1,2,3,4],xl:el.clientWidth<430?F.xl.replace(/ \(.*|, .*/,''):F.xl,yl:'EV share, 2024 (%)',fx:F.fx,names:el.clientWidth<430?F.names.filter(c=>c!=='HI'&&c!=='NV'):F.names,al:F.xl+' and EV share',pts:CODES.filter(F.only||(()=>true)).map(c=>({x:F.v(c),y:ST[c].ev[6],s:c,n:ST[c].n,c:'var(--ev)',t:[ST[c].n,F.f(F.v(c)),`EV share 2024: ${f2(ST[c].ev[6])}%`]}))})},
t1(el){const n=['EV share (%)','Gasoline price ($ per gallon)','Gasoline price change (%)','Electricity price (cents per kWh)'],h=['Observations','Mean','Std. dev.','Minimum','25%','Median','75%','Maximum'];
  el.innerHTML=`<table class="num"><thead><tr><th>Variable</th>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${D.desc.map((r,i)=>`<tr><td>${n[i]}</td>${r.map((v,j)=>`<td>${j?sg(v,2):v}</td>`).join('')}</tr>`).join('')}</tbody></table>`},
f1(el){lines(el,{xs:[...Y,2025],y:[0,6],yl:'Million vehicles',al:'Registered EVs rose from 0.57 million in 2018 to 4.5 million in 2024',series:[{n:'EVs',c:'var(--ev)',v:[...D.evstock.map(v=>v/1e6),5.7],solid:7}],ft:(v,i)=>i===7?'about 5.7 million (reference value)':f2(v)+' million registered EVs',extra:p=>`<text class="lab" x="${p.X(2024)-10}" y="${p.Y(4.5)-10}" text-anchor="end">4.50 in 2024</text>`})},
f2(el){const y=S.f2y,all=CODES.slice().sort((a,b)=>ST[b].ev[y]-ST[a].ev[y]),mx=ST[all[0]].ev[y],row=c=>`<div class="hb${c===pick?' me':''}" data-st="${c}"${tip(evTip(c,y))}><span>${ST[c].n}</span><i style="width:${ST[c].ev[y]/mx*100}%"></i><b>${f2(ST[c].ev[y])}%</b></div>`;
  el.innerHTML=`<div class="ctl">${seg('f2m',[['ends','Top and bottom 10'],['all','All 51']],S.f2m)}${seg('f2y',Y.map((v,i)=>[i,v]),y)}</div>`+(S.f2m==='ends'?all.slice(0,10).map(row).join('')+'<div class="gapr"></div>'+all.slice(-10).map(row).join(''):`<div class="pair" style="gap:0 26px"><div>${all.slice(0,26).map(row).join('')}</div><div>${all.slice(26).map(row).join('')}</div></div>`)},
f3(el){lines(el,{xs:Y,y:[1.5,5],yl:'Dollars per gallon',al:'Gasoline price by region',series:REG.map(r=>({n:r,c:RC[r],v:D.regGas[r]})),fy:v=>f1(v),ft:v=>'$'+f2(v)})},
f4(el){lines(el,{xs:Y,y:[0,2],yl:'EV share (%)',al:'EV share by region',series:REG.map(r=>({n:r,c:RC[r],v:D.regEv[r]})),fy:v=>f1(v),ft:v=>f2(v)+'%'})},
s1(el){el.innerHTML=usmap({al:'EV share by state, 2024',fill:c=>ramp(ST[c].ev[6]/4.1),tip:c=>evTip(c)})+rampKey('0%','4.1%','EV share, 2024')},
s2(el){el.innerHTML=`<div class="tri">${[0,3,6].map(y=>`<div><h4>${Y[y]}</h4>${usmap({al:'EV share '+Y[y],vb:'52 4 912 606',dc:8,fill:c=>'AK HI'.includes(c)?'transparent':ramp(ST[c].ev[y]/4.1),tip:c=>[ST[c].n,...[0,3,6].map(k=>`${Y[k]}: ${f2(ST[c].ev[k])}%`)],cls:c=>'AK HI'.includes(c)?'gone':''})}</div>`).join('')}</div>${rampKey('0%','4.1%','EV share, same scale in all years')}`;$$('.gone',el).forEach(n=>n.remove());if('AK HI'.includes(pick))$$('.hl,.hl0',el).forEach(n=>n.remove())},
s3(el){el.innerHTML=usmap({al:'Change in EV share 2018 to 2024',fill:c=>ramp((ST[c].ev[6]-ST[c].ev[0])/3.3),tip:c=>[ST[c].n,`+${f2(ST[c].ev[6]-ST[c].ev[0])} percentage points`,`${f2(ST[c].ev[0])}% in 2018, ${f2(ST[c].ev[6])}% in 2024`]})+rampKey('0','3.3','percentage points, 2018 to 2024')},
f5(el){const sel=S.f5,pts=[]; Y.forEach((y,i)=>CODES.forEach(c=>pts.push({x:ST[c].chg[i],y:ST[c].ev[i],s:c,n:ST[c].n,c:sel==='all'?ramp(.22+i/6*.7):'var(--ev)',o:sel==='all'?.9:(sel==i?.95:.07),t:[`${ST[c].n}, ${y}`,`Gasoline price change: ${sg(ST[c].chg[i],1)}%`,`EV share: ${f2(ST[c].ev[i])}%`]})));
  if(sel!=='all') pts.sort((a,b)=>a.o-b.o);
  el.innerHTML=`<div class="ctl">${seg('f5',[['all','All years'],...Y.map((v,i)=>[i,v])],sel)}</div><div data-fig="f5"></div>`; const h=el.lastChild; Object.defineProperty(h,'clientWidth',{value:el.clientWidth});
  scatter(h,{x:[-22,46],y:[0,4.3],xl:'Gasoline price change on the previous year (%)',yl:'EV share (%)',pts,noring:sel==='all',al:'Gasoline price change and EV share'});
  if(sel==='all') h.insertAdjacentHTML('beforeend',`<div class="ramp"><span>2018</span><i></i><span>2024</span><span>year</span></div>`)},
f6(el){scatter(el,{x:[52000,110000],y:[-.4,4.4],xl:'Median household income',yl:'EV share, 2024 (%)',fx:v=>'$'+v/1000+'k',band:D.bInc,names:['CA','DC','WA','NV','ND'],al:'Income and EV share',pts:CODES.map(c=>({x:ST[c].inc,y:ST[c].ev[6],s:c,n:ST[c].n,t:[ST[c].n,`Median household income: $${ST[c].inc.toLocaleString('en-US')}`,`EV share 2024: ${f2(ST[c].ev[6])}%`]}))})},
f7(el){scatter(el,{x:[0,2.3],y:[-.4,4.8],xl:'Public charging ports per 1,000 people',yl:'EV share, 2024 (%)',fx:v=>v,band:D.bPorts,names:['CA','DC','WA','HI','VT'],al:'Charging ports and EV share',pts:CODES.map(c=>({x:ST[c].ports,y:ST[c].ev[6],s:c,n:ST[c].n,t:[ST[c].n,`Charging ports per 1,000 people: ${f2(ST[c].ports)}`,`EV share 2024: ${f2(ST[c].ev[6])}%`]}))})},
f8(el){const n=['EV share','Gas price','Gas price change','Electricity price','Income','Ports per 1,000']; const col=v=>`color-mix(in oklab,${v<0?'var(--blue)':'var(--gas)'} ${Math.round(Math.abs(v)*88)}%,var(--d0))`;
  el.innerHTML=`<div class="heat"><div></div>${n.map(x=>`<div class="h top6">${x}</div>`).join('')}${D.corr.map((r,i)=>`<div class="h l">${n[i]}</div>`+r.map((v,j)=>`<div style="background:${col(v)};color:${Math.abs(v)>.62?'#fff':'var(--ink)'}"${tip([i===j?n[i]:`${n[i]} and ${n[j].toLowerCase()}`,`correlation ${sg(v,2)}`])}>${sg(v,2)}</div>`).join('')).join('')}</div>`},
s4(el){const nb=c=>D.nb[c]?.reduce((s,k)=>s+ST[k].ev[6],0)/D.nb[c]?.length, L=Object.keys(D.nb),[mx,my]=D.sMeans, p=D.nb[pick]?pick:'CA';
  el.innerHTML=`<div class="pair" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));align-items:center"><div data-fig="s4"></div><div>${usmap({vb:'52 4 912 606',al:'Neighbours of the chosen state',fill:c=>'AK HI'.includes(c)?'transparent':(c===p||D.nb[p].includes(c)?ramp(ST[c].ev[6]/4.1):'var(--grid)'),tip:c=>evTip(c),cls:c=>D.nb[p].includes(c)?'nbr':('AK HI'.includes(c)?'gone':'')})}<p class="say" style="font-size:15px;min-height:0"></p></div></div>`;
  $$('.gone',el).forEach(n=>n.remove()); if(p!==pick) $$('.hl,.hl0',el).forEach(n=>n.remove());
  $('.say',el).textContent=`${ST[p].n}: EV share ${f2(ST[p].ev[6])}%. Average of its ${D.nb[p].length} neighbour${D.nb[p].length>1?'s':''}: ${f2(nb(p))}%.`;
  scatter($('[data-fig=s4]',el),{h:360,x:[0,4.4],y:[0,2.7],xl:'State EV share (%)',yl:'Mean EV share of its neighbours (%)',al:'State and neighbour EV shares, r = 0.614',names:['CO','DC'],pts:L.map(c=>({x:ST[c].ev[6],y:nb(c),s:c,n:ST[c].n,t:[ST[c].n,`Own EV share: ${f2(ST[c].ev[6])}%`,`Neighbours: ${f2(nb(c))}%`]})),
   under:q=>`<path stroke="var(--soft)" stroke-dasharray="5 5" d="M${q.X(mx)} ${q.m.t}V${q.h-q.m.b}M${q.m.l} ${q.Y(my)}H${q.w-q.m.r}"/>`,over:q=>[[4.35,2.62,'High–High 15','end'],[4.35,.08,'High–Low 5','end'],[.06,2.62,'Low–High 6','start'],[.06,.08,'Low–Low 23','start']].map(t=>`<text class="lab" x="${q.X(t[0])}" y="${q.Y(t[1])}" text-anchor="${t[3]}">${t[2]}</text>`).join('')})},
s5(el){const a=D.perm,lo=Math.min(...a),hi=Math.max(...a),B=25,n=S.s5n??999,cnt=Array(B).fill(0); for(let i=0;i<n;i++)cnt[Math.min(B-1,Math.floor((a[i]-lo)/(hi-lo)*B))]++;
  const sh=S.shuf; el.innerHTML=`<div class="pair" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));align-items:center"><div class="hh"></div><div><div class="mm">${usmap({vb:'52 4 912 606',pick:false,al:'Map used in the test',fill:c=>D.nb[c]?ramp((sh?sh.v[c]:ST[c].ev[6])/4.1):'transparent',tip:c=>[ST[c].n,`${sh?'Shuffled':'Real'} value: ${f2(sh?sh.v[c]??0:ST[c].ev[6])}%`],cls:c=>D.nb[c]?'':'gone'})}</div><p class="say" style="font-size:15px;min-height:3em"></p></div></div><div class="ctl"><button type="button" class="btn" data-do="shuffle">Shuffle the map once</button><button type="button" class="btn alt" data-do="replay">Replay all 999</button><button type="button" class="btn alt" data-do="real">Show the real map</button></div>`;
  $$('.gone',el).forEach(x=>x.remove()); $('.say',el).textContent=sh?`Shuffled map: r = ${sg(sh.r,3)}. The real map gives 0.614.`:`Real map of 2024 EV shares: r = 0.614. ${n<999?n+' of 999 shuffles drawn.':'None of the 999 shuffles reaches it.'}`;
  const h=$('.hh',el),p=plane(h,{h:340,x:[-.6,.7],y:[0,105],xl:'Spatial correlation coefficient',yl:'Number of shuffles',xt:[-.6,-.4,-.2,0,.2,.4,.6],fx:v=>sg(v,1)}),w=(p.X(hi)-p.X(lo))/B;
  let s=cnt.map((c,i)=>{const x=p.X(lo)+i*w;return `<rect x="${x+1}" y="${p.Y(c)}" width="${w-2}" height="${p.Y(0)-p.Y(c)}" rx="2" fill="var(--slate)"${tip([`${c} shuffles`,`r from ${sg(lo+i*(hi-lo)/B,2)} to ${sg(lo+(i+1)*(hi-lo)/B,2)}`])}/>`}).join('');
  s+=`<path stroke="var(--gas)" stroke-width="3" d="M${p.X(.614)} ${p.m.t}V${p.Y(0)}"/><text class="lab" x="${p.X(.614)-8}" y="${p.m.t+12}" text-anchor="end">Observed r = 0.614</text>`; if(sh) s+=`<path d="M${p.X(sh.r)} ${p.Y(0)-3}l-9 -16h18Z" fill="var(--stripe)" stroke="var(--ink)" stroke-width="1.5"/>`;
  h.innerHTML=p.out(s,'role="img" aria-label="Histogram of permuted correlations"')},
s6(el){lines(el,{xs:Y,y:[0,1],yl:'Spatial correlation coefficient',series:[{n:'r',c:'var(--blue)',v:D.rYear}],fy:v=>f1(v),ft:v=>'r = '+v.toFixed(3),extra:p=>D.rYear.map((v,i)=>`<text class="lab" x="${p.X(Y[i])}" y="${p.Y(v)-13}" text-anchor="middle">${f2(v)}</text>`).join('')})},
k1(el){el.innerHTML='<div class="pair"><div><h4>Elbow plot</h4><div></div></div><div><h4>Silhouette score (higher is better)</h4><div></div></div></div>'; const [a,b]=$$('.pair>div>div',el),ks=[2,3,4,5,6,7],mark=v=>p=>`<circle cx="${p.X(3)}" cy="${p.Y(v)}" r="9" fill="none" stroke="var(--stripe)" stroke-width="4"/><text class="lab" x="${p.X(3)+14}" y="${p.Y(v)-9}">chosen: 3 groups</text>`;
  lines(a,{h:270,xs:ks,y:[30,120],yl:'Inertia',tt:x=>x+' groups',series:[{n:'',c:'var(--ev)',v:D.k.inertia}],ft:v=>'inertia '+f1(v),extra:mark(D.k.inertia[1])}); lines(b,{h:270,xs:ks,y:[.25,.5],yl:'Silhouette score',tt:x=>x+' groups',fy:v=>f2(v),series:[{n:'',c:'var(--blue)',v:D.k.sil}],ft:v=>'silhouette '+v.toFixed(3),extra:mark(D.k.sil[1])})},
k2(el){const n=[0,1,2].map(g=>CODES.filter(c=>ST[c].grp===g).length); el.innerHTML=usmap({al:'Three types of state',fill:c=>S.k2<0||S.k2===ST[c].grp?GC[ST[c].grp]:'var(--grid)',tip:c=>[ST[c].n,D.groups[ST[c].grp],`EV share 2023: ${f2(ST[c].ev23)}%`]})+`<div class="key">${D.groups.map((g,i)=>`<button type="button" data-k2="${i}" aria-pressed="${S.k2===i}"><i style="background:${GC[i]}"></i>${g} (${n[i]})</button>`).join('')}</div>`},
k3(el){const V=['Gasoline price','Electricity price','Income','Charging density'],p=plane(el,{x:[0,4],y:[-.95,3.4],yt:[0,1,2,3],xt:[],yl:'Standard deviations from the average state',h:360,fy:v=>sg(v,0)}); let s=''; const g=p.X(1)-p.X(0),b=Math.min(44,g*.24);
  V.forEach((v,j)=>{const cx=p.X(j+.5); D.groups.forEach((n,i)=>{const z=D.prof[i][j],x=cx+(i-1.5)*(b+2)+1,y=Math.min(p.Y(0),p.Y(z)); s+=`<rect x="${x}" y="${y}" width="${b}" height="${Math.abs(p.Y(z)-p.Y(0))}" rx="3" fill="${GC[i]}"${tip([n,`${v}: ${sg(z,2)} standard deviations`])}/>`});
   s+=v.split(' ').map((t,k)=>`<text x="${cx}" y="${p.h-(p.w>640?8:20)+k*15}" text-anchor="middle" class="lab">${p.w>640&&k===0?v:p.w>640?'':t}</text>`).join('')});
  el.innerHTML=p.out(s+`<path stroke="var(--ink)" stroke-width="1.5" d="M${p.m.l} ${p.Y(0)}H${p.w-p.m.r}"/>`)+`<div class="key">${D.groups.map((g,i)=>`<span><i style="background:${GC[i]}"></i>${g}</span>`).join('')}</div>`},
k4(el){const names=['CA','HI','AK','AZ','ME','NV'],by=[0,1,2].map(g=>CODES.filter(c=>ST[c].grp===g).sort((a,b)=>ST[a].ev23-ST[b].ev23)),pts=[]; by.forEach((L,g)=>L.forEach((c,i)=>pts.push({x:g+(g===2?0:[-.18,-.06,.06,.18,0][(i+(c==='AZ'))%5]),y:ST[c].ev23,s:c,n:c==='AZ'&&pick!=='FL'?(el.clientWidth<700?'FL and AZ':'Florida and Arizona'):ST[c].n,c:GC[g],t:[ST[c].n,D.groups[g],`EV share 2023: ${f2(ST[c].ev23)}%`]})));
  const mean=by.map(L=>L.reduce((s,c)=>s+ST[c].ev23,0)/L.length);
  scatter(el,{h:400,r:6,x:[-.45,2.5],y:[0,3.7],xt:[0,1,2],fx:v=>el.clientWidth>620?D.groups[v]:['Lower income','Higher income','Very high'][v],yl:'EV share, 2023 (%)',names:el.clientWidth>620?names:['CA','HI','AK'],pts,under:p=>mean.map((m,g)=>`<path stroke="var(--ink)" stroke-width="2.5" d="M${p.X(g-.3)} ${p.Y(m)}H${p.X(g+.3)}"/><text class="lab" x="${p.X(g-.3)}" y="${p.Y(m)-7}">${f2(m)}%</text>`).join('')})},
t2(el){const M=['Main','Income','Charging','All','No log','No California'],R=[['Gas price change',['0.0077***','0.0076***','0.0076***','0.0076***','−0.0057','0.0067***'],['(0.0023)','(0.0023)','(0.0024)','(0.0023)','(0.0048)','(0.0023)']],['Electricity price',['−0.0231*','−0.0235*','−0.0232*','−0.0234*','0.1000***','−0.0149'],['(0.0132)','(0.0132)','(0.0132)','(0.0132)','(0.0327)','(0.0157)']],['Gas price change × high income',['','−0.0005','','−0.0006','',''],['','(0.0004)','','(0.0004)','','']],['Gas price change × high charging',['','','−0.0002','0.0001','',''],['','','(0.0004)','(0.0005)','','']]];
  const td=a=>a.map(x=>`<td>${x}</td>`).join('');
  el.innerHTML=`<div class="scroll"><table class="num reg"><thead><tr><th></th>${M.map(m=>`<th>${m}</th>`).join('')}</tr></thead><tbody>${R.map(r=>`<tr class="co"><td>${r[0]}</td>${td(r[1])}</tr><tr class="se"><td></td>${td(r[2])}</tr>`).join('')}<tr><td>R-squared</td>${td(['0.9925','0.9925','0.9925','0.9925','0.8572','0.9925'])}</tr><tr><td>R-squared Adj.</td>${td(['0.9910','0.9910','0.9910','0.9910','0.8294','0.9910'])}</tr></tbody></table></div><p class="hint">Standard errors in parentheses. * p &lt; .1, ** p &lt; .05, *** p &lt; .01. Main model: N = 357. All models include state and year fixed effects.</p>`},
f9(el){const pts=[];CODES.slice().sort().forEach((c,i)=>Y.forEach((y,j)=>{const k=i*7+j;pts.push({x:D.part.x[k],y:D.part.y[k],t:[`${ST[c].n}, ${y}`,`Gas price change, after controls: ${sg(D.part.x[k],2)}`,`Log EV share, after controls: ${sg(D.part.y[k],3)}`],s:c,n:'',o:.7})}));
  scatter(el,{r:4,sw:.5,x:[-12,8.5],y:[-.5,.45],xl:'Gas price change, after controls',yl:'Log EV share, after controls',band:D.bPart,pts,noring:true,al:'Partial regression plot'})},
f10(el){el.innerHTML='<div class="pair"><div><h4>Figure 10. Residuals and fitted values</h4><div data-fig="f10"></div></div><div><h4>Figure 11. Q-Q plot</h4><div data-fig="f11"></div></div></div>';const [a,b]=$$('.pair>div>div',el),L=CODES.slice().sort();
  scatter(a,{h:320,r:3.5,sw:.5,x:[-4.6,1.9],y:[-.5,.45],xl:'Fitted values',yl:'Residuals',noring:true,pts:D.fit.map((x,k)=>({x,y:D.res[k],s:L[Math.floor(k/7)],n:'',o:.7,t:[`${ST[L[Math.floor(k/7)]].n}, ${Y[k%7]}`,`Fitted: ${sg(x,2)}`,`Residual: ${sg(D.res[k],3)}`]})),over:p=>`<path stroke="var(--ink)" stroke-width="1.5" d="M${p.m.l} ${p.Y(0)}H${p.w-p.m.r}"/>`});
  scatter(b,{h:320,r:3.5,sw:0,x:[-4.7,4.7],y:[-4.7,4.7],xl:'Theoretical quantiles',yl:'Sample quantiles',pts:D.qq.t.map((x,k)=>({x,y:D.qq.s[k],o:.8,t:['Residual',`Theoretical: ${sg(x,2)}`,`Sample: ${sg(D.qq.s[k],2)}`]})),under:p=>`<path stroke="var(--gas)" stroke-width="2" d="M${p.X(-4.7)} ${p.Y(-4.7)}L${p.X(4.7)} ${p.Y(4.7)}"/>`})},
f12(el){coef(el,D.coefReg.slice().sort((a,b)=>b.b-a.b),.0165)}, f13(el){coef(el,D.coefMod,.0135)},
c1(el){const v=S.c1,b=x=>100*(Math.exp(x*v)-1),m=b(.00772),lo=b(.00327),hi=b(.01216);
  el.innerHTML=`<div class="pair" style="align-items:center"><div><label for="c1r" style="font-weight:600">Gasoline price growth is <b>${Math.abs(v)} percentage point${Math.abs(v)===1?'':'s'}</b> ${v<0?'slower':'faster'}</label><input id="c1r" type="range" min="-10" max="10" step="1" value="${v}"></div><div><div class="big">${sg(m,1)}%</div><p style="margin:6px 0 0">${v<0?'lower':'higher'} EV share, on average. The 95% confidence interval runs from ${sg(Math.min(lo,hi),1)}% to ${sg(Math.max(lo,hi),1)}%.</p></div></div><p class="hint">This is a relative change: 8% higher than a share of 1.00% is 1.08%. It describes an association, not a causal effect.</p>`; if(v===0) $('.pair>div:last-child p',el).textContent='No difference in price growth, so no difference in expected EV share.'; else $('.big',el).textContent=sg(Math.abs(m),1)+'%'; if(v<0){$('.pair>div:last-child p',el).textContent=`lower EV share, on average. The 95% confidence interval runs from ${f1(Math.abs(lo))}% to ${f1(Math.abs(hi))}% lower.`}},
m1(el){const p=D.nb[pick]?pick:'CO',L=D.nb[p],mean=L.reduce((s,k)=>s+ST[k].ev[6],0)/L.length; el.innerHTML=usmap({vb:'52 4 912 606',al:'Neighbours map',fill:c=>c===p||L.includes(c)?ramp(ST[c].ev[6]/4.1):'var(--grid)',tip:c=>evTip(c),cls:c=>L.includes(c)?'nbr':('AK HI'.includes(c)?'gone':'')})+`<p class="say"></p>${rampKey('0%','4.1%','EV share, 2024')}`; $$('.gone',el).forEach(n=>n.remove()); if(p!==pick) $$('.hl,.hl0',el).forEach(n=>n.remove());
  $('.say',el).textContent=`${ST[p].n} touches ${L.length} region${L.length>1?'s':''}: ${L.map(c=>ST[c].n).join(', ')}. Its own EV share is ${f2(ST[p].ev[6])}% and its neighbours average ${f2(mean)}%.`},
m2(el){const K=S.km||(S.km=kmInit()),X=c=>D.z[c][2],Yv=c=>D.z[c][3];
  el.innerHTML=`<div data-fig="m2"></div><p class="say" aria-live="polite">${K.msg}</p><div class="ctl"><button type="button" class="btn" data-do="kstep" ${K.done?'disabled':''}>${K.done?'Finished':K.move?'Move the centres':'Assign states to centres'}</button><button type="button" class="btn alt" data-do="kreset">Start again</button></div>`; const h=el.firstChild;
  scatter(h,{h:380,r:6,x:[-2.1,2.5],y:[-1.6,3.6],xl:'Median household income',yl:'Charging ports per 1,000 people',xt:[55,65,75,85,95,105].map(v=>(v*1000-78194.53)/12850.6),fx:v=>'$'+Math.round((v*12850.6+78194.53)/1000)+'k',yt:[0,.5,1,1.5,2].map(v=>(v-D.pm)/D.ps),fy:v=>f1(v*D.ps+D.pm),pts:CODES.map(c=>({x:X(c),y:Yv(c),s:c,n:ST[c].n,c:K.a[c]===undefined?'var(--soft)':['var(--blue)','var(--gas)','var(--amber)'][K.a[c]],t:[ST[c].n]})),noring:true,over:p=>K.c.map((q,i)=>`<g transform="translate(${p.X(q[0])} ${p.Y(q[1])})" pointer-events="none"><rect x="-11" y="-11" width="22" height="22" rx="4" transform="rotate(45)" fill="${['var(--blue)','var(--gas)','var(--amber)'][i]}" stroke="var(--ink)" stroke-width="3"/></g>`).join('')})},
m3(el){const st=S.m3; el.innerHTML=`<div class="ctl">${seg('m3',[[0,'All variation'],[1,'Minus state averages'],[2,'Minus year averages too']],st)}</div><div class="pl"></div><p class="say" aria-live="polite">${['Gasoline prices and EV shares vary between states and between years.','Each state is now compared only with its own average. The dots line up by year because gasoline prices rise and fall almost together across the country.','National price swings are gone as well. Only 1.7% of the original variation in gasoline price changes is left.'][st]}</p>`; drawFE($('.pl',el),st)}
};
function coef(el,L,mx){const p=plane(el,{h:64+L.length*48,ml:el.clientWidth<500?96:118,x:[-.0012,mx],y:[-.6,L.length-.4],yt:[],xt:(el.clientWidth<520?[0,.005,.01,.015]:[0,.002,.004,.006,.008,.01,.012,.014,.016]).filter(v=>v<mx),fx:v=>v.toFixed(3),xl:'Gas price change coefficient (dot) and 95% confidence interval (line)'}); if(el.clientWidth<560) p.bg=p.bg.replace('Gas price change coefficient (dot) and 95% confidence interval (line)','Coefficient and 95% interval');
  let s=`<path stroke="var(--gas)" stroke-width="2" stroke-dasharray="6 5" d="M${p.X(0)} ${p.m.t-4}V${p.h-p.m.b}"/>`; L.forEach((c,i)=>{const y=p.Y(L.length-1-i);s+=`<g${tip([c.n,`coefficient ${c.b.toFixed(4)}`,`95% interval ${c.lo.toFixed(4)} to ${c.hi.toFixed(4)}`])}><rect class="hit" x="0" y="${y-22}" width="${p.w}" height="44"/><path stroke="var(--ink)" stroke-width="2.5" d="M${p.X(c.lo)} ${y}H${p.X(c.hi)}M${p.X(c.lo)} ${y-6}V${y+6}M${p.X(c.hi)} ${y-6}V${y+6}"/><circle cx="${p.X(c.b)}" cy="${y}" r="8" fill="var(--ev)" stroke="var(--panel)" stroke-width="2"/><text class="lab" x="${p.m.l-12}" y="${y+4}" text-anchor="end">${c.n}</text><text class="lab" x="${p.X(c.b)}" y="${y-14}" text-anchor="middle">${c.b.toFixed(4)}</text></g>`});
  el.innerHTML=`<svg viewBox="0 0 ${p.w} ${p.h}" height="${p.h}" role="img" aria-label="Coefficient plot">${p.bg}${s}</svg>`}

/* ---------- fixed-effects demonstration ---------- */
const FE=(()=>{const x=CODES.map(c=>ST[c].chg),y=CODES.map(c=>ST[c].ev.map(Math.log)),av=a=>a.reduce((s,v)=>s+v,0)/a.length,
  steps=m=>{const g=av(m.flat()),r=m.map(av),t=Y.map((_,j)=>av(m.map(q=>q[j])));return [m.map(q=>q.slice()),m.map((q,i)=>q.map(v=>v-r[i]+g)),m.map((q,i)=>q.map((v,j)=>v-r[i]-t[j]+2*g))]};return {x:steps(x),y:steps(y)}})();
let feNow=null,feRaf;
function drawFE(el,st){const tx=FE.x[st].flat(),ty=FE.y[st].flat(),from=feNow||{x:tx,y:ty},p=plane(el,{h:380,x:[-24,47],y:[-5,1.7],xl:'Gasoline price change (%)',yl:'Log EV share'}),paint=k=>{const s=tx.map((v,i)=>{const x=from.x[i]+(v-from.x[i])*k,y=from.y[i]+(ty[i]-from.y[i])*k;return dot(p.X(x),p.Y(y),4,ramp(.22+(i%7)/6*.7),k===1?tip([`${ST[CODES[Math.floor(i/7)]].n}, ${Y[i%7]}`]):'','stroke="var(--panel)" stroke-width=".8" ')}).join('');el.innerHTML=p.out(s)+(k===1?`<div class="ramp"><span>2018</span><i></i><span>2024</span><span>year</span></div>`:'')};
  cancelAnimationFrame(feRaf); if(!feNow||calm.matches||from.x===tx){feNow={x:tx,y:ty};return paint(1)}
  const same=tx.every((v,i)=>Math.abs(v-from.x[i])<1e-9)&&ty.every((v,i)=>Math.abs(v-from.y[i])<1e-9); if(same) return paint(1);
  const t0=performance.now(),run=n=>{const k=Math.min(1,(n-t0)/1100),e=k<.5?4*k*k*k:1-(-2*k+2)**3/2;paint(k===1?1:Math.min(.9999,e));if(k<1)feRaf=requestAnimationFrame(run)}; feNow={x:tx,y:ty}; feRaf=requestAnimationFrame(run)}

/* ---------- K-means demonstration ---------- */
{const v=CODES.map(c=>ST[c].p23);D.pm=v.reduce((a,b)=>a+b)/v.length;D.ps=Math.sqrt(v.reduce((a,b)=>a+(b-D.pm)**2,0)/v.length)}
function kmInit(){return {c:[['MS'],['TX'],['OH']].map(([s])=>[D.z[s][2],D.z[s][3]]),a:{},move:false,done:false,n:0,msg:'Three centres start on three states: Mississippi, Texas and Ohio.'}}
function kmStep(){const K=S.km; if(!K.move){let ch=0;for(const c of CODES){let b=0,d=1e9;K.c.forEach((q,i)=>{const e=(D.z[c][2]-q[0])**2+(D.z[c][3]-q[1])**2;if(e<d){d=e;b=i}});if(K.a[c]!==b){ch++;K.a[c]=b}} K.n++;K.msg=K.n===1?'Each state joins its nearest centre.':ch?`${ch} state${ch>1?'s change':' changes'} group.`:`No state changes group, so the algorithm stops after ${K.n} rounds.`;K.done=!ch;K.move=!K.done}
  else{K.c=K.c.map((q,i)=>{const L=CODES.filter(c=>K.a[c]===i);return L.length?[2,3].map(j=>L.reduce((s,c)=>s+D.z[c][j],0)/L.length):q});K.move=false;K.msg='Each centre moves to the average of its states.'}}

/* ---------- drawing and redrawing ---------- */
const draw=el=>{if(el.clientWidth&&FIG[el.dataset.fig]) FIG[el.dataset.fig](el)}, redraw=id=>$$(`.chart[data-fig="${id}"]`).forEach(draw);
const wide=new WeakMap(), chartRO=new ResizeObserver(L=>L.forEach(e=>{const w=Math.round(e.contentRect.width);if(w&&wide.get(e.target)!==w){wide.set(e.target,w);draw(e.target)}}));
$$('.chart').forEach(e=>chartRO.observe(e));
const STATEFIGS=['fac','f2','s1','s2','s3','f5','f6','f7','s4','k2','k4','m1'];
function setPick(c){pick=c;try{localStorage.setItem('state',c)}catch(e){} STATEFIGS.forEach(redraw);explorer()}

/* ---------- home page ---------- */
const avel=i=>CODES.reduce((s,c)=>s+ST[c].el[i],0)/CODES.length;
function led(id,str,col,cy,h=46){const on={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'},W=h*.5,t=h*.13,P={a:[t*.6,0,W-t*.6,0],b:[W,t*.6,W,h/2-t*.4],c:[W,h/2+t*.4,W,h-t*.6],d:[t*.6,h,W-t*.6,h],e:[0,h/2+t*.4,0,h-t*.6],f:[0,t*.6,0,h/2-t*.4],g:[t*.6,h/2,W-t*.6,h/2]};
  let x=0,s='';for(const ch of str){if(ch==='.'){s+=`<circle cx="${x-h*.1}" cy="${h}" r="${t*.62}" fill="${col}"/>`;x+=h*.08;continue} if('$%¢'.includes(ch)){s+=`<text x="${x}" y="${h*.98}" fill="${col}" style="font:700 ${h*.8}px var(--disp)">${ch}</text>`;x+=h*(ch==='$'?.6:.75);continue}
   s+=`<g transform="translate(${x} 0)">${Object.entries(P).map(([k,[a,b,c,d]])=>`<path d="M${a} ${b}L${c} ${d}" stroke="${col}" stroke-width="${t}" stroke-linecap="round" opacity="${on[ch].includes(k)?1:.09}"/>`).join('')}</g>`;x+=W+h*.24}
  const w=x-h*.24;$(id).setAttribute('transform',`translate(${95-w/2} ${cy})`);$(id).innerHTML=s}
const KEY=[ // sky and land at four times of day
 {t:0,s1:'#0a1a30',s2:'#143049',s3:'#2b5061',glow:'#5f8a8f',disc:'#dfeeea',cloud:'#1d3d52',m1:'#1b3a4c',m2:'#122a38',m3:'#0b1d28',g1:'#0c1f27',g2:'#08161c',sage:'#0f2a2a',road:'#171e22',post:'#54707a',ink2:'#03080b',sun:90,star:1},
 {t:.4,s1:'#1f4560',s2:'#53788a',s3:'#f0a070',glow:'#ffb46b',disc:'#ffe7b0',cloud:'#e79a83',m1:'#6b6f7c',m2:'#4b4450',m3:'#352f3c',g1:'#4c4038',g2:'#342d2a',sage:'#3f4a38',road:'#2a2f32',post:'#8f9aa0',ink2:'#1c1a1f',sun:26,star:.25},
 {t:.72,s1:'#3f8fb0',s2:'#9fcfd0',s3:'#ffcf85',glow:'#ffd98a',disc:'#fff4cf',cloud:'#fff0dc',m1:'#c08a74',m2:'#b5603f',m3:'#8a4430',g1:'#c79a5e',g2:'#a97b48',sage:'#6f7d4a',road:'#3d4447',post:'#f4f1e8',ink2:'#3b2a24',sun:-22,star:0},
 {t:1,s1:'#2f9fc6',s2:'#93d6e2',s3:'#fff0c4',glow:'#fff3c0',disc:'#fffdf2',cloud:'#ffffff',m1:'#d9a183',m2:'#cf6f45',m3:'#a94f31',g1:'#e5bd7c',g2:'#d2a05e',sage:'#7f9150',road:'#474f52',post:'#ffffff',ink2:'#43302a',sun:-92,star:0}];
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function scene(t){let i=0;while(i<2&&t>KEY[i+1].t)i++;const a=KEY[i],b=KEY[i+1],k=(t-a.t)/(b.t-a.t),s=document.documentElement.style;
  for(const n in a){if(n==='t')continue;s.setProperty('--'+n,typeof a[n]==='number'?(a[n]+(b[n]-a[n])*k).toFixed(2):'rgb('+hx(a[n]).map((v,j)=>Math.round(v+(hx(b[n])[j]-v)*k)).join(' ')+')')}}
function road(ph){let d='';for(let i=-1;i<11;i++){const a=.9+(i+1-ph)*.95;if(a+.4<=.9)continue;const n=Math.max(.9,a),f=a+.4;for(const q of [-1/3,1/3]){const hw=z=>(9+471/ z)*1,y=z=>500+320/z,x=(z,o)=>720+q*(480/z)+o*5.2/z;d+=`M${x(n,-1).toFixed(1)} ${y(n).toFixed(1)}L${x(f,-1).toFixed(1)} ${y(f).toFixed(1)}L${x(f,1).toFixed(1)} ${y(f).toFixed(1)}L${x(n,1).toFixed(1)} ${y(n).toFixed(1)}Z`}}$('#dash').setAttribute('d',d)}
function traffic(ph){const L=[[-1,3.2,'#aeb8b9'],[1,4.6,'#8d999c'],[-1,7.4,'#c3cacb'],[1,10,'#9aa5a7']];
  $('#traffic').innerHTML=L.map(([q,z0,a],i)=>{const z=Math.max(1.9,z0-((ph*.16*(i+1))%1.2)),y=500+320/z,x=720+q*320/z,s=.86/z;return `<g style="--body:${a}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})"><use href="#car" x="-130" y="-160" width="260" height="176"/></g>`}).reverse().join('')}
let T=1,phase=0,raf,playing=0;
function placeCar(){$('#mycar').setAttribute('transform','translate(720 792) scale(1.02)')}
function hero(i,anim=true){homeYear=i;$$('#miles button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('#platey').textContent=Y[i];
  led('#ledgas','$'+D.avgas[i].toFixed(2),'#ff5a3c',62,40);led('#ledel',avel(i).toFixed(1)+'¢','#6fb4ff',171,40);led('#ledev',D.natshare[i].toFixed(2)+'%','#4be3a5',100,32);
  const ch=f=>i?`, ${f(i)<f(i-1)?'down':'up'} ${Math.abs((f(i)/f(i-1)-1)*100).toFixed(0)}% on the year before`:'';$('#drivesay').textContent=`${Y[i]}: gasoline averages $${f2(D.avgas[i])} per gallon${ch(k=>D.avgas[k])}. Electricity averages ${f1(avel(i))} cents per kWh${ch(avel)}. ${f2(D.natshare[i])}% of registered vehicles are electric.`;
  cars(); const from=T,to=i/6,p0=phase,t0=performance.now(),ms=1100; cancelAnimationFrame(raf);
  if(!anim||calm.matches){T=to;scene(T);road(phase%1);traffic(phase);return}
  const go=n=>{const k=Math.min(1,(n-t0)/ms),e=k<.5?2*k*k:1-(-2*k+2)**2/2;T=from+(to-from)*e;phase=p0+e*3.2;scene(T);road(phase%1);traffic(phase);if(k<1)raf=requestAnimationFrame(go)};raf=requestAnimationFrame(go)}
function play(){stop();$('#play').textContent='Pause';let i=0;hero(0);playing=setInterval(()=>{i++;if(document.hidden)return;hero(i);if(i>=6)stop()},1500)}
function stop(){clearInterval(playing);playing=0;$('#play').textContent='Drive 2018 to 2024'}
$('#miles').innerHTML=Y.map((y,i)=>`<button type="button" data-y="${i}">${y}</button>`).join('');
$('#miles').onclick=e=>{const b=e.target.closest('button');if(b){stop();hero(+b.dataset.y)}};$('#play').onclick=()=>playing?stop():play();
const ORDER=(()=>{let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647,a=[...Array(1000).keys()];for(let i=999;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a})();
function cars(){const el=$('#cars'),n=Math.round(D.natshare[homeYear]*10),cols=el.clientWidth<460?25:40,rows=1000/cols,cw=32,ch=19,lit=ORDER.slice(0,n);
  $('#carsh').textContent=`In ${Y[homeYear]}, ${n} in every 1,000 registered vehicles were electric`;$('#carsp').textContent=`${(D.evstock[homeYear]/1e6).toFixed(homeYear?1:2)} million of ${Math.round(D.vehicles[homeYear]/1e6)} million vehicles. Each car stands for one vehicle in a thousand, and the green ones are electric. Change the year on the mile markers.`;
  const car=(f,o='')=>`<g fill="${f}" ${o}><path d="M4 28C2 20 6 17 14 16L24 5C26 3 29 2 32 2H54C58 2 61 3 64 6L73 15C82 16 86 19 86 25V29C86 31 85 32 83 32H8C5 32 4 31 4 28Z"/><path fill="var(--paper)" d="M23 16L31 7H42V16Z M46 7H55L63 16H46Z"/><circle cx="22" cy="31" r="7.5" stroke="var(--paper)" stroke-width="3"/><circle cx="68" cy="31" r="7.5" stroke="var(--paper)" stroke-width="3"/></g>`;
  el.innerHTML=`<svg viewBox="0 0 ${cols*cw} ${rows*ch}" role="img" aria-label="${n} of 1,000 cars are electric"><defs><pattern id="pc" width="${cw}" height="${ch}" patternUnits="userSpaceOnUse"><g transform="translate(2 2) scale(.31)">${car('var(--slate)','opacity=".55"')}</g></pattern></defs><rect width="100%" height="100%" fill="url(#pc)"/>${lit.map(i=>{const x=i%cols*cw,y=Math.floor(i/cols)*ch;return `<g transform="translate(${x} ${y})"><rect x="-3" y="-3" width="${cw+6}" height="${ch+5}" fill="var(--paper)"/><g transform="translate(-3 -1) scale(.44)">${car('var(--ev)')}</g></g>`}).join('')}</svg>`}
const MET={ev:{n:'EV share',y:'2024',v:s=>s.ev[6],f:v=>f2(v)+'%'},gas:{n:'Gasoline price',y:'2024, per gallon',v:s=>s.gas[6],f:v=>'$'+f2(v)},el:{n:'Electricity price',y:'2024, cents per kWh',v:s=>s.el[6],f:v=>f1(v)},inc:{n:'Median household income',y:'2019–2023',v:s=>s.inc,f:v=>'$'+v.toLocaleString('en-US')},ports:{n:'Public charging ports',y:'per 1,000 people, November 2026',v:s=>s.ports,f:v=>f2(v)}};
const ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
function explorer(){const M=MET[metric],vs=CODES.map(c=>M.v(ST[c])),lo=Math.min(...vs),hi=Math.max(...vs),s=ST[pick];$('#st').value=pick;
  $('#xmap').innerHTML=usmap({al:M.n+' by state',fill:c=>ramp((M.v(ST[c])-lo)/(hi-lo)),tip:c=>[ST[c].n,`${M.n}: ${M.f(M.v(ST[c]))}`]});$('#xramp').innerHTML=rampKey(M.f(lo),M.f(hi),M.n+', '+M.y);
  $('#xplate b').textContent=s.n;$('#xplate strong').textContent=f2(s.ev[6])+'%';$('#xplate span').textContent='EV share, 2024';
  $('#xrows').innerHTML=Object.entries(MET).map(([k,m])=>{const r=CODES.filter(c=>m.v(ST[c])>m.v(s)).length+1;return `<button type="button" data-m="${k}" aria-pressed="${k===metric}"><b>${m.n}</b><b>${m.f(m.v(s))}</b><small>${m.y}</small><small>${r===51?'lowest of 51':r===1?'highest of 51':ord(r)+' highest of 51'}</small></button>`}).join('')+`<p style="margin:12px 12px 0;font-size:15.500px">Type of state: <strong>${D.groups[s.grp]}</strong></p>`}
$('#st').innerHTML=CODES.slice().sort((a,b)=>ST[a].n<ST[b].n?-1:1).map(c=>`<option value="${c}">${ST[c].n}</option>`).join('');$('#st').onchange=e=>setPick(e.target.value);
const carsRO=new ResizeObserver(()=>$('#cars').clientWidth&&cars());carsRO.observe($('#cars'));

/* ---------- clicks, tips, pages ---------- */
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
  if(b=q('[data-mode]')){const f=q('.fig'),m=b.dataset.mode,s=$('.src',f);$$('[data-mode]',f).forEach(x=>x.setAttribute('aria-pressed',x===b));$('.live',f).hidden=m!=='i';$('.orig',f).hidden=m!=='p';
    if(s){s.hidden=m!=='c';if(m==='c'&&!$('.pybox',s))s.dataset.cells.split(' ').reverse().forEach(c=>{const n=document.getElementById('cell-'+c).cloneNode(true);n.removeAttribute('id');s.prepend(n)})}return}
  if(b=q('[data-seg] button')){const k=q('[data-seg]').dataset.seg,v=b.dataset.v;S[k]=isNaN(v)?v:+v;const c=q('.chart');draw(c);$(`[data-seg="${k}"] [data-v="${v}"]`,c)?.focus({preventScroll:true});return}
  if(b=q('[data-mod]')){S.mod=b.dataset.mod;$$('[data-mod]').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('[data-mp]').forEach(x=>x.hidden=x.dataset.mp!==S.mod);return redraw('mod')}
  if(b=q('[data-fac]')){S.fac=b.dataset.fac;$$('[data-fac]').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('[data-fp]').forEach(x=>x.hidden=x.dataset.fp!==S.fac);return redraw('fac')}
  if(b=q('[data-k2]')){S.k2=S.k2===+b.dataset.k2?-1:+b.dataset.k2;return redraw('k2')}
  if(b=q('[data-m]')){metric=b.dataset.m;explorer();return $(`[data-m="${metric}"]`).focus({preventScroll:true})}
  if(b=q('[data-do]')){const a=b.dataset.do;
    if(a==='openall'){const L=$$('.step',q('section')),o=L.some(d=>!d.open);L.forEach(d=>d.open=o);b.firstChild.data=o?'Close all steps':'Open all steps';return}
    if(a==='copy'){const c=$('code',q('.pybox')),say=t=>{b.firstChild.data=t;setTimeout(()=>b.firstChild.data='Copy',1600)},pick=()=>{getSelection().selectAllChildren(c);say('Selected')};try{navigator.clipboard.writeText(c.textContent).then(()=>say('Copied'),pick)}catch{pick()}return}
    if(a==='kstep'){kmStep();redraw('m2');$('[data-do=kstep]')?.focus({preventScroll:true})} if(a==='kreset'){S.km=null;redraw('m2')}
    if(a==='shuffle'){const L=Object.keys(D.nb),v=L.map(c=>ST[c].ev[6]);for(let i=v.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]]}const o={};L.forEach((c,i)=>o[c]=v[i]);const n=L.map(c=>D.nb[c].reduce((s,k)=>s+o[k],0)/D.nb[c].length),m=a=>a.reduce((s,x)=>s+x,0)/a.length,mv=m(v),mn=m(n);let sxy=0,sx=0,sy=0;v.forEach((x,i)=>{sxy+=(x-mv)*(n[i]-mn);sx+=(x-mv)**2;sy+=(n[i]-mn)**2});S.shuf={v:o,r:sxy/Math.sqrt(sx*sy)};S.s5n=999;clearInterval(S.play);redraw('s5')}
    if(a==='real'){S.shuf=null;S.s5n=999;clearInterval(S.play);redraw('s5')}
    if(a==='replay'){S.shuf=null;clearInterval(S.play);if(calm.matches){S.s5n=999;return redraw('s5')}S.s5n=0;S.play=setInterval(()=>{S.s5n=Math.min(999,S.s5n+(S.s5n<30?3:27));redraw('s5');if(S.s5n>=999)clearInterval(S.play)},70)}
    return}
  if(b=q('[data-st]')) return setPick(b.dataset.st);
  if(q('.menu a')){$('#menu').classList.remove('open');$('#burger').setAttribute('aria-expanded',false);$$('.menu details').forEach(d=>d.open=false)}
  else if(!q('.menu details')) $$('.menu details').forEach(d=>d.open=false);
  if((b=q('a[href^="#"]'))&&b.getAttribute('href')===location.hash) route()});
document.addEventListener('input',e=>{if(e.target.id==='c1r'){S.c1=+e.target.value;redraw('c1');$('#c1r').focus()}});
$('#burger').onclick=e=>{const o=$('#menu').classList.toggle('open');e.target.setAttribute('aria-expanded',o)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$$('.menu details').forEach(d=>d.open=false);tipEl.classList.remove('on')}});
const tipEl=$('#tip');
const showTip=e=>{const t=e.target.closest?.('[data-tip]');if(!t){tipEl.classList.remove('on');return}tipEl.textContent=t.dataset.tip;tipEl.classList.add('on');const w=tipEl.offsetWidth,h=tipEl.offsetHeight;let x=e.clientX+14,y=e.clientY-h-12;if(x+w>innerWidth-8)x=e.clientX-w-14;if(y<8)y=e.clientY+18;tipEl.style.transform=`translate(${Math.max(8,x)}px,${y}px)`};
document.addEventListener('pointermove',showTip,{passive:true});document.addEventListener('pointerdown',showTip,{passive:true});addEventListener('scroll',()=>{tipEl.classList.remove('on');prog()},{passive:true});
let view=null;
function prog(){const m=document.documentElement.scrollHeight-innerHeight;document.documentElement.style.setProperty('--go',m>0?Math.min(1,scrollY/m).toFixed(4):0);
  if(view){const L=$$('.toc a',view);let cur=L[0];for(const a of L){const s=document.getElementById(a.hash.slice(1));if(s&&s.getBoundingClientRect().top<innerHeight*.35)cur=a}L.forEach(a=>a.classList.toggle('on',a===cur))}}
function route(){const h=location.hash.slice(1)||'home',sec=document.getElementById(h);let v=$(`.view[data-view="${CSS.escape(h)}"]`)||sec?.closest('.view')||$('.view'),ch=v!==view;
  if(ch){$$('.view').forEach(x=>x.hidden=x!==v);view=v;document.title=v.dataset.view==='home'?'From Pump to Plug':v.dataset.title+' | From Pump to Plug';
    if(v.dataset.view==='home'){scene(T)}else{stop();scene(+v.dataset.t)}
    $$('.menu a').forEach(a=>{const on=a.hash==='#'+v.dataset.view;on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});$$('.menu>li').forEach(li=>li.classList.toggle('on',!!$('[aria-current]',li)))}
  if(ch) $$('.chart',v).forEach(e=>{const w=Math.round(e.clientWidth);if(w&&wide.get(e)!==w){wide.set(e,w);draw(e)}});
  if(sec?.matches('details'))sec.open=true;
  const into=sec&&v.contains(sec)&&!sec.classList.contains('view')&&sec.id!=='hero';
  if(into){sec.scrollIntoView();requestAnimationFrame(()=>requestAnimationFrame(()=>sec.scrollIntoView()))}else{scrollTo(0,0);if(ch&&location.hash)$('h1',v)?.focus({preventScroll:true})}prog()}
addEventListener('hashchange',route);
let userMoved=false;history.scrollRestoration='manual';document.fonts?.ready.then(()=>{if(location.hash&&!userMoved)route()});['wheel','touchstart','keydown','pointerdown'].forEach(n=>addEventListener(n,()=>userMoved=true,{passive:true}));
placeCar();explorer();hero(6,false);route();
if(view.dataset.view==='home'&&!location.hash&&!calm.matches){hero(0,false);setTimeout(()=>view.dataset.view==='home'&&!playing&&homeYear===0&&play(),500)}
}
