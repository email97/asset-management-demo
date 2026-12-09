// 재무실 데모 — 서버·로그인·저장소 없이 data.js의 가상 데이터만 그립니다.
(function(){
"use strict";
const D=window.DEMO;
const $=s=>document.querySelector(s);
const ICON={
  home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  wallet:'<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2"/><circle cx="16.5" cy="14.5" r="1.2"/>',
  reports:'<path d="M5 20V10M12 20V4M19 20v-7"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  trading:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  plan:'<path d="M4 19c4 0 4-8 8-8s4-6 8-6"/><path d="M4 19h16"/>',
  ledger:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  chevL:'<path d="M15 6l-6 6 6 6"/>',chevR:'<path d="M9 6l6 6-6 6"/>',
  bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'
};
const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]||""}</svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const yen=v=>(v<0?"-":"")+"¥"+Math.abs(Math.round(v)).toLocaleString("ja-JP");
const usd=(v,o)=>{const a=Math.abs(v).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});return (o&&o.sign?(v>0?"+":v<0?"-":""):(v<0?"-":""))+"$"+a;};
const usdS=(v,sign)=>{const r=Math.round(v),a=Math.abs(r).toLocaleString("en-US");return (sign?(r>0?"+":r<0?"-":""):(r<0?"-":""))+"$"+a;};
const tone=v=>v>0?"up":v<0?"down":"";
const pct=v=>v.toFixed(1)+"%";
const sum=a=>a.reduce((x,y)=>x+y,0);

const LANG_KEY="ledger-demo-lang";
let lang="ko";
function readLang(){
  const q=new URLSearchParams(location.search).get("lang");
  if(q==="en"||q==="ko")return q;
  try{const s=localStorage.getItem(LANG_KEY);if(s==="en"||s==="ko")return s;}catch(e){}
  return "ko";
}
function writeLang(next){
  lang=next==="en"?"en":"ko";
  try{localStorage.setItem(LANG_KEY,lang);}catch(e){}
  const url=new URL(location.href);
  if(lang==="en")url.searchParams.set("lang","en");
  else url.searchParams.delete("lang");
  history.replaceState(null,"",url.pathname+url.search+url.hash);
}
function t(key,vars){
  const pack=window.I18N[lang]||window.I18N.ko;
  let s=pack[key];
  if(s==null)s=window.I18N.ko[key];
  if(s==null)return key;
  if(vars)Object.keys(vars).forEach(k=>{s=s.replaceAll("{"+k+"}",String(vars[k]));});
  return s;
}
function dlabel(table,ko){
  if(lang!=="en")return ko;
  const dict=window.I18N_DATA_EN[table]||{};
  return dict[ko]!=null?dict[ko]:ko;
}
function mLabel(m){return t("mon."+Number(String(m).slice(5)));}
function mFull(m){
  const y=String(m).slice(0,4),n=Number(String(m).slice(5));
  return t("monFull",{y,m:n,mon:t("mon."+n)});
}
function monName(n){return t("mon."+Number(n));}

const PAGE_IDS=[
  {id:"dashboard",labelKey:"nav.dashboard",mKey:"nav.dashboardShort",ic:"home"},
  {id:"accounts",labelKey:"nav.accounts",mKey:"nav.accounts",ic:"wallet"},
  {id:"reports",labelKey:"nav.reports",mKey:"nav.reports",ic:"reports"},
  {id:"investments",labelKey:"nav.investments",mKey:"nav.investments",ic:"target"},
  {id:"trading",labelKey:"nav.trading",mKey:"nav.investments",ic:"trading",sub:true,mobileHidden:true},
  {id:"forecast",labelKey:"nav.forecast",mKey:"nav.forecast",ic:"plan"},
  {id:"analysis",labelKey:"nav.analysis",mKey:"nav.analysis",ic:"ledger"}
];

