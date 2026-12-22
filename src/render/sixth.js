// Street fronts around the 6th district and two older market galleries.
// Every measurement below is in the local coordinates of an OSM edge.
import {side,face,cladding,officeGlass,sash,soffitLamp} from './academic-base.js'
import {caption,doors,pavement,steps} from './venue-parts.js'
import {Wall} from './masonry.js'

const ivory=0xf4eee1,cream=0xe7d9bb,slate=0x465059,granite=0x95897b
const brown=0x7d523e,rust=0xa8442e,grey=0xafa99e,ink=0x40342f
const wine=0x8e2536,yellow=0xf6d071
function strip(w,y,h,col,d=.091){
  w.box(col,w.len/2,y,d*.39,w.len+.022,h,d)
}
function words(w,x,y,d,W,H,text,bg,fg='#fff8e4'){
  const c=parseInt(bg.slice(1),16)
  w.box(c,x,y,d,W,H,.095)
  if(w.detail)caption(w,x,y,d+.063,W-.038,H-.022,text,bg,fg)
}
function panel(w,tone,x,y,d,W,H,n,m=1){
  w.rect(tone,x,y,d,W,H)
  if(!w.detail)return
  for(let i=1;i<n;i++)w.rect(0x756e63,x+(i/n-.5)*W,y,d+.014,.013,H)
  for(let i=1;i<m;i++)w.rect(0x756e63,x,y+(i/m-.5)*H,d+.014,W,.013)
}
function glass(w,x,bottom,d,W,H,n,tint=0xb3c6c8,frame=ivory){
  const u=W/n
  w.rect(frame,x,bottom+H*.5,d,W+.082,H+.087)
  for(let i=0;i<n;i++){
    const t=x+(i+.5-n*.5)*u
    officeGlass(w,8+i%6,t,bottom+H*.5,d+.021,u-.064,H-.075,tint)
  }
  if(w.detail)w.rect(frame,x,bottom+H*.776,d+.027,W,.063)
}
function address(w,x,n){
  if(w.detail)caption(w,x,2.526,.29,.686,.399,n,'#234673')
}
function apron(w,u,n=4.27,d=4.26){
  pavement(w,u,-.12,u,d,n,0xcac0ad,-.01347)
}
function frontageDoor(w){
  const d=w.b.doors[0],x=d.x-w.x,z=d.z-w.z,u=x*w.cos+z*w.sin
  return Math.abs(w.cos*z-w.sin*x)<.02&&u>-.01&&u<w.len+.01?u:null
}
function shopFloor(w,tone,finish,base,h=1.07){
  const x=w.len*.5
  cladding(w,finish,x,(w.b.h-.137)*.5,0,w.len+.008,w.b.h+.171,3)
  cladding(w,tone,x,h*.45,.042,w.len,h*1.1,7,.837)
  if(base)strip(w,base,.156,cream,.202)
  strip(w,w.b.h-.187,.227,slate,.209)
}
function wingWindows(w,bottom,n,tone=0xb9c0bd){
  const k=Math.floor(w.len/3.03)
  if(k<1)return
  const p=w.len/k
  for(let i=0;i<k;i++){
    const u=p*(i+.5),d=frontageDoor(w)
    for(let j=0;j<n;j++){
      if(j===0&&d!=null&&Math.abs(u-d)<2.06)continue
      const y=bottom+j*3.017
      if(w.detail)sash(w,u,y,.092,1.58,1.471,i+j,tone,true)
      else officeGlass(w,8+i%6,u,y,.103,1.548,1.485,tone)
    }
  }
}

