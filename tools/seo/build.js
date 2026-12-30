// Google-readable pages for شمسية: one plain HTML page per model, brand, category, city and company,
// plus sitemap.xml. Google cannot read the app's products (they load after the page opens and live
// behind #links), so these pages carry the same specs and dealer prices as real text.
// Usage: node tools/seo/build.js
//   env SITE=<url> to read the data from (default: the live site), OUT=<dir> (default: repo root)
// Needs Playwright with Chromium. Files are rewritten only when their content changes, so a daily
// run only commits what really changed. Pages that no longer exist are removed (see seo-pages.json).
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..');
const SITE=process.env.SITE||'https://xferidx.github.io/Shamsiastore/';
const OUT=process.env.OUT||ROOT;
const BASE='https://xferidx.github.io/Shamsiastore/';
const DIRS=['p','brand','c','city','co'];

(async()=>{
const b=await chromium.launch();const pg=await b.newPage();
await pg.goto(SITE+'?seo='+Date.now(),{waitUntil:'load',timeout:90000});
await pg.waitForFunction(()=>{try{return S.prods.length>5&&S.users.length>0}catch(e){return false}},null,{timeout:90000});await pg.waitForTimeout(1500);
const D=await pg.evaluate(()=>{S.lang='ar';
 const ms=x=>!x?0:x.toMillis?x.toMillis():x.seconds?x.seconds*1000:+new Date(x)||0;
 const city=o=>cityLbl(o).replace('🇮🇶 ','');
 const catOf=p=>p.cat;
 const num=x=>{const n=parseFloat(x);return isFinite(n)&&n>0?n:0};
 const tilesOf=p=>{const st=specTiles(p);return {tiles:st.html,table:specTable(p,st.used),key:specOf(p),kw:num(p.kw),kwh:num(p.kwh),volt:num(p.volt),watt:num(p.watt),kitKw:num(p.kitKw),evKw:num(p.evKw),evType:p.evType||''}};
 const libE=p=>(C.library||[]).find(e=>nrm(e.brand)==nrm(canB1(p.brand))&&(nrm(e.model)==nrm(p.model)||!!e.alias&&nrm(e.alias)==nrm(p.model)));
 const g={};S.prods.forEach(p=>{if(+p.price>0)(g[key(p)]=g[key(p)]||[]).push(p)});
 const models=[];
 for(const k in g){const ps=g[k].sort((a,b)=>a.price-b.price),best=ps.slice().sort((a,b)=>(!!b.verified+!!b.dsOk)-(!!a.verified+!!a.dsOk))[0],p=libFill(best),le=libE(p);
  models.push({k,brand:canB1(p.brand),model:p.model,set:pset(p),cat:catOf(p),...tilesOf(p),thumb:ps.find(x=>x.thumb)?.thumb||'',note:le&&le.note?le.note.ar:'',ds:p.datasheet||(le&&le.ds)||'',
   offers:ps.map(x=>{const o=own(x)||{};return {id:x.id,price:+x.price,price0:x.onSale?+x.price0:0,at:ms(x.priceAt||x.created),stock:lab(fOf(pset(x),'stock'),x.stock),dealer:o.name||'',oid:o.id||'',city:city(o),wa:o.whatsapp||o.phone?wa(o.whatsapp||o.phone):'',auth:!!o.authorized,warranty:x.warranty||''}})})}
 const have=new Set(Object.keys(g));
 libProds().forEach(e=>{const k=key(e);if(have.has(k))return;have.add(k);
  models.push({k,brand:canB1(e.brand),model:e.model,alias:e.alias||'',set:pset(e),cat:e.cat,...tilesOf(e),thumb:'',note:e.note?e.note.ar:'',ds:e.datasheet||'',offers:[]})});
 const cats=C.taxonomy.map(c=>({k:c.k,ar:c.ar,en:c.en,icon:c.icon}));
 const users=S.users.filter(u=>u.approved).map(u=>({id:u.id,name:u.name||'',role:u.role,roleAr:t(u.role),city:city(u),cities:coCities(u),address:u.address||'',wa:u.whatsapp||u.phone?wa(u.whatsapp||u.phone):'',phone:u.phone||'',auth:!!u.authorized,brands:u.brands||[],bio:u.bio||'',exp:u.exp||'',skills:(u.skills||[]).map(s=>{try{return typeof skLbl=='function'?skLbl(s):s}catch(e){return s}})}));
 return {models,cats,users,cities:C.cities,logos:C.brandLogos||{},dark:C.brandLogoDark||[]}});
await b.close();

const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('en-US');
const day=ms=>ms?new Date(ms).toISOString().slice(0,10):'';
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'x';
const catAr=k=>(D.cats.find(c=>c.k==k)||{ar:k}).ar;
const catIcon=k=>(D.cats.find(c=>c.k==k)||{icon:''}).icon;

// slugs for models (unique)
const used=new Set();
D.models.sort((a,b)=>b.offers.length-a.offers.length||a.brand.localeCompare(b.brand)||a.model.localeCompare(b.model));
for(const m of D.models){let s=slug(m.brand+'-'+m.model),x=s,i=2;while(used.has(x))x=s+'-'+i++;used.add(x);m.slug=x}
const brands={};for(const m of D.models){const k=slug(m.brand);(brands[k]=brands[k]||{name:m.brand,list:[]}).list.push(m)}
const priced=D.models.filter(m=>m.offers.length);

// brand logo (the real logo file from blogo/, or a styled wordmark when we have none)
const logo=(b,cls='')=>{const f=D.logos[b];return f?`<span class="bl${D.dark.includes(b)?' dk':''}${cls?' '+cls:''}"><img src="${BASE}blogo/${f}" alt="${esc(b)}" loading=lazy></span>`:`<span class="bl tx${cls?' '+cls:''}">${esc(b)}</span>`};
// the one number that matters, colour-coded: battery kWh green, inverter kW yellow, panel W blue, EV purple, kit orange
const nf=x=>+(+x).toFixed(2);
const badge=m=>{const k=m.set||m.cat;
 if(k=='battery'&&m.kwh)return `<span class="sb kwh">${nf(m.kwh)} kWh</span>${m.volt?`<span class="sb v">${nf(m.volt)} V</span>`:''}`;
 if(k=='inverter'&&m.kw)return `<span class="sb kw">${nf(m.kw)} kW</span>`;
 if(k=='panel'&&m.watt)return `<span class="sb w">${nf(m.watt)} W</span>`;
 if(k=='ev'&&m.evKw)return `<span class="sb ev">${nf(m.evKw)} kW</span>${m.evType?`<span class="sb v">${esc(String(m.evType).toUpperCase())}</span>`:''}`;
 if(k=='kit'&&m.kitKw)return `<span class="sb kit">${nf(m.kitKw)} kW</span>`;return ''};
// size buttons per category
const ZONES={inverter:[['≤ 5 kW',m=>m.kw<=5.5],['6–8 kW',m=>m.kw>5.5&&m.kw<=8.5],['10–12 kW',m=>m.kw>8.5&&m.kw<=13],['15–30 kW',m=>m.kw>13&&m.kw<=30],['50 kW +',m=>m.kw>30]],
 battery:[['≤ 5 kWh',m=>m.kwh<=6],['10 kWh',m=>m.kwh>6&&m.kwh<=12],['14–16 kWh',m=>m.kwh>12&&m.kwh<=17],['20–32 kWh',m=>m.kwh>17&&m.kwh<=33],['خزن كبير',m=>m.kwh>33]],
 panel:[['أقل من 550 W',m=>m.watt<550],['550–600 W',m=>m.watt>=550&&m.watt<=600],['أكثر من 600 W',m=>m.watt>600]],
 ev:[['≤ 7 kW',m=>m.evKw<=7.5],['11–22 kW',m=>m.evKw>7.5&&m.evKw<=22],['30 kW + (سريع)',m=>m.evKw>22]],
 kit:[['≤ 5 kW',m=>m.kitKw<=5.5],['6–10 kW',m=>m.kitKw>5.5&&m.kitKw<=10.5],['أكثر من 10 kW',m=>m.kitKw>10.5]]};
const zoneOf=m=>{const z=ZONES[m.set||m.cat];if(!z)return '';const i=z.findIndex(([,f])=>f(m));return i<0?'':(m.set||m.cat)+i};
const CATCLS={inverter:'kw',battery:'kwh',panel:'w',ev:'ev',kit:'kit'};
// the finder: category buttons, size buttons, brand logos, search; cards are filtered in the page
const CORD=['inverter','battery','panel','kit','ev','mount'],cio=k=>{const i=CORD.indexOf(k);return i<0?9:i};
const finder=(L,{cats=true,brandsRow=true}={})=>{const cs=D.cats.filter(c=>L.some(m=>m.cat==c.k)).sort((a,b)=>cio(a.k)-cio(b.k)),nb=b=>L.filter(m=>m.brand==b).length,bl=[...new Set(L.map(m=>m.brand))].sort((a,b)=>(D.logos[b]?1:0)-(D.logos[a]?1:0)||nb(b)-nb(a)||a.localeCompare(b));
 const CO=['inverter','battery','panel','kit','ev','mount'],ci=m=>{const i=CO.indexOf(m.cat);return i<0?9:i};
 const P=L.filter(m=>m.offers.length).sort((a,b)=>ci(a)-ci(b)||a.offers[0].price-b.offers[0].price),R0=L.filter(m=>!m.offers.length).sort((a,b)=>ci(a)-ci(b));
 const zoneBtns=cs.filter(c=>ZONES[c.k]).map(c=>`<div class=zr data-for=${c.k}${cats?' hidden':''}>${ZONES[c.k].map(([l,fn],i)=>{const n=L.filter(m=>m.cat==c.k&&fn(m)).length;return n?`<button class="zb ${CATCLS[c.k]||''}" data-z=${c.k}${i}>${esc(l)} <em>${n}</em></button>`:''}).join('')}</div>`).join('');
 return `<div class=fd><div class=fs><input type=search id=fq placeholder="ابحث: Deye 6، 16 kWh، LONGi…" aria-label="بحث"></div>
 ${cats?`<div class="tabs${cats=='big'?' big':''}">${['<button class="tb on" data-c=""><i>🔎</i>الكل <em>'+L.length+'</em></button>',...cs.map(c=>`<button class="tb ${CATCLS[c.k]||''}" data-c=${c.k}><i>${c.icon}</i>${esc(c.ar)} <em>${L.filter(m=>m.cat==c.k).length}</em></button>`)].join('')}</div>`:''}
 ${zoneBtns}${brandsRow?`<div class=lgs>${bl.map(b=>`<button class=lgb data-b="${slug(b)}" title="${esc(b)}">${logo(b)}</button>`).join('')}</div>`:''}
 <p class=mut id=fn></p></div>
 <h2 id=fh>الأسعار في العراق</h2><div class="grid fg">${P.map(card).join('')}${R0.map(m=>card(m,true)).join('')}</div>
 ${R0.length?`<p style="text-align:center"><button class="btn o" id=fmore>عرض كل الموديلات بالمواصفات (${R0.length})</button></p>`:''}<script src="${BASE}c/seo.js" defer></script>`};

// ---------- page shell ----------
const css=`*{box-sizing:border-box}body{margin:0;background:#0d1412;color:#dbe7e2;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif}
a{color:#5fe3a1}header{background:linear-gradient(135deg,#0b6b4f,#12a271);padding:10px 14px;display:flex;align-items:center;gap:10px;justify-content:space-between}
header .lg{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:800}header img{width:44px;height:44px;border-radius:50%;background:#fff}
header .app{background:#fff;color:#0b6b4f;border-radius:999px;padding:7px 14px;font-weight:800;text-decoration:none;font-size:14px;white-space:nowrap}
main{max-width:880px;margin:auto;padding:14px}.bc{font-size:13.5px;color:#9fb3aa}.bc a{color:#9fb3aa}h1{font-size:clamp(22px,5vw,30px);line-height:1.3;margin:8px 0 4px}
.sub{color:#9fb3aa;margin:0 0 12px}.ph{display:block;max-width:340px;width:100%;margin:10px auto;border-radius:16px;background:#fff}
.box{background:#16201c;border:1px solid #2f3d37;border-radius:16px;padding:14px;margin:14px 0}.low{font-size:20px;font-weight:800;color:#3ddc84}
table{width:100%;border-collapse:collapse;font-size:14.5px}td,th{border:1px solid #2f3d37;padding:8px;text-align:start;vertical-align:top}th{background:#1c2824;color:#c9d6d1}
.spx td:first-child{color:#9fb3aa;width:52%}.wa{display:inline-block;background:#1fa463;color:#fff;border-radius:999px;padding:5px 12px;text-decoration:none;font-weight:700;font-size:13.5px;margin:2px 0}
.btn{display:inline-block;background:#12a271;color:#fff;border-radius:12px;padding:10px 16px;text-decoration:none;font-weight:800;margin:4px 0}.btn.o{background:transparent;border:1px solid #3ddc84;color:#3ddc84}
.tag{display:inline-block;background:#173929;color:#adebd9;border-radius:999px;padding:1px 9px;font-size:12.5px}.mut{color:#9fb3aa;font-size:14px}s{color:#9fb3aa}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}.card{background:#16201c;border:1px solid #2f3d37;border-radius:14px;padding:12px;text-decoration:none;color:inherit;display:block}
.card b{display:block;color:#fff}.card .pr{color:#3ddc84;font-weight:800}.chips a{display:inline-block;margin:3px;padding:5px 11px;border-radius:999px;background:#1c2824;border:1px solid #2f3d37;color:#dbe7e2;text-decoration:none;font-size:14px}
.sph{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:14px 0 6px}@media(min-width:560px){.sph{grid-template-columns:repeat(3,minmax(0,1fr))}}
.spt{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:4px;padding:16px 8px 14px;border-radius:16px;min-height:124px;background:radial-gradient(120% 90% at 50% 0%,rgba(80,120,110,.22),transparent 60%),linear-gradient(170deg,#18221f,#0f1513);border:1px solid #33433d}
.spt svg{width:34px;height:34px;fill:none;stroke:#c9d6d1;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.spt b{font-size:clamp(21px,5.6vw,27px);line-height:1.1;font-weight:800;color:#3ddc84;direction:ltr;unicode-bidi:isolate}
.spt b.rtl{direction:rtl}.spt b small{font-size:.8em;color:#f1f5f3}.spt em{font-style:normal;font-size:13.5px;color:#d3ddd9}
ul.ml{columns:2 240px;padding-inline-start:18px;margin:6px 0}ul.ml li{margin:3px 0;break-inside:avoid}footer{max-width:880px;margin:20px auto;padding:14px;color:#9fb3aa;font-size:14px;border-top:1px solid #2f3d37}
main{max-width:1040px}.bl{display:inline-flex;align-items:center;justify-content:center;background:#fff;border-radius:10px;height:36px;min-width:74px;padding:4px 9px;flex:0 0 auto}
.bl img{max-height:26px;max-width:112px;display:block}.bl.dk{background:#1d2622}.bl.tx{color:#0d1412;font-weight:900;font-size:14px;letter-spacing:.3px;direction:ltr}
.bl.sm{height:30px;min-width:62px;padding:3px 7px}.bl.sm img{max-height:20px;max-width:92px}.bl.lg{height:54px;min-width:120px;padding:6px 14px}.bl.lg img{max-height:40px;max-width:170px}
.bl.xl{height:84px;min-width:200px;padding:10px 22px;border-radius:18px}.bl.xl img{max-height:62px;max-width:260px}.bl.xl.tx{font-size:28px}
.ph1{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0}
.sbs{display:flex;gap:5px;flex-wrap:wrap;margin:6px 0}.sb{display:inline-block;border-radius:999px;padding:2px 11px;font-weight:900;font-size:15px;direction:ltr;unicode-bidi:isolate;border:1px solid}
.sb.kwh{background:#0d3a26;color:#3ddc84;border-color:#1f8a57}.sb.kw{background:#3a2f06;color:#ffd34e;border-color:#b8901a}.sb.w{background:#0b2a40;color:#7cc8ff;border-color:#2a6f9e}
.sb.ev{background:#2b1940;color:#d2a8ff;border-color:#7a4fb0}.sb.kit{background:#3a1f10;color:#ffab6e;border-color:#a8572a}.sb.v{background:#1c2824;color:#c9d6d1;border-color:#2f3d37;font-weight:700;font-size:13px}
.card .ct{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px}.card b{font-size:15.5px;text-align:start}.card:hover{border-color:#3ddc84}
.cn{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}@media(min-width:700px){.cn{grid-template-columns:repeat(6,1fr)}}
.cnb{display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 6px;border-radius:16px;background:#16201c;border:2px solid #2f3d37;color:#fff;text-decoration:none;font-weight:800;font-size:14.5px;text-align:center}
.cnb i{font-style:normal;font-size:26px}.cnb.kw{border-color:#b8901a;background:#2a2309}.cnb.kwh{border-color:#1f8a57;background:#0f2c1f}.cnb.w{border-color:#2a6f9e;background:#0c2232}.cnb.ev{border-color:#7a4fb0;background:#221532}.cnb.kit{border-color:#a8572a;background:#2c190e}.cnb.on{box-shadow:0 0 0 3px #3ddc84}
.fd{position:sticky;top:0;z-index:5;background:rgba(13,20,18,.96);backdrop-filter:blur(6px);padding:10px 0 6px;margin:0 0 8px;border-bottom:1px solid #2f3d37}
.fs input{width:100%;font:inherit;font-size:16px;padding:11px 14px;border-radius:14px;border:1px solid #2f3d37;background:#16201c;color:#fff}
.tabs,.zr,.lgs{display:flex;gap:7px;overflow-x:auto;padding:8px 0 2px;scrollbar-width:thin}.zr[hidden]{display:none}
.tb,.zb,.lgb{flex:0 0 auto;font:inherit;cursor:pointer;border-radius:12px;border:1px solid #2f3d37;background:#16201c;color:#fff;font-weight:800;padding:8px 13px;font-size:14.5px;white-space:nowrap}
.tb i{font-style:normal;margin-inline-end:4px}.tb em,.zb em{font-style:normal;font-size:12px;opacity:.75;margin-inline-start:3px}.tb.on{background:#12a271;border-color:#3ddc84}
.tb.kw{border-color:#b8901a}.tb.kwh{border-color:#1f8a57}.tb.w{border-color:#2a6f9e}.tb.ev{border-color:#7a4fb0}.tb.kit{border-color:#a8572a}.tb.kw.on{background:#b8901a}.tb.w.on{background:#2a6f9e}.tb.ev.on{background:#7a4fb0}.tb.kit.on{background:#a8572a}
.zb{direction:ltr}.zb.kw{color:#ffd34e}.zb.kwh{color:#3ddc84}.zb.w{color:#7cc8ff}.zb.ev{color:#d2a8ff}.zb.kit{color:#ffab6e}.zb.on{background:#fff;color:#0d1412}
.lgb{padding:3px;background:transparent;border-color:transparent}.lgb.on{border-color:#3ddc84;box-shadow:0 0 0 2px #3ddc84}
.lgg{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:9px}.lgt{display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 6px;border-radius:14px;background:#16201c;border:1px solid #2f3d37;text-decoration:none;color:#9fb3aa;font-size:12.5px}.lgt .bl{width:100%}
.card[hidden],.btn[hidden]{display:none}
.tabs.big{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;overflow:visible}@media(min-width:700px){.tabs.big{grid-template-columns:repeat(7,1fr)}}
.tabs.big .tb{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;border-radius:16px;border-width:2px;white-space:normal;font-size:14px;line-height:1.25;text-align:center}
.tabs.big .tb i{font-size:24px;margin:0}.tabs.big .tb em{font-size:12px}
.tb.kw{background:#2a2309}.tb.kwh{background:#0f2c1f}.tb.w{background:#0c2232}.tb.ev{background:#221532}.tb.kit{background:#2c190e}.tb.kwh.on{background:#12a271}
.cn.sm{display:flex;overflow-x:auto;gap:7px}.cn.sm .cnb{flex:0 0 auto;flex-direction:row;padding:7px 12px;font-size:14px;border-width:1px;border-radius:12px}.cn.sm .cnb i{font-size:18px}
@media(max-width:699px){.fd{position:static;backdrop-filter:none}}`;
const page=({path:pp,title,desc,h1,crumbs,body,img,ld})=>{const url=BASE+pp;return `<!doctype html>
<html lang=ar dir=rtl><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name=description content="${esc(desc)}"><link rel=canonical href="${url}">
<meta property=og:type content=website><meta property=og:site_name content="شمسية Shamsia Store"><meta property=og:title content="${esc(title)}"><meta property=og:description content="${esc(desc)}"><meta property=og:url content="${url}"><meta property=og:image content="${img?url+img:BASE+'og-banner.jpg'}"><meta property=og:locale content=ar_IQ>
<link rel=icon href="${BASE}favicon.png"><link rel=stylesheet href="${BASE}c/seo.css">
${ld?`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>`:''}
</head><body><header><a class=lg href="${BASE}"><img src="${BASE}logo.webp" alt="شمسية" width=44 height=44>سوق الطاقة الشمسية في العراق</a><a class=app href="${BASE}">افتح المتجر</a></header>
<main><nav class=bc><a href="${BASE}">شمسية</a>${(crumbs||[]).map(([t,u])=>` › ${u?`<a href="${BASE+u}">${esc(t)}</a>`:esc(t)}`).join('')}</nav><h1>${esc(h1)}</h1>${body}</main>
<footer>شمسية: سوق الطاقة الشمسية في العراق. قارن أسعار التجار، احسب منظومتك بالأمبير مجاناً، وتواصل مع التاجر مباشرة.<br>
<a href="${BASE}#calculator">الحاسبة</a> · <a href="${BASE}#products">كل المنتجات</a> · <a href="${BASE}c/">دليل المنتجات</a> · <a href="${BASE}#directory">التجار</a> · <a href="${BASE}#installers">الفنيون</a> · <a href="${BASE}#register">سجّل شركتك مجاناً</a></footer></body></html>
`};
const card=(m,lib)=>{lib=lib===true;return `<a class="card${lib?' lib':''}"${lib?' hidden':''} href="${BASE}p/${m.slug}/" data-c=${m.cat} data-z="${zoneOf(m)}" data-b="${slug(m.brand)}" data-q="${esc((m.brand+' '+m.model+' '+(m.alias||'')+' '+catAr(m.cat)+' '+(m.kw?m.kw+'kw ':'')+(m.kwh?m.kwh+'kwh ':'')+(m.watt?m.watt+'w':'')).toLowerCase())}"><div class=ct>${logo(m.brand,'sm')}<span class=mut>${catIcon(m.cat)} ${esc(catAr(m.cat))}</span></div><b dir=ltr>${esc(m.model)}</b><div class=sbs>${badge(m)}</div>${m.offers.length?`<span class=pr>من ${fmt(m.offers[0].price)} دينار</span> <span class=mut>· ${m.offers.length} ${m.offers.length>1?'عروض':'عرض'}</span>`:'<span class=mut>مواصفات وورقة البيانات</span>'}</a>`};
const lastAt=m=>Math.max(0,...m.offers.map(o=>o.at));

const catNav=cur=>`<nav class="cn sm">${D.cats.filter(c=>D.models.some(m=>m.cat==c.k)).sort((a,b)=>cio(a.k)-cio(b.k)).map(c=>`<a class="cnb ${CATCLS[c.k]||''}${c.k==cur?' on':''}" href="${BASE}c/${c.k}/"><i>${c.icon}</i><span>${esc(c.ar)}</span></a>`).join('')}</nav>`;
// ---------- build ----------
const files={};// path -> content (string or Buffer)
const sm=[];const add=(p,c,lm)=>{files[p]=c;if(p.endsWith('index.html'))sm.push([p.replace(/index\.html$/,''),lm])};
files['c/seo.css']=css;files['c/seo.js']=fs.readFileSync(path.join(__dirname,'finder.js'),'utf8');

for(const m of D.models){const P='p/'+m.slug+'/',name=m.brand+' '+m.model,low=m.offers[0],cities=[...new Set(m.offers.map(o=>o.city).filter(Boolean))];
 let img='';if(m.thumb&&/^data:image\/(jpeg|png|webp);base64,/.test(m.thumb)){const ext=m.thumb.match(/^data:image\/(\w+)/)[1].replace('jpeg','jpg');img='photo.'+ext;files[P+img]=Buffer.from(m.thumb.split(',')[1],'base64')}
 const spec=m.key?m.key.replace(/^\S+\s/,''):'';
 const title=m.offers.length?`${name} — السعر في العراق ${m.offers.length>1?`من ${m.offers.length} تجار`:'من تاجر واحد'} | شمسية`:`${name} — المواصفات الكاملة | شمسية`;
 const desc=m.offers.length?`${catAr(m.cat)} ${name}${spec?' '+spec:''}. أقل سعر ${fmt(low.price)} دينار${cities[0]?' في '+cities[0]:''}. ${m.offers.length>1?`قارن أسعار ${m.offers.length} تجار`:'شاهد السعر'} وتواصل عبر واتساب.`:`مواصفات ${name}${spec?' ('+spec+')':''} من ورقة البيانات الرسمية: ${String(m.note||catAr(m.cat)).slice(0,110)}`;
 const offers=m.offers.length?`<section class=box><div class=low>أقل سعر: ${fmt(low.price)} دينار عراقي</div><p class=mut>${m.offers.length} ${m.offers.length>1?'عروض من تجار':'عرض من تاجر'} على شمسية${cities.length?' · '+cities.map(esc).join('، '):''}</p>
 <table><tr><th>التاجر</th><th>السعر (دينار)</th><th>التواصل</th></tr>${m.offers.map(o=>`<tr><td><a href="${BASE}co/${o.oid}/">${esc(o.dealer)}</a>${o.auth?' <span class=tag>موزّع معتمد</span>':''}<br><span class=mut>${esc(o.city)} · <bdi>${esc(o.stock)}</bdi>${o.warranty?` · ضمان ${esc(o.warranty)} سنة`:''}</span></td><td><b>${fmt(o.price)}</b>${o.price0?`<br><s>${fmt(o.price0)}</s>`:''}<br><span class=mut>حُدّث <bdi dir=ltr>${day(o.at)}</bdi></span></td><td>${o.wa?`<a class=wa href="${o.wa}" rel=nofollow>واتساب</a><br>`:''}<a href="${BASE}#p-${o.id}">في المتجر</a></td></tr>`).join('')}</table></section>`
 :`<section class=box><b>لا يوجد سعر من التجار لهذا الموديل بعد.</b><p class=mut>تبيع ${esc(name)}؟ أضفه مجاناً ليظهر سعرك هنا لكل العراق.</p><a class=btn href="${BASE}#register">سجّل شركتك مجاناً</a> <a class="btn o" href="${BASE}#products">تصفّح المنتجات المتوفرة</a></section>`;
 const related=(brands[slug(m.brand)].list.filter(x=>x!==m&&x.cat==m.cat).sort((a,b)=>b.offers.length-a.offers.length)).slice(0,6);
 const body=`<div class=ph1><a href="${BASE}brand/${slug(m.brand)}/">${logo(m.brand,'lg')}</a><div class=sbs>${badge(m)}</div></div><p class=sub>${catIcon(m.cat)} ${esc(catAr(m.cat))}${spec?' · <bdi dir=ltr>'+esc(spec)+'</bdi>':''}${m.alias?' · <bdi dir=ltr>'+esc(m.alias)+'</bdi>':''}</p>${img?`<img class=ph src="${img}" alt="${esc(name)}" width=340 height=340>`:''}${offers}
 ${m.tiles}${m.table}${m.note?`<section class=box><b>ملخص ورقة البيانات</b><p>${esc(m.note)}</p>${m.ds?`<a href="${esc(m.ds)}" rel="nofollow noopener" target=_blank>📄 ورقة البيانات الرسمية (PDF)</a>`:''}</section>`:m.ds?`<p><a href="${esc(m.ds)}" rel="nofollow noopener" target=_blank>📄 ورقة البيانات الرسمية (PDF)</a></p>`:''}
 <p><a class=btn href="${BASE}#calculator">احسب منظومتك بالأمبير مجاناً</a></p>${related.length?`<h2>موديلات ${esc(m.brand)} أخرى</h2><div class=grid>${related.map(card).join('')}</div>`:''}`;
 const ld=m.offers.length?{"@context":"https://schema.org","@type":"Product",name,brand:{"@type":"Brand",name:m.brand},category:catAr(m.cat),...(img?{image:BASE+P+img}:{}),description:desc,
  offers:{"@type":"AggregateOffer",priceCurrency:"IQD",lowPrice:low.price,highPrice:m.offers[m.offers.length-1].price,offerCount:m.offers.length}}:null;
 add(P+'index.html',page({path:P,title,desc,h1:name,crumbs:[[catAr(m.cat),'c/'+m.cat+'/'],[m.brand,'brand/'+slug(m.brand)+'/']],body,img,ld}),lastAt(m))}

for(const [k,B] of Object.entries(brands)){const P='brand/'+k+'/',L=B.list.slice().sort((a,b)=>b.offers.length-a.offers.length||a.model.localeCompare(b.model)),n=L.filter(m=>m.offers.length).length,byCat={};
 L.forEach(m=>(byCat[m.cat]=byCat[m.cat]||[]).push(m));
 const body=`<div class=ph1>${logo(B.name,'xl')}</div><p class=sub>${L.length} موديل من ${esc(B.name)}${n?`، منها ${n} بأسعار تجار في العراق`:''}.</p>${finder(L,{cats:Object.keys(byCat).length>1,brandsRow:false})}`;
 add(P+'index.html',page({path:P,title:`${B.name} في العراق — الأسعار والمواصفات | شمسية`,desc:`كل موديلات ${B.name} على شمسية: ${L.length} موديل${n?`، ${n} منها بأسعار تجار في العراق`:''}. قارن الأسعار والمواصفات وتواصل مع التاجر.`,h1:`${B.name} في العراق`,crumbs:[['الماركات','c/']],body}),Math.max(0,...L.map(lastAt)))}

for(const c of D.cats){const L=D.models.filter(m=>m.cat==c.k);if(!L.length)continue;const P='c/'+c.k+'/',pr=L.filter(m=>m.offers.length).sort((a,b)=>a.offers[0].price-b.offers[0].price),rest=L.filter(m=>!m.offers.length);
 const bl=[...new Set(L.map(m=>m.brand))].sort();
 const body=`<p class=sub>${pr.length} موديل بأسعار تجار و${rest.length} موديل بالمواصفات الكاملة. اختر الحجم أو الماركة:</p>${catNav(c.k)}${finder(L,{cats:false})}`;
 add(P+'index.html',page({path:P,title:`${c.ar} — الأسعار في العراق اليوم | شمسية`,desc:`أسعار ${c.ar} في العراق من التجار، و${L.length} موديل بالمواصفات: ${bl.slice(0,6).join('، ')}. قارن وتواصل مع التاجر مباشرة.`,h1:`${c.icon} ${c.ar} في العراق`,crumbs:[['دليل المنتجات','c/']],body}),Math.max(0,...L.map(lastAt)))}

const uCard=u=>`<div class=card><b>${esc(u.name)}</b><span class=tag>${esc(u.roleAr)}</span>${u.auth?' <span class=tag>موزّع معتمد</span>':''}<br><span class=mut>${esc(u.city)}${u.address?' · '+esc(u.address):''}</span><br>${u.role!='installer'?`<a href="${BASE}co/${u.id}/">صفحة الشركة</a> · `:''}${u.wa?`<a class=wa href="${u.wa}" rel=nofollow>واتساب</a>`:''}</div>`;
for(const [id,ar] of D.cities.map(c=>[c[0],c[1]])){const L=D.users.filter(u=>u.cities.includes(id));if(!L.length)continue;const P='city/'+slug(id)+'/',co=L.filter(u=>u.role!='installer'),ins=L.filter(u=>u.role=='installer');
 const body=`<p class=sub>${co.length} تاجر ومكتب و${ins.length} فني تركيب في ${esc(ar)}. يخدم كل العراق أيضاً تجار آخرون على شمسية.</p>${co.length?`<h2>تجار ومكاتب الطاقة الشمسية في ${esc(ar)}</h2><div class=grid>${co.map(uCard).join('')}</div>`:''}${ins.length?`<h2>فنيو تركيب الطاقة الشمسية في ${esc(ar)}</h2><div class=grid>${ins.map(uCard).join('')}</div><p><a href="${BASE}#installers">كل الفنيين مرتّبين حسب التقييم</a></p>`:''}`;
 add(P+'index.html',page({path:P,title:`الطاقة الشمسية في ${ar} — تجار وفنيون | شمسية`,desc:`تجار ومكاتب وفنيو تركيب الطاقة الشمسية في ${ar}: ${L.slice(0,4).map(u=>u.name).join('، ')}. قارن الأسعار وتواصل عبر واتساب.`,h1:`الطاقة الشمسية في ${ar}`,crumbs:[['المدن','c/']],body}),0)}

for(const u of D.users.filter(u=>u.role!='installer')){const P='co/'+u.id+'/',L=priced.filter(m=>m.offers.some(o=>o.oid==u.id));
 const body=`<p class=sub><span class=tag>${esc(u.roleAr)}</span>${u.auth?' <span class=tag>موزّع معتمد</span>':''} · ${esc(u.city)}${u.address?' · '+esc(u.address):''}</p>${u.bio?`<p>${esc(u.bio)}</p>`:''}
 <p>${u.wa?`<a class=wa href="${u.wa}" rel=nofollow>واتساب</a> `:''}<a href="${BASE}#directory">في المتجر</a></p>${u.brands.length?`<p class=mut>الماركات: ${u.brands.map(esc).join('، ')}</p>`:''}
 ${L.length?`<h2>منتجات ${esc(u.name)} وأسعارها</h2><table><tr><th>المنتج</th><th>السعر (دينار)</th></tr>${L.map(m=>{const o=m.offers.find(o=>o.oid==u.id);return `<tr><td><a href="${BASE}p/${m.slug}/">${esc(m.brand)} ${esc(m.model)}</a><br><span class=mut>${esc(catAr(m.cat))}</span></td><td><b>${fmt(o.price)}</b><br><span class=mut>حُدّث <bdi dir=ltr>${day(o.at)}</bdi></span></td></tr>`}).join('')}</table>`:''}`;
 add(P+'index.html',page({path:P,title:`${u.name} — ${u.roleAr} طاقة شمسية في ${u.city} | شمسية`,desc:`${u.name}، ${u.roleAr} طاقة شمسية في ${u.city}${L.length?`: ${L.length} منتج بالأسعار`:''}. تواصل مباشرة عبر واتساب.`,h1:u.name,crumbs:[['التجار','c/']],body}),Math.max(0,...L.map(lastAt)))}

{// catalogue hub
 const body=`<p class=sub>${D.models.length} موديل، ${priced.length} منها بأسعار تجار في العراق. اضغط القسم ثم الحجم أو الماركة لتجد ما تحتاجه.</p>${finder(D.models,{cats:'big'})}
 <h2>الماركات</h2><div class=lgg>${Object.entries(brands).sort((a,b)=>(D.logos[b[1].name]?1:0)-(D.logos[a[1].name]?1:0)||b[1].list.length-a[1].list.length).map(([k,B])=>`<a class=lgt href="${BASE}brand/${k}/">${logo(B.name)}<small>${B.list.length} موديل</small></a>`).join('')}</div>
 <h2>المدن</h2><div class=chips>${D.cities.filter(c=>D.users.some(u=>u.cities.includes(c[0]))).map(c=>`<a href="${BASE}city/${slug(c[0])}/">${esc(c[1])}</a>`).join('')}</div>
 <h2>التجار والمكاتب</h2><div class=chips>${D.users.filter(u=>u.role!='installer').map(u=>`<a href="${BASE}co/${u.id}/">${esc(u.name)}</a>`).join('')}</div>
`;
 add('c/index.html',page({path:'c/',title:'دليل منتجات الطاقة الشمسية في العراق — ألواح وانفرترات وبطاريات | شمسية',desc:`دليل ${D.models.length} موديل طاقة شمسية في العراق: الأسعار من التجار والمواصفات الكاملة للألواح والانفرترات والبطاريات وشواحن السيارات.`,h1:'دليل منتجات الطاقة الشمسية في العراق',body}),Math.max(0,...priced.map(lastAt)))}

// sitemap
const sitemap=`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${BASE}</loc></url>
${sm.sort((a,b)=>a[0].localeCompare(b[0])).map(([p,lm])=>`<url><loc>${BASE+p}</loc>${lm?`<lastmod>${day(lm)}</lastmod>`:''}</url>`).join('\n')}
</urlset>
`;files['sitemap.xml']=sitemap;

// write only what changed; remove pages from the last run that are gone now
const man=path.join(OUT,'tools','seo','seo-pages.json');const old=fs.existsSync(man)?JSON.parse(fs.readFileSync(man,'utf8')):[];
let w=0,same=0,del=0;
for(const [p,c] of Object.entries(files)){const f=path.join(OUT,p);fs.mkdirSync(path.dirname(f),{recursive:true});const buf=Buffer.isBuffer(c)?c:Buffer.from(c);
 if(fs.existsSync(f)&&fs.readFileSync(f).equals(buf)){same++;continue}fs.writeFileSync(f,buf);w++}
const now=Object.keys(files).sort();
for(const p of old)if(!files[p]&&DIRS.some(d=>p.startsWith(d+'/'))){const f=path.join(OUT,p);if(fs.existsSync(f)){fs.unlinkSync(f);del++;const d=path.dirname(f);try{if(!fs.readdirSync(d).length)fs.rmdirSync(d)}catch(e){}}}
fs.writeFileSync(man,JSON.stringify(now,null,0)+'\n');
console.log(`pages: ${sm.length} (models ${D.models.length}, with prices ${priced.length}, brands ${Object.keys(brands).length}) · files written ${w}, unchanged ${same}, removed ${del}`);
})().catch(e=>{console.error(e);process.exit(1)});
