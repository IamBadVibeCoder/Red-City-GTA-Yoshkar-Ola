import {edge} from '../geo/blocks.js'
import {caption,doors,steps,venueWall} from './venue-parts.js'
import {entryFrame,equipment} from './arrival-parts.js'
import {glazing,texture} from './suburb-venues41.js'

const ivory=0xefe9dc,chrome=0xc4c5c2,ink=0x362d2c,brown=0x863e34,glass=0xa7bab9
const pair=[-1,1]
const names={
  max29:['МАКСАВИТ','#bb282c'],hardware29:['Smoke Line','#e4ded2','#8c342d'],lavash29:['Лаваш & мясо','#e4ded2','#863732'],
  ozon29:['OZON','#d1cec6','#39343e'],cdek29:['СДЭК','#efece0','#167440'],
  med29:['МЕДВЕДЕВСКОЕ','#ffca14','#241e19'],red29:['Красное & Белое','#e9e9e3','#bb242b'],
  vita29:['АПТЕКА • ВИТА','#d55125'],avo29:['ПРОДУКТЫ • АВОКАДО','#e5e0d9','#713931'],
  wb29:['WILDBERRIES','#ede7e5','#a7356d'],house29:['ДОМА ПЛЮС','#3b3a36','#f6d78e']
}