function mermaid(w,i){
  const {len:n,detail,b}=w,m=n*.5,h=b.h
  shopFloor(w,brown,0xd1a379,0,.512)
  if(i===3){
    const white=0xe6e4dc,blue=0x22478c,x=frontageDoor(w)
    panel(w,white,m,h*.5,.087,n,h,11,7)
    panel(w,0xd1bb86,n-1.752,5.463,.133,3.54,3.784,9,1)
    w.box(0x254985,n-1.754,7.303,.094,3.594,.147,.366)
    glass(w,4.118,4.284,.13,3.471,1.899,3)
    glass(w,7.075,4.104,.167,1.186,2.17,1)
    const s=b.doors[0].stairs
    strip(w,.508,.569,0x405e8d,.187)
    steps(w,x,s,true,0xb7af9e)
    doors(w,x,s.height,.163,1.798,2.391,ivory,0xadbfbe)
    glass(w,3.508,.437,.126,2.16,2.195,2)
    glass(w,8.739,.478,.128,3.667,2.175,3)
    glass(w,1.16,.437,.123,1.317,2.24,1)
    w.box(0xbbb19a,m,2.941,.737,n+.179,.178,1.64)
    w.box(blue,m,3.433,1.481,n+.19,1.069,.183)
    for(const [u,label] of [[1.82,'ХОЗТОВАРЫ'],[5.42,'КАФЕТЕРИЙ'],[9.095,'ПРОДУКТЫ']])
      words(w,u,3.465,1.607,3.5,.679,label,'#234b91','#ffcf69')
    words(w,1.244,2.485,.255,1.779,.378,'2 ЭТАЖ','#275032')
    words(w,4.119,h+.397,.025,5.862,.958,'ТЦ  РУСАЛКА','#32547b')
    if(detail){
      for(const u of [1.32,2.8,6.287,7.09,9.83]){
        w.box(slate,u,6.766,.731,.038,.038,1.32)
        w.box(0x302d28,u,6.74,1.391,.235,.093,.149)
      }
      for(const u of [.379,2.158,6.157,7.221])w.rect(white,u,1.749,.188,.104,2.133)
      for(const u of [3.521,7.608])soffitLamp(w,u,2.838,.806,1.38,.157)
      w.box(slate,7.116,1.484,.167,.12,2.161,.15)
      face(w,0xc7733d,7.483,1.391,.191,.837,1.657,17)
    }
    apron(w,m,n+1.23,9.452)
    address(w,n-.55,'21А')
  }else if(i===0||i===2){
    const end=i===0?.301*n:.699*n
    panel(w,0x2a5599,end,h-.87,.04,n*.599,1.744,7,3)
    glass(w,end,4.262,.073,5.184,1.096,4,0x98a6bb)
    const u=i===0?2.516:n-2.516
    words(w,u,3.314,.111,4.267,.793,'ХОЗТОВАРЫ','#234b91','#ffcf69')
    if(detail){
      w.box(0x78583a,m,4.038,.052,n,.089,.129)
      glass(w,u,.522,.105,2.265,1.55,2)
    }
  }else wingWindows(w,1.62,2)
}

function seasons(w,i){
  const {len:n,detail,b}=w,m=n*.5,h=b.h
  const beige=0xd4c6ae,steel=0x747376
  shopFloor(w,grey,beige,3.994,.509)
  if(i!==1){
    if(i===3)wingWindows(w,1.915,2)
    else{
      panel(w,beige,m,h*.52,.059,n,h*.914,27,6)
      glass(w,m,4.671,.08,n-.75,2.289,19,0xa3b6bc,steel)
      for(let j=0;j<7;j++){
        glass(w,(j+.5)*n/7,.762,.066,n/7-.563,2.161,3,0x989d99,steel)
      }
    }
    return
  }
  const u=frontageDoor(w)
  panel(w,beige,m,7.877,.07,n,1.175,11,2)
  glass(w,m,4.333,.129,n-.31,2.97,11,0xc5c6c1,0x989895)
  glass(w,4.07,.248,.123,7.43,2.652,5,0xaba6a0)
  glass(w,n-1.938,.246,.124,3.292,2.654,2)
  doors(w,u,.007,.156,2.171,2.84,ivory,0xb4bbb3)
  for(const x of [.163,3.74,8.076,11.364,n-.153])w.box(0xc0ad9c,x,1.52,.185,.294,3.064,.265)
  w.box(0x938571,m,3.142,.497,n,.281,1.263)
  words(w,n-3.917,3.216,1.164,7.327,.984,'АПТЕКА','#ac332c')
  words(w,4.037,3.319,1.166,7.335,.782,'НАРОДНАЯ  СТОЛОВАЯ','#86252b')
  words(w,4.979,7.848,.158,8.084,.968,'ЦИРЮЛЬНИК','#e2d6c6','#a61c32')
  words(w,4.12,3.997,.276,5.076,.37,'ВРЕМЕНА  ГОДА','#863a32')
  words(w,n-2.683,4.028,.286,4.876,.516,'МАКСАВИТ','#214743')
  if(detail){
    for(let j=0;j<9;j++)w.bar(steel,[.291+j*1.779,7.313,.22],[.291+j*1.779,7.071,.87],.021,3)
    for(const x of [3.828,11.275])soffitLamp(w,x,2.988,.791,3.165,.169)
    w.box(0x514a44,1.107,5.274,.228,.868,1.641,.078)
    face(w,0xe5ca99,1.107,5.274,.279,.819,1.58,14)
  }
  address(w,.51,'45А')
  apron(w,m,n+.88,9.413)
}