// ---------- 트레이딩 집계 (가상 포지션에서 계산) ----------
// net 은 펀딩비가 이미 반영된 매매손익이고 fee 는 따로 빠져나간 비용이다.
// 실제로 손에 남는 금액(순손익)은 둘을 더한 값이므로, 화면의 두 숫자를 섞지 않는다.
const realized=p=>+(p.net+p.fee).toFixed(2);
const P=D.positions.map(p=>Object.assign({},p,{realized:realized(p)}));
const T=(()=>{
  const gross=sum(P.map(p=>p.net)),fee=sum(P.map(p=>p.fee)),funding=sum(P.map(p=>p.funding));
  const net=+(gross+fee).toFixed(2);
  const pnl=gross;
  const wins=P.filter(p=>p.realized>0),losses=P.filter(p=>p.realized<0);
  const avgW=sum(wins.map(p=>p.realized))/wins.length,avgL=sum(losses.map(p=>p.realized))/losses.length;
  const maxW=wins.reduce((a,b)=>b.realized>a.realized?b:a),maxL=losses.reduce((a,b)=>b.realized<a.realized?b:a);
  const monthly=[];
  P.forEach(p=>{const m=p.date.slice(0,7);let row=monthly.find(x=>x.month===m);if(!row)monthly.push(row={month:m,net:0});row.net+=p.realized;});
  monthly.forEach(row=>{row.net=+row.net.toFixed(2);});
  const tags={};
  P.forEach(p=>{const row=tags[p.tag]||(tags[p.tag]={tag:p.tag,n:0,w:0,net:0});row.n++;row.net+=p.realized;if(p.realized>0)row.w++;});
  return {net,gross,fee,funding,pnl,wins:wins.length,losses:losses.length,winRate:wins.length/P.length*100,avgW,avgL,ratio:avgW/Math.abs(avgL),maxW,maxL,monthly,
    tags:Object.values(tags).sort((a,b)=>b.n-a.n),first:P[0].date,last:P[P.length-1].date,
    deposits:3000,balance:3000+net,overLimit:P.filter(p=>p.realized<=-150).sort((a,b)=>a.realized-b.realized)};
})();
const TS={month:"2026-11",day:"",filter:"all",shown:8};
const dayTotals=()=>{const m=new Map();P.forEach(p=>{const c=m.get(p.date)||{net:0,count:0};c.net+=p.realized;c.count++;m.set(p.date,c);});return m;};
function ensureDay(){const ds=[...new Set(P.map(p=>p.date))].filter(d=>d.startsWith(TS.month)).sort();if(!TS.day||!TS.day.startsWith(TS.month))TS.day=ds[ds.length-1]||"";}