export function petrovaRow(g,b,e,i,detail){
  if(i!==0)return
  const w=venueWall(g,b,detail,e),L=e.length
  texture(w,L,4.25,0xbb5c46,0)
  w.rect(0x86524b,L*.5,.297,.042,L,.613)
  for(const height of [.764,1.912,3.126]){
    w.rect(0xd1a474,L*.5,height,.048,L,.136)
    if(detail)for(let j=0;j<L/.31;j++)w.rect(0xb78a63,(j+.5)*.31,height,.051,.011,.133)
  }
  w.box(0xd6ac91,L*.5,4.172,.081,L,.138,.187)
  w.box(0xd9a442,L*.5,3.695,.144,L,.072,.077)
  const faces=b.doors.filter(d=>d.petrovaShop).map(d=>d.petrovaShop.u).sort((a,b)=>a-b)
  let left=.437
  for(const u of [...faces,L+1.714]){
    const right=u-2.147,length=right-left,n=Math.max(0,Math.floor((length+.261)/2.462))
    for(let j=0;j<n;j++){
      const width=Math.min(2.162,length/n-.312)
      const x=left+length*(j+.5)/n
      glazing(w,x,1.694,.088,width,1.732,3,ivory,0x849292,8+j%3)
      if(detail&&j===0&&length>7)equipment(w,x,2.966,.089,.774)
    }
    left=u+2.147
  }
  if(detail)for(let j=0;j<20;j++)w.box(brown,L*(j+.5)/20,3.688,.101,.082,.241,.163)
}
export function frontage29(g,d,detail){
  const w=entryFrame(g,d,detail),{key}=d.petrovaShop
  const [name,bg,color]=names[key]
  const heavy=key==='house29',cdek=key==='cdek29'
  const tone=key==='med29'?0xf3cb24:heavy?ink:key==='vita29'||key==='max29'?0xb63324:0xb5b0ac
  const width=3.724
  w.rect(0x49332b,0,1.514,.137,2.262,3.082)
  glazing(w,0,2.579,.168,1.996,.529,3,ivory,glass)
  doors(w,0,0,.172,1.99,2.216,ivory,glass)
  for(const s of pair){
    const u=s*.498
    w.rect(ivory,u,.303,.227,.987,.589)
    if(detail){
      w.rect(0xb3ada0,u,.349,.23,.812,.402)
      w.rect(0xe4ddcd,u,.349,.232,.781,.373)
    }
  }
  for(const s of pair){
    const u=s*1.711
    w.box(brown,u,1.466,1.591,.092,2.935,.092)
    w.box(0x5d4942,u,.112,1.591,.114,.231,.114)
    if(detail){
      w.bar(brown,[u,2.417,1.591],[u,2.896,1.081],.028)
      w.bar(brown,[u,2.417,1.591],[u-s*.511,2.866,1.591],.026)
    }
  }
  w.box(0x604c46,0,2.894,.879,width,.111,1.806)
  w.box(tone,0,3.248,.879,width,.617,1.806)
  if(heavy){
    caption(w,-.891,3.304,1.8,1.281,.349,'ДОМА',bg,color)
    caption(w,.901,3.303,1.8,1.519,.338,'ФАВОРИТ',bg,'#efede2')
    if(detail)for(const s of pair){
      const x=.894*s,c=s<0?0xc99733:0xd9d4c5
      for(const a of pair)w.bar(c,[x,3.532,1.825],[x+a*.427,3.402,1.825],.026)
    }
  }else if(key==='max29'){
    caption(w,-.704,3.315,1.803,1.888,.304,'АПТЕКА',bg)
    caption(w,-.704,3.055,1.803,1.888,.203,'ЭМГУДО',bg)
    caption(w,.987,3.259,1.803,1.426,.346,name,'#e6e3de','#ac2824')
  }else{
    const width1=cdek?2.283:key==='ozon29'?2.222:width-.067
    const stripe=key==='lavash29'||key==='hardware29'
    caption(w,0,stripe?3.336:3.265,1.797,width1,stripe?.432:.584,name,bg,color)
    if(stripe)w.rect(0xa14132,0,3.041,1.802,width-.103,.134)
  }
  const other={avo29:'Tasty Cloud',house29:'ФАВОРИТ',hardware29:'БЫТОВОЙ №1',ozon29:'АНГЛИЙСКИЙ НА 5'}[key]
  if(other)caption(w,.041,2.595,.216,1.765,.333,other,key==='ozon29'?'#d9b945':'#373332',key==='ozon29'?'#643320':'#faf2df')
  if(key==='vita29'){
    w.rect(0x367f47,-1.923,3.523,1.881,.497,.176)
    w.rect(0x367f47,-1.923,3.523,1.883,.175,.513)
  }
  if(detail){
    if(key==='max29')for(const s of pair){
      w.rect(0x9a2c2d,s*1.142,1.601,.171,.171,1.074)
      for(let j=0;j<4;j++)w.rect(ivory,s*1.142,1.894-j*.098,.18,.112,.027)
    }
    if(key==='ozon29'||key==='wb29'){
      w.ring(0x923575,-1.03,1.939,.277,.244)
      caption(w,-1.03,1.932,.291,.372,.176,key==='ozon29'?'OZON':'WB','#993775')
    }
    if(key==='red29'){
      w.ring(0xc13227,.511,.338,.24,.221)
      caption(w,.511,.331,.257,.311,.185,'КБ','#c13227')
      caption(w,.41,1.648,.238,.467,.261,'9 – 22','#392d24')
    }
    w.rect(0xf6ede4,.416,1.426,.226,.381,.36)
    for(let i=0;i<4;i++)w.rect(ink,.416,1.52-i*.058,.236,.214,.014)
    if(key==='wb29'||key==='red29')w.ring(key==='wb29'?0xa32a68:0xc5352e,-.487,1.754,.239,.21)
  }
}