function festival(w,i){
  const pink=0xce426b,glassTint=0x9a9194,white=0xe6e1d3
  const {len:n,b,detail}=w,m=n*.5,h=b.h
  const front=i===0||i===1||i===3||i===10||i===11||i===13
  shopFloor(w,wine,0xc0b4a1,0,.648)
  if(!front){
    if(n>7)wingWindows(w,1.904,2)
    return
  }
  const corner=i===0||i===3||i===13
  panel(w,white,m,h*.545,.033,n,h*.914,Math.ceil(n/1.055),8)
  const l=corner?.807:.36,top=corner?h-.929:h-1.727
  glass(w,m,4.282,.102,n-l*2,top-4.248,Math.max(3,Math.floor(n/1.5)),glassTint,0xaba498)
  strip(w,4.039,.335,white,.582)
  const at=key=>b.doors.find(d=>d.kyrli71?.key===key)
  const festival=at('fest')
  if(i===1&&festival){
    const left=at('kitchen'),right=at('party')
    w.rect(0xb8b5a9,m,1.842,.117,n,3.674)
    glass(w,m,.722,.168,3.768,2.221,4,0xb7b4a5,slate)
    if(left)doors(w,left.kyrli71.u,.024,.22,1.384,2.679,ivory,0x858788)
    if(right){
      const u=right.kyrli71.u,p=right.stairs
      if(p)steps(w,u,p,true,0x97928a)
      doors(w,u,p?.height||0,.221,1.459,2.37,ivory,0xa0a5ae)
    }
    words(w,2.168,3.359,.251,3.853,.733,'МЕБЕЛЬ','#318368','#f3913d')
    words(w,7.125,3.359,.251,5.741,.706,'Праздничные штучки','#385a81','#f693ab')
    words(w,m+.556,7.772,.154,7.737,1.061,'МЕБЕЛЬ','#aa9f92')
    apron(w,m,n+.222,6.127)
  }else if(i===1){
    const u=frontageDoor(w)
    glass(w,m+1.068,.625,.092,n-2.825,2.22,5,0xb2b4a9,slate)
    doors(w,u,.02,.203,1.767,2.612,ivory,0xc3b7aa)
    words(w,m+.035,3.374,.233,9.212,.994,'ЮНИЧЕЛ','#ab3b27')
    apron(w,m,n+.222,6.127)
  }else{
    glass(w,m,.751,.094,n-l*2,2.264,Math.ceil(n/1.864),0xbfb5ac,0x766769)
    if(i===0){
      words(w,m,h+.497,.043,5.712,1.024,'ЭТАЖИ','#f1e7db','#d72a41')
      if(festival){
        const u=festival.kyrli71.u,p=festival.stairs
        if(p)steps(w,u,p,true,0xaaa79d)
        doors(w,u,p?.height||0,.183,2.442,2.302,ivory,0x798792)
        words(w,m-2.111,3.427,.253,5.378,.734,'1000 МЕЛОЧЕЙ','#694840','#ffd57c')
        words(w,m+2.557,3.427,.253,3.834,.734,'ЮНИЧЕЛ','#84323d','#eeebe4')
      }else words(w,m,3.346,.219,9.492,.758,'1000 МЕЛОЧЕЙ','#822d2b')
      w.box(leadGrey,m,h+.027,.022,6.225,.166,.212)
      apron(w,m,n+.107,5.45)
    }
    if(i===11&&at('lotos')){
      const u=at('lotos').kyrli71.u
      w.rect(0x784c49,u+.732,1.973,.141,5.812,3.874)
      doors(w,u,.024,.218,2.176,2.448,ivory,0xa2a1a1)
      words(w,u+.238,3.459,.249,3.941,.721,'ЛОТОС','#36232b','#ffe5d4')
      words(w,u+3.516,3.456,.25,2.426,.614,'СГ-КОНСАЛТ','#346359')
    }
    if(i===3)words(w,m,3.435,.247,5.496,.793,'КУХНИ','#773832')
    if(i===13)words(w,m,3.451,.234,8.36,.706,'ФЕСТИВАЛЬНЫЙ','#8e4350')
  }
  if(corner){
    const k=detail?Math.ceil(n/.869):1
    for(const x of [.372,n-.372]){
      w.box(pink,x,h*.5+.147,.209,.731,h-.204,.38)
      if(detail)for(let j=1;j<9;j++)w.rect(0x802945,x,.276+j*.915,.408,.718,.018)
    }
    w.box(pink,m,h-.399,.218,n,.976,.43)
    if(detail)for(let j=1;j<k;j++)w.rect(0x852b4a,n*j/k,h-.399,.447,.016,.925)
  }
  if(i===0||i===1){
    w.box(0x978574,m,3.956,.979,n+.077,.243,2.392)
    w.box(ivory,m,3.994,2.168,n+.077,.198,.064)
    if(detail)for(let j=0;j<3;j++)soffitLamp(w,(j+.5)*n/3,3.825,1.541,1.446,.176)
    if(i===1)address(w,festival?1.024:2.788,'21Б')
  }
}
const leadGrey=0x56595d