// ---------- 차트 ----------
function lineChart(vals,labels,o){
  o=o||{};const W=360,H=o.h||150,PL=8,PR=8,PT=14,PB=22;
  const all=vals.concat(o.extra||[]);const max=Math.max(...all),min=Math.min(...all),span=(max-min)||1;
  const x=i=>PL+(W-PL-PR)*(vals.length>1?i/(vals.length-1):0.5);
  const y=v=>PT+(H-PT-PB)*(1-(v-min)/span);
  const pts=vals.map((v,i)=>`${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area=`${x(0)},${H-PB} ${pts} ${x(vals.length-1)},${H-PB}`;
  const ticks=labels.map((l,i)=>`<text x="${x(i).toFixed(1)}" y="${H-6}" text-anchor="middle" class="chart-tick">${esc(l)}</text>`).join("");
  const grid=[0,.5,1].map(f=>`<line x1="${PL}" x2="${W-PR}" y1="${(PT+(H-PT-PB)*f).toFixed(1)}" y2="${(PT+(H-PT-PB)*f).toFixed(1)}" class="chart-grid"/>`).join("");
  const ex=o.extra?`<polyline class="chart-line dash" points="${o.extra.map((v,i)=>`${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}"/>`:"";
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(o.aria||t("chart.trend"))}">${grid}<polygon class="chart-area" points="${area}"/>${ex}<polyline class="chart-line" points="${pts}"/><circle cx="${x(vals.length-1).toFixed(1)}" cy="${y(vals[vals.length-1]).toFixed(1)}" r="3.6" fill="#3182F6"/>${ticks}</svg>`;
}
function pairBars(inc,exp,labels){
  const W=360,H=170,PL=8,PR=8,PT=10,PB=22,max=Math.max(...inc,...exp);
  const slot=(W-PL-PR)/inc.length,bw=Math.min(18,slot*.32),plot=H-PT-PB;
  const g=inc.map((v,i)=>{
    const cx=PL+slot*(i+.5),hi=v/max*plot,he=exp[i]/max*plot;
    return `<rect x="${(cx-bw-1).toFixed(1)}" y="${(PT+plot-hi).toFixed(1)}" width="${bw}" height="${hi.toFixed(1)}" rx="3" fill="#3182F6"/>
    <rect x="${(cx+1).toFixed(1)}" y="${(PT+plot-he).toFixed(1)}" width="${bw}" height="${he.toFixed(1)}" rx="3" fill="#B0B8C1"/>
    <text x="${cx.toFixed(1)}" y="${H-6}" text-anchor="middle" class="chart-tick">${esc(labels[i])}</text>`;}).join("");
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(t("rep.barAria"))}"><line x1="${PL}" x2="${W-PR}" y1="${PT+plot}" y2="${PT+plot}" class="chart-zero"/>${g}</svg>
  <div class="legend"><span><i style="background:#3182F6"></i>${esc(t("rep.income"))}</span><span><i style="background:#B0B8C1"></i>${esc(t("rep.expense"))}</span></div>`;
}
function donut(items){
  const tot=sum(items.map(i=>i.value));let acc=0;const r=48,c=2*Math.PI*r;
  const segs=items.map(i=>{const f=i.value/tot;const s=`<circle cx="60" cy="60" r="${r}" fill="none" stroke="${i.color}" stroke-width="18" stroke-dasharray="${(f*c).toFixed(2)} ${(c).toFixed(2)}" stroke-dashoffset="${(-acc*c).toFixed(2)}" transform="rotate(-90 60 60)"/>`;acc+=f;return s;}).join("");
  return `<svg viewBox="0 0 120 120" role="img" aria-label="${esc(t("inv.allocAria"))}">${segs}</svg>`;
}

// ---------- 화면 ----------
const accTotal=()=>sum(D.accounts.map(a=>a.cur==="USD"?a.balance*D.usdJpy:a.balance));
const catTotal=sum(D.categories.map(c=>c.amt));

function dashboardView(){
  const nw=accTotal(),prev=D.netWorth[D.netWorth.length-2];
  const inc=D.income[4],exp=D.expense[4];
  const usdAcc=D.accounts.find(a=>a.cur==="USD");
  return `<div class="grid-2"><div>
    <section class="card kpi">
      <div class="kpi-label">${esc(t("dash.netWorth"))}</div>
      <div class="kpi-value">${yen(nw)}</div>
      <div class="kpi-sub"><span class="up">▲ ${yen(nw-prev)}</span> ${esc(t("dash.netWorthSub",{rate:D.usdJpy}))}</div>
      ${lineChart(D.netWorth,D.months.map(mLabel),{aria:t("dash.netWorthAria")})}
      <div class="kpi-cur"><div><small>JPY</small><b>${yen(sum(D.accounts.filter(a=>a.cur==="JPY").map(a=>a.balance)))}</b></div><div><small>USD</small><b>${usd(usdAcc.balance)}</b></div></div>
    </section>
    <div class="grid-3">
      <div class="card"><div class="stat-label">${esc(t("dash.incNov"))}</div><div class="stat-value up">${yen(inc)}</div></div>
      <div class="card"><div class="stat-label">${esc(t("dash.expNov"))}</div><div class="stat-value">${yen(exp)}</div></div>
      <div class="card"><div class="stat-label">${esc(t("dash.saveRate"))}</div><div class="stat-value">${pct((inc-exp)/inc*100)}</div></div>
    </div>
    <section class="card"><div class="section-heading"><h3>${esc(t("dash.catNov"))}</h3><span class="muted tiny">${esc(t("dash.catTotal",{amt:yen(catTotal)}))}</span></div>${D.categories.map(c=>`<div class="catbar"><span>${esc(dlabel("category",c.name))}</span><b>${yen(c.amt)}</b><i><u style="width:${(c.amt/D.categories[0].amt*100).toFixed(0)}%"></u></i></div>`).join("")}<div style="height:8px"></div></section>
  </div><div>
    <section class="card"><div class="section-heading"><h3>${esc(t("dash.recent"))}</h3><span class="muted tiny">${esc(t("dash.fictionalTx"))}</span></div><div class="rows">${D.txs.map(tx=>`<div><span>${esc(dlabel("tx",tx.t))}</span><b class="${tx.a>0?"up":""}">${tx.a>0?"+":""}${yen(tx.a)}</b><small>${tx.d.replace("-",".")} · ${esc(dlabel("category",tx.c))}</small></div>`).join("")}</div></section>
    <a class="card" href="#trading" style="display:block;color:inherit"><div class="section-heading"><h3>${esc(t("dash.tradingPnl"))}</h3><span class="muted tiny">${esc(t("dash.more"))}</span></div><div class="stat-value up" style="font-size:26px">${usd(T.net,{sign:true})}</div><p class="tiny muted" style="padding:4px 0 10px">${esc(t("dash.tradingSub",{yen:yen(T.net*D.usdJpy),n:P.length}))}</p></a>
  </div></div>`;
}

function accountsView(){
  const groups=[...new Set(D.accounts.map(a=>a.group))];
  const nw=accTotal();
  return `<section class="card kpi"><div class="kpi-label">${esc(t("acc.total"))}</div><div class="kpi-value">${yen(nw)}</div><div class="kpi-sub">${esc(t("acc.sub",{n:D.accounts.length}))}</div></section>`+
  groups.map(g=>`<div class="group-title">${esc(dlabel("group",g))}</div><div class="account-grid">${D.accounts.filter(a=>a.group===g).map(a=>`<div class="account-card"><span class="tag">${esc(dlabel("group",a.group))}</span><h4>${esc(dlabel("accountName",a.name))}</h4><div class="bal">${a.cur==="USD"?usd(a.balance):yen(a.balance)}</div><small>${a.cur==="USD"?esc(t("acc.aboutYen",{yen:yen(a.balance*D.usdJpy)})):""}${esc(dlabel("accountSub",a.sub))}</small></div>`).join("")}</div>`).join("");
}

function reportsView(){
  const L=D.months.map(mLabel);
  const rows=D.months.map((m,i)=>[m,D.income[i],D.expense[i]]);
  return `<div class="grid-2"><div>
    <section class="card"><div class="section-heading"><h3>${esc(t("rep.incExp"))}</h3><span class="muted tiny">${esc(t("rep.last6"))}</span></div>${pairBars(D.income,D.expense,L)}<div style="height:6px"></div></section>
    <section class="card"><div class="section-heading"><h3>${esc(t("rep.monthlySave"))}</h3></div><div class="rows">${rows.map(([m,i,e])=>`<div><span>${esc(mFull(m))}${m==="2026-12"?esc(t("rep.inProgress")):""}</span><b class="${i-e>0?"up":""}">${(i-e>0?"+":"")+yen(i-e)}</b><small>${esc(t("rep.incExpLine",{inc:yen(i),exp:yen(e)}))}</small></div>`).join("")}</div></section>
  </div><div>
    <section class="card"><div class="section-heading"><h3>${esc(t("rep.catNov"))}</h3></div>${D.categories.map(c=>`<div class="catbar"><span>${esc(dlabel("category",c.name))} · ${pct(c.amt/catTotal*100)}</span><b>${yen(c.amt)}</b><i><u style="width:${(c.amt/catTotal*100*2.2).toFixed(0)}%"></u></i></div>`).join("")}<div style="height:8px"></div></section>
    <section class="card"><div class="section-heading"><h3>${esc(t("rep.netTrend"))}</h3></div>${lineChart(D.netWorth,L,{aria:t("dash.netWorthAria")})}<div style="height:6px"></div></section>
  </div></div>`;
}

function investSeg(on){
  return `<div class="seg" role="tablist"><a href="#investments" class="${on==="inv"?"on":""}" role="tab">${esc(t("inv.assets"))}</a><a href="#trading" class="${on==="tr"?"on":""}" role="tab">${esc(t("nav.trading"))}</a></div>`;
}
function investmentsView(){
  const tot=sum(D.holdings.map(h=>h.value));
  const gain=sum(D.holdings.map(h=>h.value-h.value/(1+h.ret/100)));
  return investSeg("inv")+`<div class="grid-2"><div>
    <section class="card kpi"><div class="kpi-label">${esc(t("inv.value"))}</div><div class="kpi-value">${yen(tot)}</div><div class="kpi-sub"><span class="up">▲ ${yen(gain)}</span> ${esc(t("inv.gain"))}</div></section>
    <section class="card"><div class="section-heading"><h3>${esc(t("inv.alloc"))}</h3></div><div class="donut-wrap">${donut(D.holdings.map(h=>({value:h.value,color:h.color})))}<div class="donut-legend">${D.holdings.map(h=>`<div><span><i style="background:${h.color}"></i>${esc(dlabel("holding",h.name))}</span><b>${pct(h.value/tot*100)}</b></div>`).join("")}</div></div><div style="height:10px"></div></section>
  </div><div>
    <section class="card"><div class="section-heading"><h3>${esc(t("inv.holdings"))}</h3><span class="muted tiny">${esc(t("inv.allFictional"))}</span></div><div class="rows">${D.holdings.map(h=>`<div><span>${esc(dlabel("holding",h.name))}</span><b>${yen(h.value)}</b><small>${esc(h.code)} · ${esc(t("inv.return"))} <span class="${tone(h.ret)}" style="font-size:11px">${h.ret>0?"+":""}${pct(h.ret)}</span></small></div>`).join("")}</div></section>
  </div></div>`;
}

function trHero(){
  const rate=D.usdJpy;
  return `<section class="card tr-hero">
    <div class="tr-hero-head"><span class="tr-kicker">${esc(t("tr.net"))}</span><span class="tr-period">${T.first.replace(/-/g,".")} – ${T.last.slice(5).replace("-",".")}</span></div>
    <div class="tr-net ${tone(T.net)}">${usd(T.net,{sign:true})}</div>
    <div class="tr-net-jpy">${esc(t("tr.aboutYen",{yen:yen(T.net*rate)}))} <span>${esc(t("tr.rate",{rate:rate.toFixed(2)}))}</span></div>
    <div class="tr-split">
      <div><small>${esc(t("tr.pnl"))}</small><b class="${tone(T.gross)}">${usd(T.gross,{sign:true})}</b></div>
      <div><small>${esc(t("tr.fee"))}</small><b>${usd(T.fee,{sign:true})}</b></div>
      <div><small>${esc(t("tr.funding"))}</small><b class="${tone(T.funding)}">${usd(T.funding,{sign:true})}</b><i>${esc(t("tr.fundingNote"))}</i></div>
    </div>
    <div class="tr-foot"><span>${esc(t("tr.balance"))} <b>${usd(T.balance)}</b></span><span>${esc(t("tr.deposits"))} <b class="up">${usd(T.deposits,{sign:true})}</b></span><span>${esc(t("tr.liq"))} <b>$0.00</b></span></div>
  </section>`;
}
function trCost(){
  const fundN=P.filter(p=>p.funding!==0).length;
  const card=(title,v,sub)=>`<section class="card tr-cost-card"><div class="tr-kicker">${esc(title)}</div><div class="tr-cost-usd ${tone(v)}">${usd(v,{sign:true})}</div><div class="tr-net-jpy">${esc(t("tr.aboutYen",{yen:yen(v*D.usdJpy)}))}</div><div class="tr-cost-sub">${esc(sub)}</div></section>`;
  return `<div class="tr-cost">${card(t("tr.feeTitle"),T.fee,t("tr.feeSub",{n:P.length,avg:usd(T.fee/P.length)}))}${card(t("tr.fundTitle"),T.funding,t("tr.fundSub",{n:fundN}))}</div>`;
}
function trMetrics(){
  const sy=p=>p.symbol;
  return `<section class="card tr-metrics">
    <div><small>${esc(t("tr.winRate"))}</small><b>${pct(T.winRate)}</b><em>${esc(t("tr.wl",{w:T.wins,l:T.losses}))}</em></div>
    <div><small>${esc(t("tr.ratio"))}</small><b>${T.ratio.toFixed(2)}</b><em>${esc(t("tr.avg",{w:usd(T.avgW,{sign:true}),l:usd(T.avgL,{sign:true})}))}</em></div>
    <div><small>${esc(t("tr.maxLoss"))}</small><b>${usd(T.maxL.realized,{sign:true})}</b><em>${esc(sy(T.maxL))}</em></div>
    <div><small>${esc(t("tr.maxWin"))}</small><b class="up">${usd(T.maxW.realized,{sign:true})}</b><em>${esc(sy(T.maxW))}</em></div>
  </section>`;
}
function trWarn(){
  if(!T.overLimit.length)return "";
  const w=T.overLimit[0];
  return `<button class="tr-warn" data-day="${w.date}"><span class="tr-warn-badge">-$150.00 ${esc(t("tr.over"))}</span><span>${esc(t("tr.warn",{n:T.overLimit.length,sym:w.symbol,amt:usd(w.realized,{sign:true})}))}</span><span class="tr-warn-go">${esc(t("tr.thatDay"))}</span></button>`;
}
function trTagStats(){
  return `<section class="card"><div class="section-heading"><h3>${esc(t("tr.tagWin"))}</h3><span class="muted tiny">${esc(t("tr.tagNote"))}</span></div><div class="tr-bars">${T.tags.map(row=>{const wr=row.w/row.n*100;return `<div class="tr-bar-row"><span class="tr-bar-label">${esc(dlabel("tag",row.tag))}</span><div class="tr-bar-track"><i style="width:${wr.toFixed(0)}%"></i></div><span class="tr-bar-value">${pct(wr)}<small>${esc(t("tr.nNet",{n:row.n}))}${usdS(row.net,true)}</small></span></div>`;}).join("")}</div></section>`;
}
function trMonthly(){
  const rows=T.monthly;const W=360,H=176,PL=8,PR=8,PT=24,PB=22;
  const vals=rows.map(m=>m.net),max=Math.max(0,...vals),min=Math.min(0,...vals),span=(max-min)||1,plot=H-PT-PB-14,zero=PT+plot*(max/span);
  const slot=(W-PL-PR)/rows.length,bw=Math.max(10,Math.min(34,slot*.58));
  const bars=rows.map((m,i)=>{const v=m.net,cx=PL+slot*(i+.5),hg=Math.abs(v)/span*plot,y=v>=0?zero-hg:zero,ly=v>=0?Math.max(PT-4,y-7):Math.min(H-PB-2,y+hg+11);
    return `<g class="tr-mb ${v>0?"is-up":"is-down"}"><rect x="${(cx-bw/2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(2,hg).toFixed(1)}" rx="3"/><text x="${cx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" class="tr-mb-val">${usdS(v,true)}</text><text x="${cx.toFixed(1)}" y="${H-8}" text-anchor="middle" class="chart-tick">${esc(mLabel(m.month))}</text></g>`;}).join("");
  const best=rows.reduce((a,b)=>b.net>a.net?b:a);
  return `<section class="card"><div class="section-heading"><h3>${esc(t("tr.monthly"))}</h3><span class="muted tiny">${esc(t("tr.monthlyLead",{n:rows.length}))}<b class="${tone(T.net)}">${usdS(T.net,true)}</b>${esc(t("tr.monthlyBest",{best:mLabel(best.month),amt:usdS(best.net,true)}))}</span></div>
  <svg viewBox="0 0 ${W} ${H}" class="chart tr-month-chart" role="img" aria-label="${esc(t("tr.monthlyAria"))}"><line x1="${PL}" y1="${zero.toFixed(1)}" x2="${W-PR}" y2="${zero.toFixed(1)}" class="chart-zero"/>${bars}</svg><div style="height:6px"></div></section>`;
}
function trCal(){
  ensureDay();
  const totals=dayTotals(),[y,mo]=TS.month.split("-").map(Number);
  const dim=new Date(Date.UTC(y,mo,0)).getUTCDate(),lead=new Date(Date.UTC(y,mo-1,1)).getUTCDay();
  const dows=[0,1,2,3,4,5,6].map(w=>`<i class="tr-cal-dow">${esc(t("dow."+w))}</i>`).join("");
  let cells="";for(let i=0;i<lead;i++)cells+='<span class="tr-cal-pad"></span>';
  let msum=0,mcnt=0;
  for(let d=1;d<=dim;d++){const date=`${TS.month}-${String(d).padStart(2,"0")}`,row=totals.get(date);if(row){msum+=row.net;mcnt+=row.count;}
    const aria=t("tr.dayAria",{m:mo,mon:monName(mo),d})+(row?" "+usdS(row.net,true):"");
    cells+=`<button class="tr-cal-day ${row?tone(row.net):"is-empty"} ${date===TS.day?"is-sel":""}" data-day="${date}" ${row?"":"tabindex='-1'"} aria-label="${esc(aria)}"><b>${d}</b>${row?`<i>${usdS(row.net,true)}</i>`:""}</button>`;}
  return `<section class="card"><div class="section-heading"><h3>${esc(t("tr.journal"))}</h3><span class="muted tiny">${esc(t("tr.nNet",{n:mcnt}))}<b class="${tone(msum)}">${usdS(msum,true)}</b></span></div>
  <div class="tr-cal-bar"><button class="tr-cal-nav" data-month="-1" aria-label="${esc(t("tr.prevMonth"))}">${icon("chevL")}</button><b>${esc(mFull(TS.month))}</b><button class="tr-cal-nav" data-month="1" aria-label="${esc(t("tr.nextMonth"))}">${icon("chevR")}</button></div>
  <div class="tr-cal-grid">${dows}${cells}</div></section>`;
}
function posRow(p,withDate){
  const cls=p.cls==="equity"?t("tr.equity"):p.cls==="spot"?t("tr.spot"):t("tr.coin");
  return `<div class="tr-day-row"><span class="tr-day-what"><span class="tr-sym"><b>${esc(p.symbol)}</b><i class="tr-dir ${p.dir}">${esc(p.dir==="short"?t("tr.short"):t("tr.long"))}</i><i class="tr-cls">${esc(cls)}</i></span><small>${withDate?p.date.slice(5).replace("-",".")+" ":""}${p.time} · ${esc(t("tr.feeLine",{amt:usd(p.fee,{sign:true})}))}</small><span class="tr-tags"><span class="tr-tag on">${esc(dlabel("tag",p.tag))}</span></span></span><b class="tr-amt ${tone(p.realized)}">${usd(p.realized,{sign:true})}</b></div>`;
}
function trDay(){
  if(!TS.day)return "";
  const list=P.filter(p=>p.date===TS.day),net=sum(list.map(p=>p.realized));
  const [y,mo,d]=TS.day.split("-").map(Number),wk=t("dow."+new Date(Date.UTC(y,mo-1,d)).getUTCDay());
  return `<section class="card"><div class="section-heading"><h3>${esc(t("tr.dayTitle",{m:mo,mon:monName(mo),d}))} <small class="muted" style="font-weight:500">${esc(t("tr.weekday",{w:wk}))}</small></h3><span class="muted tiny">${esc(t("tr.nNet",{n:list.length}))}<b class="${tone(net)}">${usd(net,{sign:true})}</b></span></div>${list.length?list.map(p=>posRow(p)).join(""):`<p class="tr-none">${esc(t("tr.noTrades"))}</p>`}</section>`;
}
function trList(){
  const f=TS.filter,all=P.slice().reverse().filter(p=>f==="all"||p.cls===f||(f==="long"&&p.dir==="long")||(f==="short"&&p.dir==="short"));
  const chip=(k,key)=>`<button class="tr-chip ${f===k?"on":""}" data-filter="${k}">${esc(t(key))}</button>`;
  return `<section class="card"><div class="section-heading"><h3>${esc(t("tr.positions"))}</h3><span class="muted tiny">${esc(t("tr.count",{n:all.length}))}</span></div>
  <div class="tr-chips">${chip("all","tr.all")}${chip("coin","tr.coin")}${chip("equity","tr.equity")}${chip("spot","tr.spot")}${chip("long","tr.long")}${chip("short","tr.short")}</div>
  ${all.slice(0,TS.shown).map(p=>posRow(p,true)).join("")}${all.length>TS.shown?`<button class="tr-more" data-more="1">${esc(t("tr.more",{n:all.length-TS.shown}))}</button>`:""}</section>`;
}
function tradingView(){
  return investSeg("tr")+`<div class="tr-wrap">${trHero()}${trCost()}${trMetrics()}${trWarn()}${trTagStats()}
  <div class="tr-board">${trMonthly()}${trCal()}</div>${trDay()}${trList()}
  <p class="note">${esc(t("tr.footnote"))}</p></div>`;
}

const FS={save:100000,rate:4,years:10};
function forecastCalc(){
  const base=accTotal(),m=FS.rate/100/12,vals=[],flat=[];
  for(let y=0;y<=FS.years;y++){const n=y*12;const fv=base*Math.pow(1+m,n)+FS.save*(m?((Math.pow(1+m,n)-1)/m):n);vals.push(fv);flat.push(base+FS.save*n);}
  return {vals,flat};
}
function forecastLabels(vals){
  return vals.map((_,i)=>i===0?t("fc.now"):(i%Math.ceil(FS.years/5)===0||i===FS.years?t("fc.yearTick",{n:i}):""));
}
function forecastView(){
  const c=forecastCalc(),last=c.vals[c.vals.length-1];
  return `<div class="grid-2"><div>
    <section class="card kpi"><div class="kpi-label" id="fc-title">${esc(t("fc.title",{n:FS.years}))}</div><div class="kpi-value" id="fc-total">${yen(last)}</div><div class="kpi-sub" id="fc-sub">${esc(t("fc.sub",{rate:FS.rate,save:yen(FS.save),flat:yen(c.flat[c.flat.length-1])}))}</div>
    <div id="fc-chart">${lineChart(c.vals,forecastLabels(c.vals),{extra:c.flat,h:170,aria:t("fc.aria")})}</div>
    <div class="legend"><span><i style="background:#3182F6"></i>${esc(t("fc.withReturn"))}</span><span><i style="background:#8B95A1"></i>${esc(t("fc.principal"))}</span></div></section>
  </div><div>
    <section class="card"><div class="section-heading"><h3>${esc(t("fc.assumptions"))}</h3><span class="muted tiny">${esc(t("fc.allFictional"))}</span></div>
      <div class="slider-row"><span>${esc(t("fc.monthlySave"))}</span><b id="v-save">${yen(FS.save)}</b><input type="range" id="s-save" min="0" max="300000" step="10000" value="${FS.save}" aria-label="${esc(t("fc.monthlySave"))}"></div>
      <div class="slider-row"><span>${esc(t("fc.annualReturn"))}</span><b id="v-rate">${FS.rate}%</b><input type="range" id="s-rate" min="0" max="10" step="0.5" value="${FS.rate}" aria-label="${esc(t("fc.annualReturn"))}"></div>
      <div class="slider-row"><span>${esc(t("fc.years"))}</span><b id="v-years">${esc(t("fc.yearsVal",{n:FS.years}))}</b><input type="range" id="s-years" min="1" max="30" step="1" value="${FS.years}" aria-label="${esc(t("fc.years"))}"></div>
    </section>
  </div></div>`;
}
function bindForecast(){
  const upd=()=>{
    FS.save=+$("#s-save").value;FS.rate=+$("#s-rate").value;FS.years=+$("#s-years").value;
    const c=forecastCalc(),last=c.vals[c.vals.length-1];
    $("#v-save").textContent=yen(FS.save);$("#v-rate").textContent=FS.rate+"%";$("#v-years").textContent=t("fc.yearsVal",{n:FS.years});
    $("#fc-total").textContent=yen(last);
    $("#fc-sub").textContent=t("fc.sub",{rate:FS.rate,save:yen(FS.save),flat:yen(c.flat[c.flat.length-1])});
    $("#fc-chart").innerHTML=lineChart(c.vals,forecastLabels(c.vals),{extra:c.flat,h:170,aria:t("fc.aria")});
    const title=$("#fc-title");if(title)title.textContent=t("fc.title",{n:FS.years});
  };
  ["#s-save","#s-rate","#s-years"].forEach(s=>$(s).addEventListener("input",upd));
}

function analysisView(){
  const inc=D.income[4],exp=D.expense[4],rate=(inc-exp)/inc*100;
  const item=(title,p)=>`<div class="insight"><span class="ic">${icon("bulb")}</span><div><b>${esc(title)}</b><p>${esc(p)}</p></div></div>`;
  return `<div class="grid-2"><div>
    <section class="card"><div class="section-heading"><h3>${esc(t("an.insights"))}</h3><span class="muted tiny">${esc(t("an.auto"))}</span></div>
      ${item(t("an.i1t"),t("an.i1p"))}
      ${item(t("an.i2t",{pct:pct((80000+15000)/exp*100)}),t("an.i2p"))}
      ${item(t("an.i3t",{pct:pct(rate)}),t("an.i3p"))}
    </section>
    <section class="card"><div class="section-heading"><h3>${esc(t("an.goals"))}</h3><span class="muted tiny">${esc(t("an.goalsNote"))}</span></div>
      <div class="rows"><div><span>${esc(t("an.emergency"))}</span><b>100%</b></div></div><div class="prog"><i style="width:100%"></i></div>
      <div class="rows" style="margin-top:10px"><div><span>${esc(t("an.travel"))}</span><b>60%</b></div></div><div class="prog"><i style="width:60%"></i></div><div style="height:12px"></div>
    </section>
  </div><div>
    <section class="card"><div class="section-heading"><h3>${esc(t("an.subs"))}</h3></div><div class="rows">
      <div><span>${esc(t("an.subA"))}</span><b>${yen(1500)}</b><small>${esc(t("an.subAwhen"))}</small></div>
      <div><span>${esc(t("an.subB"))}</span><b>${yen(1000)}</b><small>${esc(t("an.subBwhen"))}</small></div>
      <div><span>${esc(t("an.subC"))}</span><b>${yen(500)}</b><small>${esc(t("an.subCwhen"))}</small></div></div></section>
    <section class="card"><div class="section-heading"><h3>${esc(t("an.trend"))}</h3></div>${lineChart(D.expense,D.months.map(mLabel),{aria:t("an.trendAria")})}<p class="tiny muted" style="padding:2px 0 12px">${esc(t("an.decNote"))}</p></section>
  </div></div>`;
}

// ---------- 셸 · 라우팅 · 렌더 ----------
function langToggleHtml(where){
  return `<div class="lang-toggle lang-toggle-${where}" role="group" aria-label="${esc(t("langGroup"))}">
    <button type="button" data-setlang="ko" aria-pressed="${lang==="ko"}" class="${lang==="ko"?"on":""}">KO</button>
    <button type="button" data-setlang="en" aria-pressed="${lang==="en"}" class="${lang==="en"?"on":""}">EN</button>
  </div>`;
}
function applyShell(){
  document.documentElement.lang=lang==="en"?"en":"ko";
  const banner=$("#demo-banner-text");if(banner)banner.textContent=t("banner");
  const brandName=$("#brand-name");if(brandName)brandName.innerHTML=`${esc(t("brand"))}<small>${esc(t("brandSub"))}</small>`;
  const brand=$(".brand");if(brand)brand.setAttribute("aria-label",t("brandAria"));
  const note=$("#sidebar-note");if(note)note.textContent=t("sideNote");
  const pill=$("#data-pill");if(pill)pill.textContent=t("pill");
  const meta=document.querySelector('meta[name="description"]');if(meta)meta.setAttribute("content",t("metaDesc"));
  const sideHost=$("#lang-toggle-side");if(sideHost)sideHost.innerHTML=langToggleHtml("side");
  const barHost=$("#lang-toggle-bar");if(barHost)barHost.innerHTML=langToggleHtml("bar");
  const sideNav=$("#side-nav");if(sideNav)sideNav.setAttribute("aria-label",t("navMain"));
  const mobNav=$("#mobile-nav");if(mobNav)mobNav.setAttribute("aria-label",t("navMobile"));
}

const VIEWS={dashboard:dashboardView,accounts:accountsView,reports:reportsView,investments:investmentsView,trading:tradingView,forecast:forecastView,analysis:analysisView};
let page="dashboard";
function route(){const h=(location.hash||"#dashboard").slice(1).split("?")[0];page=VIEWS[h]?h:"dashboard";}
function render(keepScroll){
  applyShell();
  const pg=PAGE_IDS.find(p=>p.id===page);
  $("#side-nav").innerHTML=PAGE_IDS.map(p=>`<a class="nav-item ${p.sub?"sub":""} ${p.id===page?"active":""}" href="#${p.id}" ${p.id===page?'aria-current="page"':""}>${icon(p.ic)}<span>${esc(t(p.labelKey))}</span></a>`).join("");
  const mob=PAGE_IDS.filter(p=>!p.mobileHidden);
  $("#mobile-nav").innerHTML=mob.map(p=>`<a class="m-tab ${(p.id===page||(page==="trading"&&p.id==="investments"))?"active":""}" href="#${p.id}">${icon(p.ic)}<span>${esc(t(p.mKey))}</span></a>`).join("");
  $("#page-title").textContent=t(pg.labelKey);
  $("#mobile-title").textContent=page==="dashboard"?t("brand"):t(pg.labelKey);
  document.title=`${t(pg.labelKey)} · ${t("titleSuffix")}`;
  const y=window.scrollY;
  $("#content").innerHTML=VIEWS[page]();
  if(page==="forecast")bindForecast();
  if(keepScroll)window.scrollTo(0,y);
}
window.addEventListener("hashchange",()=>{route();render();window.scrollTo(0,0);});
document.addEventListener("click",e=>{
  const langBtn=e.target.closest("[data-setlang]");
  if(langBtn){const next=langBtn.dataset.setlang;if(next!==lang){writeLang(next);render(true);}return;}
  const el=e.target.closest("[data-day],[data-month],[data-filter],[data-more]");if(!el||page!=="trading")return;
  if(el.dataset.day){TS.day=el.dataset.day;TS.month=TS.day.slice(0,7);}
  else if(el.dataset.month){const [y,m]=TS.month.split("-").map(Number),d=new Date(Date.UTC(y,m-1+Number(el.dataset.month),1));TS.month=`${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}`;TS.day="";}
  else if(el.dataset.filter){TS.filter=el.dataset.filter;TS.shown=8;}
  else if(el.dataset.more){TS.shown+=10;}
  render(true);
});
lang=readLang();
route();render();
})();