function bay(w,x,y,d,W,H){
  w.rect(brown,x,y,d,W+.458,H+.392)
  glazing(w,x,y,d+.027,W,H,2,ivory,0x889899,8)
}
export function petrovaArcade(g,b,detail){
  for(const i of [0,25,26,27]){
    const e=edge(b.p,i),w=venueWall(g,b,detail,e),L=e.length
    texture(w,L,b.h,0xe6b867,0)
    w.rect(0xbfb8aa,L*.5,.641,.045,L,1.304)
    w.box(0xb67c53,L*.5,4.938,.179,L+.105,.225,.384)
    w.box(0x6a584e,L*.5,5.151,.207,L+.116,.099,.462)
    if(i===25)continue
    if(i===0){
      bay(w,L*.5,2.706,.098,2.36,1.802)
      continue
    }
    const a=i===26?0:8.294,c=i===26?L-7.971:L
    w.rect(0xab5a43,(a+c)/2,2.691,.062,c-a,2.224)
    const n=i===26?10:6
    for(let j=0;j<n;j++){
      const x=a+(j+.5)*(c-a)/n
      bay(w,x,2.691,.098,2.882,1.847)
      if(i===26&&j>=5){
        w.ring(0xe4ddbb,x,2.671,.185,.793)
        w.ring(0xb44a35,x,2.671,.193,.692)
        caption(w,x,2.691,.207,.939,1.096,'5','#b44830','#fff8ec')
      }
    }
    if(i===26)caption(w,10.718,4.18,.174,4.752,.698,'ПЛЁС','#e5c08d','#304168')
    const pos=i===26?L-3.907:3.913
    w.rect(0x7d563c,pos,2.666,.072,7.765,2.741)
    w.rect(0x4c372e,pos,2.723,.084,6.874,2.703)
    w.box(0xac5b49,pos,4.563,.119,7.927,1.226,.414)
    w.box(0x9d503d,i===26?L-.166:.163,2.427,.118,.433,4.912,.392)
    w.box(0x9d503d,i===26?L-7.622:7.622,2.397,.103,.461,4.797,.269)
    if(i===26)bay(w,L-3.687,2.641,.119,4.713,1.942)
    if(i===26)caption(w,pos,4.548,.339,4.321,.652,'Пятёрочка','#ad5039','#f4e3d3')
  }
  g.use('plain').horizontal(0x716757,b,b.h+.006)
  for(const d of b.doors)marketDoor(g,d,detail)
}

export function marketDoor(g,d,detail){
  const w=entryFrame(g,d,detail),s=d.stairs,{key}=d.petrovaShop
  if(!s)return
  const y=s.height
  steps(w,0,s,true,key==='stroy26'?0x957366:0xa99f8d)
  if(key==='five26'){
    w.box(0x79594b,.176,3.971,.909,6.992,.123,1.806)
    w.box(0xa6523f,.176,4.543,.899,6.992,1.072,1.812)
    w.box(0x6a584e,.176,5.096,.897,7.049,.087,1.858)
    caption(w,.393,4.562,1.813,3.634,.631,'Пятёрочка','#a6523f','#f4e3d3')
    w.ring(0xf3eddb,-1.894,4.56,1.818,.442)
    w.ring(0xb6322e,-1.894,4.56,1.823,.406)
    caption(w,-1.894,4.552,1.831,.524,.574,'5','#b6322e','#fff8ec')
    for(const side of pair)w.box(0xa6523f,side*3.093,1.977,.884,.143,3.947,1.715)
    if(detail){
      for(const u of [-2.31,.184,2.627])w.box(0xeae3d5,u,3.904,.931,.793,.048,.161)
      for(const side of pair)w.rect(0x4c4947,side*1.998,y+1.08,.151,1.392,2.157)
    }
    doors(w,0,y,.181,2.28,2.284,chrome,glass)
    for(const side of pair)glazing(w,side*1.916,y+1.131,.153,1.262,2.116,2,chrome,glass)
    if(detail)for(let i=-6;i<=6;i++){
      const x=i*.376
      for(const s of pair){
        w.bar(ivory,[x,1.881,.228],[x+s*.186,1.698,.229],.031)
        w.bar(ivory,[x,1.516,.228],[x+s*.186,1.698,.229],.031)
      }
    }
    caption(w,1.934,2.494,.231,1.217,.271,'5Post','#438441')
    caption(w,-1.903,2.496,.231,1.349,.274,'Time Smoke','#302c29')
    return
  }
  const pl=key==='ples26'
  w.box(ink,0,y+2.377,.748,2.923,.106,1.563)
  w.box(pl?0xa9a29b:0x805548,0,y+2.654,.747,2.982,.449,1.594)
  doors(w,0,y,.142,1.583,2.218,pl?ivory:0x423e37,glass)
  caption(w,0,y+2.667,1.581,2.913,.424,pl?'ПЛЁС':'СТРОЙЛАВКА',
    pl?'#bcaa8f':'#e7cb39',pl?'#283044':'#a02e24')
}