function vizantiya(w,i){
  const {len:n,b,detail}=w,h=b.h,m=n*.5
  const brick=0xb65534,coffee=0x77523c,sand=0x998365
  const long=i===19||i===0
  shopFloor(w,sand,brick,0,1.65)
  if(!long){
    for(const y of [2.043,5.26,8.177])
      cladding(w,coffee,m,y,.042,n+.022,.912,3)
    if(i===18){
      const x=frontageDoor(w)
      const stepspec=b.doors[0].stairs
      if(stepspec)steps(w,x,stepspec)
      doors(w,x,stepspec?.height||.007,.143,2.872,2.564,slate,0xc3b19f)
      w.box(slate,x,3.782,1.17,6.461,.182,2.646)
      words(w,x,4.212,2.463,6.482,.757,'ВИЗАНТИЯ','#824535','#ffd48a')
      apron(w,m,n+.285,9.735)
      if(detail){
        for(const [j,label] of ['ИДИЛЛИЯ','АРОН'].entries())words(w,x-2.31+j*4.62,2.738,.124,1.392,.475,label,'#6d4031')
        address(w,n-.789,'113')
        soffitLamp(w,m,3.672,1.449,3.289,.198)
      }
    }
    if(n>2.21){
      const k=Math.max(1,Math.floor(n/2.368))
      for(let j=0;j<k;j++){
        const u=(j+.494)*n/k
        if(i!==18)sash(w,u,3.277,.102,Math.min(n/k-.669,1.842),1.565,i+j,0xb7bbb4,true)
        for(const y of [6.379,9.247])glass(w,u,y-.734,.105,Math.min(n/k-.619,1.906),1.446,2,0xa7aaa5)
      }
    }
    if(i===14||i===12||i===18)strip(w,h-.039,.171,0x5d4939,.618)
    return
  }
  const k=i===0?4:7,W=n/k
  for(let j=0;j<k;j++){
    const u=(j+.5)*W
    cladding(w,coffee,u,3.672,.092,W-1.62,4.121,3)
    glass(w,u,2.398,.176,W-2.791,2.445,5,0xb6b8aa)
    w.box(0x69644d,u,5.603,.324,W-1.323,.269,.78)
    w.box(sand,u,2.267,.183,W-2.26,.158,.325)
    const row=i===19?6.849:7.284
    glass(w,u,row,.132,W-.5,1.459,6,0xb4afa9,cream)
    if(detail){
      for(const q of [-1,0,1])w.rect(ink,u+q*1.956,.912,.125,1.499,.556)
      for(const f of [-1,1])w.box(sand,u+f*(W*.5-.951),3.6,.163,.208,3.937,.228)
    }
  }
  strip(w,6.751,.127,sand,.143)
  strip(w,9.113,.112,0xa79e7b,.167)
  strip(w,h-.106,.242,0x644638,.596)
}

