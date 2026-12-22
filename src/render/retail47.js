import {caption,doors,glint,steps,venueWall} from './venue-parts.js'
import {face,soffitLamp} from './academic-base.js'

const ivory=0xf5ebd6,stone=0xb6aaa0,coal=0x323234,gray=0x666569,bronze=0x663431,ruby=0xb23b3a
const glass=0x6a8a99,white=0xf5f2ee
const sides=[-1,1]
const signs={
  light:['Свет','#1c4868',3.65],rifor:['Ломбард','#63211e',3.9,'#ffec8c'],
  plus:['АптекаПлюс','#254379',4.38],ekona:['Аптека  Экона','#eef1e6',4.18,'#257138'],
  arcade:['СССР','#43251b',3.612,'#ffe381'],ples:['Плёс','#193470',4.001],
  coffee:['Доброланч','#a16e33',3.609,'#30211e'],cobalt:['Кобальт','#333640',3.144,'#ed5a44'],
  mechta:['Mechta Beauty','#ece1d9',3.645,'#64473a'],mint:['Мята','#efece8',3.119,'#2c7976'],
  esthetic:['Эстетик','#008987',3.614],baby:['Бэби-клуб','#3d9b66',3.65],
  wild:['Wildberries','#802877',3.191],diva:['Дива','#ddd3cb',3.16,'#3b2e31'],
  zven:['Звениговский','#b34954',3.998],red:['Красное&Белое','#b53233',4.943],
  yola:['Йола','#c4343c',3.462],meat:['Мясо','#ebebed',3.196,'#ae353c'],
  april:['Апрель','#e8eef2',3.901,'#235492'],laiver:['Лайвер','#39383a',4.396],
  parcel:['Ozon','#205589',3.056],simple:['Простая еда','#708043',3.813]
}
function brickwork(w,c,L,y,d,H){
  const n=Math.max(1,Math.round(L/3.2))
  for(let j=0;j<n;j++)face(w,c,L*(j+.5)/n,y,d,L/n+.002,H,0)
}
function plate(w,title,u,y,d,W,H,bg,ink='#fff'){
  w.box(coal,u,y,d-.049,W+.037,H+.034,.089)
  caption(w,u,y,d+.006,W,H,title,bg,ink)
}
function window(w,u,y,d,W,H,tile=23){
  w.rect(0x665854,u,y,d,W+.128,H+.121)
  face(w,0xfffcf6,u,y,d+.017,W,H,tile,1,Math.floor(u*17+y))
  if(w.detail)w.box(ivory,u,y-H*.5-.06,d+.052,W+.144,.088,.189)
}
function arcadeWindow(w,u,y,d,W,H,hue=ivory,tint=glass){
  const rise=.272
  w.arch(hue,u,y,d,W,H,rise)
  w.arch(tint,u,y+.063,d+.018,W-.149,H-.118,rise)
  w.rect(hue,u,y+H-.52,d+.046,W-.097,.059)
  w.rect(hue,u,y+H*.484,d+.05,.052,H-.136)
  if(W>2.42)for(const s of sides)w.rect(hue,u+s*W*.3,y+H*.465,d+.053,.049,H-.22)
  w.box(hue,u,y,d+.036,W+.111,.066,.153)
}
function palantaya(w,L,h){
  const plaster=0xe7d1aa,coral=0xbc7565,base=0xd4b2ad
  w.rect(plaster,L/2,h/2,.006,L,h+.026)
  w.rect(coral,L/2,1.608,.018,L,3.291)
  w.rect(base,L/2,.844,.033,L,1.711)
  const span=12.41,m=span*.5,y=h-.083
  w.box(ivory,L/2,3.294,.047,L+.08,.225,.392)
  w.box(ivory,L/2,y-.119,.066,L+.105,.202,.361)
  w.box(coral,m,1.631,.065,span,3.313,.205)
  w.box(base,m,.828,.087,span,1.712,.197)
  w.batch.quad(plaster,w.point(-.081,y,.18),w.point(span+.081,y,.18),
    w.point(m+.022,y+2.464,.18),w.point(m-.022,y+2.464,.18))
  w.box(ivory,m,y,.175,span+.27,.268,.458)
  for(const s of sides){
    const p=m+s*(m+.176)
    w.bar(ivory,[p,y+.148,.208],[m,y+2.505,.208],.154,6)
    w.bar(0x813932,[p,y+.268,.21],[m,y+2.657,.21],.101,6)
  }
  for(const u of [.631,4.386,8.094,11.839]){
    w.cylinder(ivory,u,3.409,.34,.316,h-3.758,.246,11)
    for(const v of [3.49,h-.33]){
      w.box(ivory,u,v,.32,.827,.191,.837)
      w.cylinder(0xdbcab8,u,v-.074,.317,.394,.153,.386,11)
    }
  }
  for(const u of [2.41,6.237,10.017,14.95,18.37,21.82,25.24,28.59,31.81,34.84]){
    for(const Y of [4.922,7.867])window(w,u,Y,.058,1.352,1.788,22+Math.floor(u)%4)
    if(u<13)continue
    if(Math.abs(u-15.23)<1.9||Math.abs(u-31.43)<1.82)continue
    arcadeWindow(w,u,.586,.082,1.67,2.025,ivory,0x3f4549)
    if(w.detail)w.box(0x91453b,u,.106,.307,1.883,.127,.507)
  }
  if(!w.detail)return
  for(const u of [2.289,10.452])arcadeWindow(w,u,.514,.221,1.748,1.889,0xdfc9bb,0x484742)
  for(let j=1;j<=6;j++)w.rect(0xe4c6bf,m,j*.416,.196,span,.021)
  for(let i=0;i<8;i++)for(const s of sides)
    w.box(ivory,6.237+s*.922,3.971+i*.273,.138,.316,.231,.211)
  for(const u of [12.452,25.94,35.703])w.cylinder(0xdfd5c8,u,.132,.209,.071,9.42,.071,7)
}
function boulevard(w,L){
  const brick=0xa96046
  brickwork(w,brick,L,1.833,.079,3.707)
  w.rect(0x484542,L/2,.165,.092,L,.391)
  const frames=[9.317,14.42,19.525,24.63,36.29,41.397,46.488,51.58,56.67,61.61]
  for(const u of frames){
    for(const s of sides){
      w.rect(ivory,u+2.111*s,1.771,.106,.357,2.644)
      w.rect(ivory,u+2.211*s,1.771,.106,.05,2.644)
    }
    arcadeWindow(w,u,.566,.124,3.775,2.498,coal,0x45535b)
    if(w.detail){
      glint(w,u,1.594,.149,3.656,1.919,0x8c9d9a)
      w.rect(coal,u,1.614,.208,.052,2.001)
      w.ring(ivory,u,2.741,.179,2.142,1.969,22,0,Math.PI,.231)
    }
  }
  for(const Y of [.384,3.155,3.591])w.rect(ivory,L*.5,Y,.109,L,.098)
}
function tradingRow(w,L,entries,mach){
  const ceiling=mach?3.335:3.294,body=mach?0xdabd89:0xb06c55
  if(mach)w.rect(body,L/2,1.661,.088,L,3.364)
  else brickwork(w,body,L,1.653,.086,3.321)
  w.rect(mach?0x656765:0x684943,L/2,.26,.097,L,.581)
  w.box(mach?0xceb37c:0x9d6450,L/2,ceiling,.086,L,.259,.367)
  w.box(0x70665c,L/2,ceiling+.149,.11,L,.054,.426)
  if(mach){
    w.rect(0xc8bcad,46.789,1.767,.107,16.689,3.177)
    w.box(0x275083,42.729,2.996,.164,9.255,.6,.098)
  }
  for(let j=0,x=1.768;x<L-1.11;x+=3.267,j++){
    if(entries.some(p=>Math.abs(p.u-x)<2.411))continue
    window(w,x,1.647,.122,1.783,mach?1.292:1.75,20+j%7)
    if(!mach)w.box(ivory,x,2.768,.157,2.627,.515,.169)
    if(!w.detail)continue
    if(!mach)for(let k=-3;k<=3;k++)w.rect(gray,x+k*.238,1.654,.21,.019,1.81)
    if(j%4===2){
      w.box(white,x+.337,2.462,.352,.718,.442,.396)
      w.ring(0x676567,x+.405,2.464,.556,.181,0,9)
      w.ring(white,x+.405,2.464,.56,.165,.139,9)
    }
  }
}
export function retailElevation47(g,b,e,i,detail){
  const w=venueWall(g,b,detail,e)
  if(b.id===659&&i===9){
    palantaya(w,e.length,b.h)
    return true
  }
  if(b.id===29801&&i===10)boulevard(w,e.length)
  if(b.id===29737&&i===48||(b.id===29657||b.id===29658)&&i===6){
    const entries=b.doors.map(d=>d.retail47).filter(q=>q?.i===i)
    tradingRow(w,e.length,entries,b.id===29737)
  }
}
export function retailBands47(b,i){
  if(b.id===29801&&i===10||b.id===29737&&i===48||(b.id===29657||b.id===29658)&&i===6)
    return [[0,100]]
  const limits=[]
  for(const d of b.doors){
    const f=d.retail47
    if(f?.i===i)limits.push([f.u-1.843,f.u+1.843])
  }
  return limits
}
function vaultedEntry(w,key,y){
  const parcel=key==='wb',meat=key==='butcher'
  if(parcel){
    doors(w,0,y,.211,1.491,2.189,ivory,glass)
    plate(w,'Wildberries',-2.418,2.844,.218,3.009,.357,'#913575')
  }else{
    w.arch(0x5d4140,0,y,.221,1.893,2.319,.379)
    w.box(0x42322b,0,y+1.017,.271,1.342,2.091,.127)
    w.box(0xdac6a0,.468,y+1.125,.39,.042,.431,.094)
  }
  if(key==='print'){
    plate(w,'Место печати',0,2.88,.27,3.351,.395,'#924b43')
    plate(w,'Бархатный сезон',-4.207,2.872,.266,4.23,.473,'#ece8df','#373251')
    plate(w,'Гарантия',3.367,2.878,.262,2.189,.391,'#eee8df','#864448')
    return
  }
  if(meat)plate(w,'Звениговский',3.263,2.85,.222,3.216,.398,'#aa4035')
  const shell=parcel?0x9f7756:0x513832
  for(let i=0;i<12;i++){
    const a=i/12*Math.PI,c=(i+1)/12*Math.PI
    const f=(t,d)=>w.point(1.134*Math.cos(t),2.656+.458*Math.sin(t),d)
    w.batch.quad(shell,f(a,.056),f(a,1.291),f(c,1.291),f(c,.056))
  }
  for(const s of sides)w.bar(coal,[s*1.12,2.079,.092],[s*1.12,2.641,1.214],.03)
}
export function retailEntry47(g,d){
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const {key}=d.retail47
  const p=d.stairs,y=p?.height||.068
  if(p)steps(w,0,p,p.count>=3,key==='baby'||key==='esthetic'?0x9b6558:stone)
  else w.box(0xb4a68f,0,.032,.499,2.473,.109,1.011)
  if(d.b.id===659)return vaultedEntry(w,key,y)
  const [title,bg,W,ink]=signs[key]
  const tall=p?.height>1.0,hood=tall?1.39:1.12
  const brand=key==='esthetic'?0x007e7b:key==='rifor'?0xe1b979:key==='red'?0xb12b2b:
    key==='mint'?0xd6d5d9:key==='baby'?0xf6f0dc:key==='light'?0x4f6e8c:key==='coffee'?0x453731:0xa59c90
  const cap=key==='rifor'?.681:key==='coffee'?.784:.593
  const top=y+2.262
  w.box(brand,0,y+1.103,.064,key==='red'?4.461:2.387,2.255,.287)
  if(key==='yola'||key==='zven'||key==='wild'){
    w.rect(key==='wild'?0x79777a:coal,0,y+1.053,.218,1.314,2.139)
    w.rect(0xe4e1d3,-.245,y+1.293,.226,.312,.369)
    w.box(0xd8c6a9,.503,y+1.124,.247,.037,.393,.084)
  }else doors(w,0,y,.211,1.761,2.156,key==='mint'?ivory:coal,glass)
  const outer=Math.min(W,3.649)
  w.box(brand,0,top,.557,outer,.137,hood)
  soffitLamp(w,0,top-.073,.808,.671,.153)
  if(tall||key==='rifor'||key==='ekona')for(const s of sides)
    w.box(brand,s*p.half,y+1.056,1.017,.117,2.221,.133)
  const signsAt=.576+.5*hood
  plate(w,title,0,top+cap*.5,signsAt,W,cap,bg,ink)
  if(key==='rifor'){
    plate(w,'Гастроном',-3.135,2.873,.292,2.408,.442,'#eee','#a34946')
    plate(w,'Бьюти Дэй',0,top+.913,signsAt+.017,3.459,.401,'#492d24')
  }
  if(key==='plus')plate(w,'Киви Фото',1.004,1.668,.344,.615,.79,'#eeaa23','#252321')
  if(key==='plus'||key==='ekona'||key==='april'){
    for(const s of [-1,1]){
      const x=s*(W*.5+.224)
      w.box(0x348e62,x,top+.329,signsAt+.093,.617,.219,.116)
      w.box(0x348e62,x,top+.329,signsAt+.095,.221,.617,.122)
    }
  }
}
