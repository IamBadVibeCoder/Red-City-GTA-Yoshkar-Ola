// Display references from selected public business gallery pages in a local,
// short-lived review window. Nothing from this script goes into game assets.
// The allow list is explicit. Never navigate automatically to OSM website tags.
import {chromium} from 'playwright'
import {writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
const pages={
  pawn:['https://nashlombard.ru/',/office|jpg|webp|store/],
  rifor:['https://lombardrifor.ru/',/office|jpg|webp|store/],
  ola:['https://olabank.ru/contacts',/office|jpg|webp|store/],
  marine:['https://nsmarine.ru/company/',/files|upload|stor|about|jpg|webp/],
  lodki:['https://lodkiyar.ru/torgovyjj-tsentr/',/files|upload|stor|about|jpg|webp/],
  vboat:['https://kazan.vboats.ru/about/',/files|upload|stor|about|jpg|webp/],
  lada:['https://lada-detail.ru/news/detal/otkrytie_novyh_firmennyh_roznichnyh_magazinov_lada_detal_v_gmoskve/',/upload|image|news|jpg|webp/],
  motors:['https://yoshkar-ola.motmotor.ru/about/',/image|upload|about|photo|store/],
  parts:['https://ae12.ru/spare-parts/index.html',/image|upload|about|photo|store|files|jpg|webp/],
  pills:['https://90apteka.ru/about',/image|upload|about|photo|store|files|jpg|webp/],
  apteka:['https://marifarm.ru/',/image|upload|about|photo|store|files|jpg|webp/],
  denis:['https://mariy-el.spravochnika.ru/org/id-163035',/upload|photo/],
  yola:['https://yola-agro.ru/yola-market/',/promo|market/],
  pvz:['https://www.ozon.ru/geo/yoshkar-ola-semenovka-s/1344939/',/photo|img|geo/],
  ozbrand:['https://brandlab.ozon.ru/pick_up',/pickup|photo|img|images/],
  bureau:["https://www.gtrkmariel.ru/news/news-list/na-privokzalnoy-ploshchadi-yoshkar-oly-otkryli-turistsko-informatsionnoe-byuro-/",/upload|files|images|media/],
  opening:["https://metr12.ru/telekanal-metr/news/35323-na-privokzalnoj-ploschadi-v-joshkar-ole-otkrylos-turistsko-informacionnoe-bjuro.html",/upload|files|images|media/],
  visitgift:["https://i-ola-visit.ru/articles/chem-zanyatsya/pokupki/suveniry/mariyskie-suveniry/",/upload|files|images|media/],
  montage:["https://www.marpravda.ru/news/gorod/u-zheleznodorozhnogo-vokzala-yoshkar-oly-vskore-otkroetsya-informatsionnyy-tsentr-dlya-turistov/",/upload|files|images|media/],
  bureau2:["https://www.marimedia.ru/news/tourism/item/184672/",/upload|files|images|media/],
  bus:['https://yovokzal.ru/o-kompanii/',/\/vz\d+-/],
  pod:['https://yoshkin.ru/podkogolnaya',/uploads/],
  truck:['https://ntyre12.ru/avtoservis',/full_/],
  tyre:['https://ntyre12.ru/shinomontazh',/full_/],
  shop:['https://ntyre12.ru/',/full_/],
  mall:['https://yoshkin.ru/yolka',/uploads/],
  market:['https://yoshkin.ru/eko-rynok',/uploads/],
}
const parcel=['yla8','yla43','yla6','yla44','yla42','jla4','yla45','yla3','yla5']
const delivery='https://gateway.cdek.ru/file-storage/web/object/office-photo/'
for(const code of parcel)pages[code]=['https://xn--80ahsabfbysbsk9ij2b.xn--p1ai/pvz/yoshkar-ola/'+code+'.html',/office-photo/]
const out=process.env.QA_DIR||'../red-city-qa/venues'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const context=await browser.newContext({locale:'ru-RU',viewport:{width:840,height:550}})
try{
 for(const key of process.argv.slice(2)){
  if(parcel.includes(key))await new Promise(r=>setTimeout(r,1400))
  const [url,pattern]=pages[key]
  const p=await context.newPage()
  const origin=new URL(url).origin
  try{
   await p.route('**/*',route=>{
     const u=new URL(route.request().url())
     return (u.origin===origin||u.href.startsWith(delivery))&&['document','image'].includes(route.request().resourceType())?route.continue():route.abort()
   })
   const r=await p.goto(url,{waitUntil:'domcontentloaded',timeout:15000})
   if(!r.ok()){console.log(key,r.status());continue}
   const title=await p.title()
   const items=await p.evaluate(([expr,delivery])=>{
     const photos=new Set()
     const regex=new RegExp(expr)
     const add=item=>{
       if(!item||!regex.test(item))return
       try{const u=new URL(item,location.href);if(u.origin===location.origin||u.href.startsWith(delivery))photos.add(u.href)}catch{}
     }
     for(const a of document.images)add(a.src)
     for(const m of document.documentElement.innerHTML.matchAll(/(["'( ])(\/[\w/.-]+\.(?:jpg|jpeg|webp))["') ]/gi))add(m[2])
     return [...photos].slice(0,20)
   },[pattern.source,delivery])
   writeFileSync(join(out,key+'.json'),JSON.stringify({title,url,items},null,1))
   console.log(key,items.length,title.slice(0,80))
   if(!items.length)continue
   await p.evaluate(async urls=>{
     document.documentElement.innerHTML='<head><style>body{display:grid;grid-template-columns:repeat(4,210px);background:#292c32;color:#fff;margin:0;font:14px Arial}img{width:208px;height:135px;object-fit:contain;display:block}figure{position:relative;margin:0}span{background:#121519dd;padding:2px;position:absolute;top:3px;left:2px}</style></head><body></body>'
     const imgs=[]
     for(const [j,src] of urls.entries()){
       const group=document.createElement('figure'),i=new Image(),label=document.createElement('span')
       i.src=src;label.textContent=j+1;group.append(i,label);document.body.append(group)
       imgs.push(i.decode().catch(()=>{}))
     }
     await Promise.race([Promise.all(imgs),new Promise(res=>setTimeout(res,12000))])
   },items)
   await p.screenshot({path:join(out,key+'-refs.jpg'),clip:{x:0,y:0,width:210*Math.min(4,items.length),height:135*Math.ceil(items.length/4)},quality:90})
  }catch(e){console.log(key,e.message.slice(0,110))}
  finally{await p.close()}
 }
}finally{await browser.close()}