function cantina(w,i){
  const {b,detail,len:n}=w,m=n/2,h=b.h,white=0xe7dfd0
  shopFloor(w,grey,i===15?0xf0ebdc:0xc9a881,0,.667)
  if(i!==15){
    if(n>4)wingWindows(w,1.815,3)
    return
  }
  const u=frontageDoor(w)
  for(const k of [-1,1]){
    glass(w,u+k*4.887,.559,.086,6.524,2.05,3,0x5e5956,slate)
    if(detail)for(let j=0;j<6;j++)w.rect(0x483a39,u+k*4.887,.651+j*.259,.142,6.438,.023)
  }
  doors(w,u,0,.195,2.751,2.447,brown,0xb9a999)
  for(let i=0;i<8;i++){
    const x=(i+.5)*n/8
    glass(w,x,4.029,.146,n/8-.297,1.998,2,0xaaadb0)
    if(i!==0&&i!==7)glass(w,x,7.201,.106,1.732,1.757,2,0x838c96)
  }
  for(const y of [3.739,6.311,9.268])strip(w,y,.146,slate,.267)
  w.box(0xb29651,m,3.345,.117,n,.055,.139)
  w.box(ink,u,2.611,.873,4.671,.109,1.896)
  words(w,u,2.975,1.804,4.731,.664,'НАРОДНАЯ СТОЛОВАЯ','#87442a')
  words(w,m+4.697,6.617,.156,4.882,.635,'WOW LAND','#9058b6')
  const roof=new Wall(w.g.use('plain'),w.x,w.z,w.angle)
  roof.bar(0x53463e,[m-4.479,h-.179,.167],[m,h+1.083,.167],.108,4)
  roof.bar(0x53463e,[m,h+1.083,.167],[m+4.479,h-.179,.167],.108,4)
  roof.batch.quad(white,roof.point(m-4.479,h-.187,.119),roof.point(m+4.479,h-.187,.119),
    roof.point(m,h+1.058,.119),roof.point(m,h+1.058,.119))
  if(detail){
    for(const dx of [-.851,0,.851])w.rect(0x73695b,m+dx,h+.214,.146,.792,.539)
    address(w,n-.705,'25А')
  }
  apron(w,u,6.416,8.231)
}

function arcade(w,i){
  const first=w.b.sixth==='market',n=w.len,m=n*.5,h=w.b.h
  const x=frontageDoor(w),slateBlue=0x75889b
  shopFloor(w,0x766b5c,first?0xb7a58d:0xd9d4c5,0,.739)
  panel(w,first?0xc2b098:slateBlue,m,h*.565,.031,n,h*.453,Math.ceil(n/1.722),3)
  if(first&&i===6){
    words(w,m,6.851,.209,12.253,1.588,'СИТИ ЦЕНТР','#baa993','#b62224')
    for(let j=0;j<8;j++){
      const u=(j+.5)*n/8
      glass(w,u,4.41,.113,2.879,.719,2)
      if(Math.abs(x-u)>3.171)glass(w,u,.878,.073,5.386,2.035,3)
    }
    if(w.detail){
      words(w,x-3.483,2.761,.232,3.918,.511,'РЕМОНТ ОБУВИ','#74362e')
      words(w,x+3.478,2.76,.231,3.932,.506,'ВУАЛЯ','#615349')
    }
  }else if(!first){
    if(n>4)glass(w,m,9.225,.11,n-.38,2.578,Math.ceil(n/2.76),0x92afc9,slateBlue)
    if(n>5&&x==null)glass(w,m,1.171,.119,n-.866,2.291,Math.ceil(n/1.849))
  }
  if(x!=null){
    doors(w,x,.012,.188,2.484,2.731,slate,0x9bb7ba)
    w.box(slate,x,2.926,.601,3.419,.195,1.228)
    words(w,x,3.263,1.197,3.291,.544,first?'СИТИ ЦЕНТР':'ПУШКИНСКИЙ',first?'#ac271d':'#3e5b72')
    apron(w,x,3.142,3.208)
  }
}

const styles={festival,mermaid,vizantiya,seasons,cantina,market:arcade,pushkin:arcade}
export function localMall(g,b,detail){
  const out=g.use('plain')
  out.horizontal(0x796f63,b,b.h)
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i)
    if(w.len>.001)styles[b.sixth](w,i)
  }
}
