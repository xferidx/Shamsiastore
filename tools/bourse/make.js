// Daily "بورصة الطاقة الشمسية في العراق" price boards from the live site's listings.
// Usage: node tools/bourse/make.js            -> posts/bourse/YYYY-MM-DD-N.jpg (Baghdad date)
//   env SITE=<url> (default live site), OUT=<dir>, DATE_ISO=YYYY-MM-DD (override)
// Needs Playwright with Chromium. Packages (kits) are left out on purpose.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..');
const SITE=process.env.SITE||'https://xferidx.github.io/Shamsiastore/';
const OUT=process.env.OUT||path.join(ROOT,'posts','bourse');
const logo='data:image/webp;base64,'+fs.readFileSync(path.join(ROOT,'logo.webp')).toString('base64');
const MAXROWS=13;
const today=()=>{const f=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Baghdad',year:'numeric',month:'2-digit',day:'2-digit'});return process.env.DATE_ISO||f.format(new Date())};
const ISO=today();
const arDate=iso=>{const [y,m,d]=iso.split('-').map(Number);const wd=new Date(Date.UTC(y,m-1,d)).getUTCDay();
 const W=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],M=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
 return `${W[wd]} ${d} ${M[m-1]} ${y}`};
const DATE=arDate(ISO);
(async()=>{
const b=await chromium.launch();
// 1. read today's listings from the live site
const sp=await b.newPage();await sp.goto(SITE+'?bourse='+Date.now(),{waitUntil:'load',timeout:90000});
await sp.waitForFunction(()=>{try{return S.prods.length>5&&S.users.length>0}catch(e){return false}},null,{timeout:90000});await sp.waitForTimeout(1500);
const prods=await sp.evaluate(()=>S.prods.filter(x=>['inverter','battery','panel'].includes(x.cat)&&+x.price>0&&x.thumb).map(x=>{const o=own(x)||{};return {cat:x.cat,brand:x.brand,model:x.model,kw:+x.kw||0,kwh:+x.kwh||0,volt:x.volt,watt:+x.watt||0,phase:x.phase,price:+x.price,thumb:x.thumb,owner:o.name,city:cityLbl(o),warranty:x.warranty||null}}));
await sp.close();
if(prods.length<5)throw new Error('too few products: '+prods.length);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>Number(n).toLocaleString('en-US');
const ph=x=>/LP3|3P|3ph|-3-/i.test(x.model)?3:(x.phase||1);
const city=c=>String(c||'').replace('🇮🇶 ','');
const wy=w=>w?(w==1?'سنة':w==2?'سنتان':w<=10?w+' سنوات':w+' سنة'):'—';
const inv=prods.filter(x=>x.cat=='inverter'),bat=prods.filter(x=>x.cat=='battery'),pan=prods.filter(x=>x.cat=='panel');
const grp=(L,key,lab)=>{const m=new Map();L.forEach(x=>{const k=key(x);(m.get(k)||m.set(k,[]).get(k)).push(x)});return [...m.entries()].sort((a,b)=>a[0]-b[0]).map(([k,v])=>({k,lab:lab(k,v),rows:v.sort((a,b)=>a.price-b.price)}))};
const band=(B)=>L=>grp(L,x=>B.findIndex(b=>x.kw<=b[1]),(k)=>`<b dir=ltr>${B[k][0]}</b>`);
const kwhG=L=>grp(L,x=>x.kwh>=15.5&&x.kwh<16.5?16:Math.round(x.kwh*100)/100,(k,v)=>`<b dir=ltr>${k>=15.5&&k<16.5?16:k} kWh</b><small dir=ltr>${v[0].volt||51.2}V</small>`);

const kwG1=band([['حتى 6 kW',6],['6.6 kW',7]]),kwG2=band([['8 – 10 kW',10],['12 – 14 kW',14],['16 – 20 kW',20],['أكثر من 20 kW',1e9]]);
const DEFS=[
 {t:'انفرترات',chip:'5 – 6.6 kW',sub:'انفرترات منزلية من 5 إلى 6.6 كيلوواط · أحادي الطور ما لم يُذكر غير ذلك',g:kwG1(inv.filter(x=>x.kw<=7))},
 {t:'انفرترات',chip:'8 – 20 kW',sub:'انفرترات من 8 كيلوواط فأكثر · أحادي الطور ما لم يُذكر غير ذلك',g:kwG2(inv.filter(x=>x.kw>7))},
 {t:'بطاريات ليثيوم',chip:'16 kWh',sub:'بطاريات 51.2 فولت بسعة 16 كيلوواط ساعة',g:kwhG(bat.filter(x=>x.kwh>=15.5&&x.kwh<16.5))},
 {t:'بطاريات وألواح',chip:'سعات أخرى',sub:'بطاريات بسعات أخرى، وألواح شمسية',g:[...kwhG(bat.filter(x=>!(x.kwh>=15.5&&x.kwh<16.5))),...grp(pan,x=>x.watt,k=>`<b>ألواح <bdi dir=ltr>${k} W</bdi></b>`)]},
];
// split any page with more than MAXROWS rows, keeping group headings
const PAGES=[];for(const d of DEFS){let cur={...d,g:[]},n=0;for(const g of d.g){let rows=g.rows.slice();while(rows.length){const room=MAXROWS-n;if(room<=0){PAGES.push(cur);cur={...d,g:[]};n=0;continue}const take=rows.splice(0,room);cur.g.push({...g,rows:take,cont:g.rows.length!=take.length&&rows.length==0&&cur.g.length==0});n+=take.length}}if(cur.g.length)PAGES.push(cur)}
const N=PAGES.length;
const row=(x,cheap)=>`<div class="r${cheap?' ch':''}"><div class=im><img src="${x.thumb}"></div>
<div class=pm><span class=l1><b class=br>${esc(x.brand)}</b><span class=sz dir=ltr>${x.cat=='inverter'?x.kw+' kW':x.cat=='battery'?x.kwh+' kWh':x.watt+' W'}</span>${x.cat=='inverter'&&ph(x)==3?`<span class=tg>ثلاثي الطور</span>`:''}</span><span class=md dir=ltr>${esc(x.model)}</span></div>
<div class=of><b>${esc(x.owner)}</b><span>${esc(city(x.city))}</span></div>
<div class=wa>${wy(x.warranty)}</div>
<div class=pr>${cheap?'<i>أقل سعر</i>':''}<b dir=ltr>${fmt(x.price)}</b><span>د.ع</span></div></div>`;
const html=(p,i)=>{const rows=p.g.reduce((s,g)=>s+g.rows.length,0),hdrs=p.g.length;const avail=1196-352-hdrs*42-(hdrs)*10;const rh=Math.max(56,Math.min(118,Math.floor(avail/rows)));
return `<!doctype html><html lang=ar dir=rtl><head><meta charset=utf-8><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;700;800;900&display=block" rel=stylesheet><style>
*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;overflow:hidden;font-family:Cairo,sans-serif;color:#eef7f2;background:#04241b;position:relative}
.bg{position:absolute;inset:0;background:radial-gradient(900px 600px at 85% -10%,rgba(242,184,75,.22),transparent 60%),radial-gradient(800px 700px at -10% 110%,rgba(31,162,115,.25),transparent 60%),linear-gradient(180deg,#063a2b,#03231a)}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:54px 54px}
.w{position:relative;padding:40px 44px 0}
header{display:flex;align-items:center;gap:26px}
.lg{width:132px;height:132px;border-radius:30px;background:#fff;padding:8px;box-shadow:0 10px 30px rgba(0,0,0,.35);flex:none}.lg img{width:100%;height:100%;object-fit:contain}
.hd{flex:1}.ex{font-size:25px;font-weight:800;color:#f2b84b;letter-spacing:0}
.ttl{display:flex;align-items:center;gap:18px;margin-top:2px}.ttl h1{font-size:${p.t.length>12?64:74}px;line-height:1.1;font-weight:900}
.chip{background:#f2b84b;color:#06281e;font-weight:900;font-size:40px;padding:2px 22px;border-radius:18px;white-space:nowrap}
.sub{font-size:22px;color:#a9cfc0;font-weight:600;margin-top:2px}
.dt{margin-top:22px;display:flex;align-items:center;gap:12px;font-size:23px;font-weight:700;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:8px 18px;width:max-content}
.dt i{width:12px;height:12px;border-radius:50%;background:#3fe29d;box-shadow:0 0 0 5px rgba(63,226,157,.2)}
.th{display:grid;grid-template-columns:${rh}px 1fr 250px 100px 215px;gap:16px;padding:16px 16px 8px;font-size:18px;font-weight:700;color:#8fbfae}
.th span:last-child{text-align:left}
.gp{border-radius:20px;overflow:hidden;background:rgba(6,45,34,.85);border:1px solid rgba(126,240,193,.14);margin-bottom:10px}
.gh{display:flex;align-items:baseline;gap:10px;height:40px;padding:0 18px;background:linear-gradient(90deg,rgba(242,184,75,.0),rgba(242,184,75,.18));border-bottom:1px solid rgba(242,184,75,.25)}
.gh b{font-size:24px;font-weight:900;color:#f2b84b;line-height:40px}.gh small{font-size:16px;color:#d9c48f}
.r{display:grid;grid-template-columns:${rh-12}px 1fr 250px 100px 215px;gap:16px;align-items:center;height:${rh}px;padding:6px 16px;border-top:1px solid rgba(255,255,255,.06)}
.gh+.r{border-top:0}.r.ch{background:rgba(242,184,75,.09)}
.im{height:${rh-12}px;border-radius:12px;background:#fff;overflow:hidden}.im img{width:100%;height:100%;object-fit:contain}
.pm{display:flex;flex-direction:column;min-width:0;line-height:1.25}.br{font-size:${rh>80?27:23}px;font-weight:900}
.md{font-size:${rh>80?19:17}px;color:#cfe6dc;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right}
.l1{display:flex;align-items:center;gap:10px;white-space:nowrap}.sz{font-size:17px;font-weight:900;color:#06281e;background:#7ef0c1;border-radius:8px;padding:0 8px;line-height:24px}.tg{font-size:15px;color:#a9cfc0;font-weight:700}
.of{display:flex;flex-direction:column;line-height:1.3;min-width:0}.of b{font-size:${rh>80?20:17}px;font-weight:800;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.of span{font-size:16px;color:#8fbfae;font-weight:600}
.wa{font-size:19px;font-weight:800;text-align:center;color:#dbeee6}
.pr{display:flex;align-items:baseline;justify-content:flex-start;gap:8px;flex-wrap:wrap;position:relative}
.pr b{font-size:${rh>80?40:34}px;font-weight:900;letter-spacing:0;font-variant-numeric:tabular-nums;color:#fff}.r.ch .pr b{color:#ffd76a}
.pr span{font-size:18px;color:#f2b84b;font-weight:800}.pr i{position:absolute;top:-16px;right:0;font-style:normal;font-size:13px;font-weight:900;background:#3fe29d;color:#04251b;padding:0 10px;border-radius:99px;line-height:20px}
footer{position:absolute;left:0;right:0;bottom:0;height:104px;background:#021a13;border-top:3px solid #f2b84b;display:flex;align-items:center;justify-content:space-between;padding:0 44px}
footer .a b{font-size:28px;font-weight:900}footer .a b em{font-style:normal;color:#f2b84b}footer .a small{display:block;font-size:16px;color:#8fbfae;font-weight:600}
footer .u{direction:ltr;text-align:left;font-size:21px;font-weight:800;color:#dbeee6}footer .u small{display:block;font-size:15px;color:#8fbfae;font-weight:600;direction:rtl;text-align:left}
.pg{position:absolute;bottom:116px;left:44px;font-size:17px;font-weight:800;color:#8fbfae;direction:ltr}.note{position:absolute;bottom:116px;right:44px;font-size:16px;color:#8fbfae;font-weight:600}
</style></head><body><div class=bg></div><div class=grid></div><div class=w>
<header><div class=lg><img src="${logo}"></div><div class=hd><div class=ex>بورصة الطاقة الشمسية في العراق</div><div class=ttl><h1>${p.t}</h1><span class=chip dir=auto>${p.chip}</span></div><div class=sub>${p.sub}</div></div></header>
<div class=dt><i></i>أسعار يوم ${DATE}</div>
<div class=th><span></span><span>المنتج</span><span>المكتب / الشركة</span><span style="text-align:center">الكفالة</span><span>السعر</span></div>
${p.g.map(g=>`<div class=gp><div class=gh>${g.lab}</div>${g.rows.map((x,j)=>row(x,j==0&&g.rows.length>1)).join('')}</div>`).join('')}
</div><div class=note>الأسعار بالدينار العراقي من عروض التجار على الموقع، وقد تتغير — تأكد مع التاجر</div><div class=pg>${i+1} / ${N}</div>
<footer><div class=a><b>بورصة الطاقة الشمسية.. <em>أسعار العراق كل يوم</em></b><small>شمسية — سوق الطاقة الشمسية في العراق</small></div><div class=u>xferidx.github.io/Shamsiastore<small>قارن واطلب من التاجر مباشرة</small></div></footer></body></html>`};

fs.mkdirSync(OUT,{recursive:true});
const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});const files=[];
for(let i=0;i<N;i++){await p.setContent(html(PAGES[i],i),{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
 const bottom=await p.evaluate(()=>{const g=[...document.querySelectorAll('.gp')].pop();return g?Math.round(g.getBoundingClientRect().bottom):0});
 if(bottom>1200)console.warn('page',i+1,'content reaches',bottom,'px');
 const f=path.join(OUT,`${ISO}-${i+1}.jpg`);await p.screenshot({path:f,type:'jpeg',quality:90});files.push(f)}
// keep the last 14 days only
const keep=new Set();for(let k=0;k<14;k++){const d=new Date(ISO+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-k);keep.add(d.toISOString().slice(0,10))}
for(const f of fs.readdirSync(OUT))if(/^\d{4}-\d\d-\d\d-\d+\.jpg$/.test(f)&&!keep.has(f.slice(0,10)))fs.unlinkSync(path.join(OUT,f));
fs.writeFileSync(path.join(OUT,'latest.json'),JSON.stringify({date:ISO,dateAr:DATE,pages:N,files:files.map(f=>path.basename(f)),products:prods.length},null,1));
console.log(JSON.stringify({date:ISO,dateAr:DATE,pages:N,products:prods.length,files:files.map(f=>path.relative(ROOT,f))}));
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
