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
 const tilesOf=p=>{const st=specTiles(p);return {tiles:st.html,table:specTable(p,st.used),key:specOf(p)}};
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
 return {models,cats,users,cities:C.cities}});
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
ul.ml{columns:2 240px;padding-inline-start:18px;margin:6px 0}ul.ml li{margin:3px 0;break-inside:avoid}footer{max-width:880px;margin:20px auto;padding:14px;color:#9fb3aa;font-size:14px;border-top:1px solid #2f3d37}`;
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
const card=m=>`<a class=card href="${BASE}p/${m.slug}/"><b>${esc(m.brand)} ${esc(m.model)}</b><span class=mut>${esc(catAr(m.cat))}${m.key?' · <bdi dir=ltr>'+esc(m.key.replace(/^\S+\s/,''))+'</bdi>':''}</span><br>${m.offers.length?`<span class=pr>من ${fmt(m.offers[0].price)} دينار</span> <span class=mut>· ${m.offers.length} ${m.offers.length>1?'عروض':'عرض'}</span>`:'<span class=mut>مواصفات وورقة البيانات</span>'}</a>`;
const lastAt=m=>Math.max(0,...m.offers.map(o=>o.at));

// ---------- build ----------
const files={};// path -> content (string or Buffer)
const sm=[];const add=(p,c,lm)=>{files[p]=c;if(p.endsWith('index.html'))sm.push([p.replace(/index\.html$/,''),lm])};
files['c/seo.css']=css;

for(const m of D.models){const P='p/'+m.slug+'/',name=m.brand+' '+m.model,low=m.offers[0],cities=[...new Set(m.offers.map(o=>o.city).filter(Boolean))];
 let img='';if(m.thumb&&/^data:image\/(jpeg|png|webp);base64,/.test(m.thumb)){const ext=m.thumb.match(/^data:image\/(\w+)/)[1].replace('jpeg','jpg');img='photo.'+ext;files[P+img]=Buffer.from(m.thumb.split(',')[1],'base64')}
 const spec=m.key?m.key.replace(/^\S+\s/,''):'';
 const title=m.offers.length?`${name} — السعر في العراق ${m.offers.length>1?`من ${m.offers.length} تجار`:'من تاجر واحد'} | شمسية`:`${name} — المواصفات الكاملة | شمسية`;
 const desc=m.offers.length?`${catAr(m.cat)} ${name}${spec?' '+spec:''}. أقل سعر ${fmt(low.price)} دينار${cities[0]?' في '+cities[0]:''}. ${m.offers.length>1?`قارن أسعار ${m.offers.length} تجار`:'شاهد السعر'} وتواصل عبر واتساب.`:`مواصفات ${name}${spec?' ('+spec+')':''} من ورقة البيانات الرسمية: ${String(m.note||catAr(m.cat)).slice(0,110)}`;
 const offers=m.offers.length?`<section class=box><div class=low>أقل سعر: ${fmt(low.price)} دينار عراقي</div><p class=mut>${m.offers.length} ${m.offers.length>1?'عروض من تجار':'عرض من تاجر'} على شمسية${cities.length?' · '+cities.map(esc).join('، '):''}</p>
 <table><tr><th>التاجر</th><th>السعر (دينار)</th><th>التواصل</th></tr>${m.offers.map(o=>`<tr><td><a href="${BASE}co/${o.oid}/">${esc(o.dealer)}</a>${o.auth?' <span class=tag>موزّع معتمد</span>':''}<br><span class=mut>${esc(o.city)} · <bdi>${esc(o.stock)}</bdi>${o.warranty?` · ضمان ${esc(o.warranty)} سنة`:''}</span></td><td><b>${fmt(o.price)}</b>${o.price0?`<br><s>${fmt(o.price0)}</s>`:''}<br><span class=mut>حُدّث <bdi dir=ltr>${day(o.at)}</bdi></span></td><td>${o.wa?`<a class=wa href="${o.wa}" rel=nofollow>واتساب</a><br>`:''}<a href="${BASE}#p-${o.id}">في المتجر</a></td></tr>`).join('')}</table></section>`
 :`<section class=box><b>لا يوجد سعر من التجار لهذا الموديل بعد.</b><p class=mut>تبيع ${esc(name)}؟ أضفه مجاناً ليظهر سعرك هنا لكل العراق.</p><a class=btn href="${BASE}#register">سجّل شركتك مجاناً</a> <a class="btn o" href="${BASE}#products">تصفّح المنتجات المتوفرة</a></section>`;
 const related=(brands[slug(m.brand)].list.filter(x=>x!==m&&x.cat==m.cat).sort((a,b)=>b.offers.length-a.offers.length)).slice(0,6);
 const body=`<p class=sub>${catIcon(m.cat)} ${esc(catAr(m.cat))}${spec?' · <bdi dir=ltr>'+esc(spec)+'</bdi>':''}${m.alias?' · <bdi dir=ltr>'+esc(m.alias)+'</bdi>':''}</p>${img?`<img class=ph src="${img}" alt="${esc(name)}" width=340 height=340>`:''}${offers}
 ${m.tiles}${m.table}${m.note?`<section class=box><b>ملخص ورقة البيانات</b><p>${esc(m.note)}</p>${m.ds?`<a href="${esc(m.ds)}" rel="nofollow noopener" target=_blank>📄 ورقة البيانات الرسمية (PDF)</a>`:''}</section>`:m.ds?`<p><a href="${esc(m.ds)}" rel="nofollow noopener" target=_blank>📄 ورقة البيانات الرسمية (PDF)</a></p>`:''}
 <p><a class=btn href="${BASE}#calculator">احسب منظومتك بالأمبير مجاناً</a></p>${related.length?`<h2>موديلات ${esc(m.brand)} أخرى</h2><div class=grid>${related.map(card).join('')}</div>`:''}`;
 const ld=m.offers.length?{"@context":"https://schema.org","@type":"Product",name,brand:{"@type":"Brand",name:m.brand},category:catAr(m.cat),...(img?{image:BASE+P+img}:{}),description:desc,
  offers:{"@type":"AggregateOffer",priceCurrency:"IQD",lowPrice:low.price,highPrice:m.offers[m.offers.length-1].price,offerCount:m.offers.length}}:null;
 add(P+'index.html',page({path:P,title,desc,h1:name,crumbs:[[catAr(m.cat),'c/'+m.cat+'/'],[m.brand,'brand/'+slug(m.brand)+'/']],body,img,ld}),lastAt(m))}

for(const [k,B] of Object.entries(brands)){const P='brand/'+k+'/',L=B.list.slice().sort((a,b)=>b.offers.length-a.offers.length||a.model.localeCompare(b.model)),n=L.filter(m=>m.offers.length).length,byCat={};
 L.forEach(m=>(byCat[m.cat]=byCat[m.cat]||[]).push(m));
 const body=`<p class=sub>${L.length} موديل من ${esc(B.name)}${n?`، منها ${n} بأسعار تجار في العراق`:''}.</p>${Object.entries(byCat).map(([c,l])=>`<h2>${catIcon(c)} ${esc(catAr(c))}</h2><div class=grid>${l.map(card).join('')}</div>`).join('')}`;
 add(P+'index.html',page({path:P,title:`${B.name} في العراق — الأسعار والمواصفات | شمسية`,desc:`كل موديلات ${B.name} على شمسية: ${L.length} موديل${n?`، ${n} منها بأسعار تجار في العراق`:''}. قارن الأسعار والمواصفات وتواصل مع التاجر.`,h1:`${B.name} في العراق`,crumbs:[['الماركات','c/']],body}),Math.max(0,...L.map(lastAt)))}

for(const c of D.cats){const L=D.models.filter(m=>m.cat==c.k);if(!L.length)continue;const P='c/'+c.k+'/',pr=L.filter(m=>m.offers.length).sort((a,b)=>a.offers[0].price-b.offers[0].price),rest=L.filter(m=>!m.offers.length);
 const bl=[...new Set(L.map(m=>m.brand))].sort();
 const body=`<p class=sub>${pr.length} موديل بأسعار تجار و${rest.length} موديل بالمواصفات الكاملة.</p><div class=chips>${bl.map(x=>`<a href="${BASE}brand/${slug(x)}/">${esc(x)}</a>`).join('')}</div>
 ${pr.length?`<h2>الأسعار في العراق (من الأرخص)</h2><div class=grid>${pr.map(card).join('')}</div>`:''}${rest.length?`<h2>كل الموديلات بالمواصفات</h2><ul class=ml>${rest.map(m=>`<li><a href="${BASE}p/${m.slug}/">${esc(m.brand)} ${esc(m.model)}</a>${m.key?` <span class=mut><bdi dir=ltr>${esc(m.key.replace(/^\S+\s/,''))}</bdi></span>`:''}</li>`).join('')}</ul>`:''}`;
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
 const body=`<p class=sub>${D.models.length} موديل، ${priced.length} منها بأسعار تجار في العراق.</p><h2>الأقسام</h2><div class=chips>${D.cats.filter(c=>D.models.some(m=>m.cat==c.k)).map(c=>`<a href="${BASE}c/${c.k}/">${c.icon} ${esc(c.ar)}</a>`).join('')}</div>
 <h2>الماركات</h2><div class=chips>${Object.entries(brands).sort((a,b)=>b[1].list.length-a[1].list.length).map(([k,B])=>`<a href="${BASE}brand/${k}/">${esc(B.name)}</a>`).join('')}</div>
 <h2>المدن</h2><div class=chips>${D.cities.filter(c=>D.users.some(u=>u.cities.includes(c[0]))).map(c=>`<a href="${BASE}city/${slug(c[0])}/">${esc(c[1])}</a>`).join('')}</div>
 <h2>التجار والمكاتب</h2><div class=chips>${D.users.filter(u=>u.role!='installer').map(u=>`<a href="${BASE}co/${u.id}/">${esc(u.name)}</a>`).join('')}</div>
 <h2>أحدث الأسعار</h2><div class=grid>${priced.slice().sort((a,b)=>lastAt(b)-lastAt(a)).slice(0,24).map(card).join('')}</div>`;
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
