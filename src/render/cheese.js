import {edge} from '../geo/blocks.js'
import {venueWall,caption,steps,pavement} from './venue-parts.js'
import {entryFrame} from './arrival-parts.js'
import {tileUV} from './district-textures.js'
import {residenceSeed} from './home-lights.js'

// Eshkinina 10G, seen from the embankment. The archive is north of these
// ranges. Each has one continuous roof interrupted by stepped dormers.
const ivory=0xfff6e8,limestone=0xcebba5,stone=0xaf9683,ash=0x716059,wood=0x352422,iron=0x252326
const green=0x247753,tile=0x684046,light=0xdcc6ac,cocoa=0x7d463a,rust=0xb85033
const dairy=[
  // width, windows across, brick, roof, gable style, gable width
  [12.384,5,cocoa,green,0,7.88],[8.788,3,rust,green,1,4.52],[7.019,3,cocoa,green,2,4.17],
  [14.351,7,rust,tile,0,7.68],[9.21,3,cocoa,green,2,4.702]
]
const medical=[[11.036,5,cocoa,green,3,7.46],[13.864,5,rust,green,1,7.44],[8.833,3,cocoa,green,3,4.19],
  [7.033,3,rust,green,2,4.85],[9.68,5,cocoa,tile,0,7.103]]
const inset=[
  [[1,0],[1,.176],[.766,.176],[.766,.452],[.57,.452],[.57,.726],[.304,.726],[.304,1]],
  [[1,0],[1,.173],[.827,.183],[.737,.254],[.662,.422],[.662,.634],[.578,.634],[.448,.792],[.441,.927],[.271,1]],
  [[1,0],[1,.263],[.861,.277],[.721,.403],[.68,.546],[.67,.664],[.513,.671],[.456,.82],[.387,.949],[.216,1]],
  [[1,0],[1,.176],[.887,.19],[.555,.456],[.466,.636],[.472,.682],[.452,.717],[.243,.927],[.243,1]]
]
export function brick(v,l,r,b,h,dark){
  const u=(r-l)/1.398,t=(h-b)/1.289,d=-.007,p=(x,y)=>v.point(x,y,d)
  v.g.use('brick').quad(dark?0xa9d1e6:0xffe6d9,p(l,b),p(r,b),p(r,h),p(l,h),[0,0,u,0,u,t,0,t],.685)
}
export function windowBay(v,x,y,w,h,seed,key=false){
  const l=x-w*.5,r=l+w
  v.rect(ivory,x,y,.048,w+.365,h+.38)
  v.rect(wood,x,y,.087,w+.103,h+.127)
  const p=(u,t)=>v.point(u,t,.114)
  v.g.use('district').quad(0xc9cdd1,p(l,y-h*.5),p(r,y-h*.5),p(r,y+h*.5),p(l,y+h*.5),tileUV(20+seed%10,seed),.825)
  if(!v.detail)return
  v.rect(wood,x,y,.133,.067,h+.091)
  v.rect(wood,x,y+h*.161,.138,w+.086,.086)
  v.box(limestone,x,y-h*.5-.109,.122,w+.461,.138,.268)
  v.rect(ash,x,y-h*.5-.227,.054,w+.305,.099)
  for(const k of [-1,1])v.rect(ivory,x+k*(w*.5+.092),y-h*.5-.226,.078,.115,.138)
  if(key)v.ring(ivory,x,y+h*.5+.134,.119,w*.377,0,9,0,Math.PI,.497)
  else v.box(ivory,x,y+h*.5+.194,.116,.216,.206,.195)
}
// Varying profiles give the scrolls and cornices their actual silhouettes,
// including the visible returns behind the stonework when looking obliquely.
export function gable(v,x,width,style,col,h){
  const H=4.036+(width>5?.571:0),W=width/2
  const p=(u,y,d)=>v.point(x+u*W,h+y*H,d)
  let a=1,t=0
  for(const [b,r] of inset[style].slice(1)){
    if(t!==r){
      v.batch.quad(col,p(-a,t,.13),p(a,t,.13),p(b,r,.13),p(-b,r,.13))
      const A=a*.88,B=b*.88
      v.batch.quad(col,p(B,r,-.705),p(-B,r,-.705),p(-A,t,-.705),p(A,t,-.705))
      for(const k of [-1,1])v.batch.quad(ash,p(k*A,t,-.705),p(k*B,r,-.705),p(k*b,r,.13),p(k*a,t,.13))
    }
    for(const k of [-1,1]){
      const u=x+k*(a*W-.063),e=x+k*(b*W-.063)
      if(v.detail)v.bar(ivory,[u,h+t*H,.165],[e,h+r*H,.165],.147,5)
      else if(t!==r)v.batch.quad(ivory,p(k*a,t,.178),p(k*b,r,.178),p(k*(b-.088),r,.178),p(k*(a-.088),t,.178))
      if(t===r)v.box(ivory,(u+e)*.5,h+r*H,-.164,Math.abs(e-u)+.119,.174,1.02)
    }
    a=b;t=r
  }
  v.box(ivory,x,h+H,-.213,a*width+.124,.243,1)
  const ww=style===0?.73:.97
  for(const k of style===0&&width>6?[-1,0,1]:[0]){
    const u=x+1.559*k,y=h+H*(k?.307:.404),height=H*(k?.263:.407)
    v.rect(ivory,u,y,.188,ww+.272,height+.277)
    v.rect(k?wood:col,u,y,.213,ww,height)
    if(v.detail){
      v.rect(wood,u,y,.24,ww*.695,height*.822)
      v.rect(0x475161,u,y,.257,ww*.533,height*.68)
    }
  }
  if(style===1)v.ring(ivory,x,h+.772*H,.239,.371,0,10)
  if(style===0||style===3){
    v.box(ash,x,h+H+.247,-.197,.48,.327,.61)
    if(v.detail)v.cylinder(iron,x,h+H+.396,-.169,.048,1.392,.014,5)
  }
}
export function slope(v,left,right,col){
  const h=v.b.h,rise=3.981
  const p=(x,t)=>v.point(x,h+t*rise,.218-7.908*t)
  v.batch.quad(col,p(left,0),p(right,0),p(right,1),p(left,1))
  v.box(col,(left+right)/2,h+.049,.126,right-left+.033,.217,.279)
  if(!v.detail)return
  for(let i=1;i<(right-left)/.811;i++){
    const u=left+i*.807
    v.batch.quad(col===green?0x18533e:0x512d33,v.point(u-.021,h,.24),v.point(u+.021,h,.24),
      v.point(u+.022,h+rise+.015,-7.691),v.point(u-.022,h+rise+.015,-7.691))
  }
}
function cast(v,x,y,d,w,h,n){
  for(const c of [0,.142,h-.111,h]){
    if(c>0&&c<h&&!v.detail)continue
    v.box(iron,x,y+c,d,w+.036,.038,.049)
  }
  const pitch=w/n
  for(let i=0;i<=(v.detail?n:2);i++){
    const u=x-w/2+w*i/(v.detail?n:2)
    v.rect(iron,u,y+h*.5,d+.012,.039,h)
    if(!v.detail||i===n)continue
    v.ring(iron,u+pitch*.5,y+h*.524,d+.023,pitch*.462,pitch*.413,9,0,Math.PI*2,.599/pitch)
    v.rect(iron,u+pitch*.5,y+h*.526,d+.016,.017,h)
  }
}
function balcony(v,x,w){
  v.box(stone,x,4.445,.516,w,.257,1.103)
  v.box(ivory,x,4.605,.519,w+.121,.171,1.167)
  cast(v,x,4.677,1.073,w,.966,Math.ceil(w/.416))
  for(const k of [-1,1]){
    v.box(iron,x+k*w*.5,5.641,.577,.041,.045,1.028)
    if(v.detail)v.box(iron,x+k*w*.5,4.976,.577,.026,.031,1.028)
  }
}
function elevation(g,b,detail,i){
  const e=edge(b.p,i),v=venueWall(g,b,detail,e)
  const row=b.cheeseCourt==='dairy'?dairy:medical,street=i===3,h=b.h
  let a=0
  const length=e.length
  for(let j=0;j<row.length;j++){
    const index=street?row.length-1-j:j
    const [nominal,n,col,roof,style,W]=row[index],r=j===row.length-1?length:a+nominal
    const w=r-a,x=a+w*.5
    brick(v,a,r,-.14,h,col===cocoa)
    slope(v,a,r,roof)
    gable(v,x,W,style,col,h)
    v.rect(ash,x,.156,.016,w,.367)
    v.rect(limestone,x,.42,.019,w,.16)
    v.box(ivory,x,4.465,.049,w,.218,.173)
    v.box(ivory,x,h-.265,.092,w,.365,.298)
    v.rect(limestone,x,h-.517,.031,w,.177)
    if(detail){
      v.rect(0x703529,x,4.292,.026,w,.109)
      for(let k=0;k<w/.55;k++)v.rect(ivory,a+k*.55+.133,h-.581,.072,.237,.305)
      for(const f of [a+.207,r-.207]){
        v.box(ivory,f,h*.5,.087,.164,h,.237)
        for(let t=0;t<14;t++)v.rect(ivory,f,.574+t*.567,.097,.452,.297)
      }
    }else v.rect(ivory,a+.11,h*.5,.022,.281,h)
    const shop=row===dairy&&index===4,d=shop||row===medical&&index===1,front=!street&&d
    const span=n===3?1.39:Math.min(1.411,w/n*.521)
    for(let k=0;k<n;k++){
      const centre=k===(n-1)*.5,u=a+w*(k+.5)/n
      const door=!street&&centre&&(d||row===dairy&&index===0)
      for(let y=0;y<2;y++){
        if(y===0&&(door||shop&&street))continue
        const large=centre&&y&&front
        windowBay(v,u,y?large?5.994:6.492:2.477,large?1.499:span,large?2.54:2.036,residenceSeed(b.id,i,j*7+k,y),style===1)
      }
    }
    if(front)balcony(v,x,3.456)
    if(!street&&(j===0||j===3)){
      v.box(rust,r-1.249,h+3.492,-5.284,1.305,3.724,1.224)
      v.box(ash,r-1.249,h+5.33,-5.284,1.73,.251,1.63)
      if(detail)v.box(iron,r-1.249,h+5.577,-5.284,1.24,.311,.979)
    }
    a=r
  }
  pavement(v,0,street?2.09:5.824,length,street?2.09:5.824,street?4.304:11.862,0xe3d8cd,.014)
}
function passage(g,b,detail){
  const s=b.spans[0],h=b.h
  for(const i of [1,3]){
    const e=edge(s.p,i),v=venueWall(g,b,detail,e),L=e.length
    brick(v,0,L,s.base,h,false)
    v.box(ivory,L/2,s.base+.231,.062,L+.582,.424,.248)
    windowBay(v,L/2,6.525,1.283,2.073,residenceSeed(b.id,19,i,1),false)
    for(const x of [-.123,L+.123])v.box(ivory,x,2.156,.128,.255,4.477,.237)
    slope(v,0,L,green)
  }
  const batch=g.use('venue')
  batch.horizontal(0x796858,s,s.base)
  batch.horizontal(0x57372c,s,h)
  const v=venueWall(g,b,detail,edge(s.p,1))
  pavement(v,1.067,-18.41,1.067,1.247,3.349,0xb7b0aa,.022)
  if(detail)for(const d of [-1.4,-5.67,-9.41,-13.942]){
    v.box(0x493934,1.079,3.731,d,2.17,.142,.182)
    v.box(0xffedb9,1.079,3.625,d,.594,.092,.271)
  }
}
function stem(v,y){
  v.box(ivory,0,y+1.341,.123,2.816,2.94,.327)
  v.rect(ash,0,y+1.297,.309,2.089,2.592)
  v.rect(wood,0,y+1.283,.328,1.733,2.566)
  if(v.detail){
    v.rect(0x48322e,-.134,y+1.245,.346,1.259,2.422)
    for(const [dy,h] of [[.428,.481],[1.624,1.531]]){
      v.rect(0x896e53,-.142,y+dy,.371,.884,h)
      v.rect(dy<1?wood:0x172025,-.142,y+dy,.394,.836,h-.045)
    }
    for(const k of [-1,1])v.rect(0xbb9a6f,-.139+k*.119,y+1.578,.43,.031,1.241)
    for(const h of [1.32,1.829])v.ring(0xbaa381,-.135,y+h,.435,.249,.221,8)
    v.box(0xd0a76e,.401,y+1.112,.442,.059,.322,.091)
  }
}
function goat(v){
  // A decorative metal shop stand on axis with the patio fence.
  const x=-6.34,d=4.369
  v.cylinder(ash,x,.013,d,.361,.061,.356,8)
  v.cylinder(0x982e22,x,.071,d,.399,.966,.148,7)
  for(const t of [.193,.228,.395,.654])v.cylinder(0xffcd6c,x,t,d,.432-.258*t,.038,.423-.258*t,7)
  v.cylinder(0xe4d3b6,x,1.034,d,.091,.266,.156,7)
  v.cylinder(0xfaf0d4,x,1.242,d,.146,.114,.089,7)
  for(const k of [-1,1]){
    v.bar(0x763f26,[x+.087*k,1.31,d],[x+.166*k,1.531,d-.067],.038,5)
    v.bar(ivory,[x+.081*k,1.264,d],[x+.207*k,1.279,d],.037,5)
    v.bar(0xdd4b28,[x+.12*k,.954,d],[x+.27*k,.76,d+.077],.076,5)
    v.rect(iron,x+.069*k,1.247,d+.141,.032,.037)
  }
  v.box(0xeee6d0,x,1.179,d+.129,.163,.098,.181)
  v.rect(wood,x,1.193,d+.226,.091,.04)
  v.ring(0xf5cda2,x,.816,d+.234,.139,0,10)
  v.ring(0x823628,x,.816,d+.248,.128,.099,10)
}
const wine='#681e19',lemon='#ffd580'
function quayShop(v,y){
  v.box(ash,-5.355,y*.5,1.089,7.8,y,2.154)
  v.box(stone,-5.355,y-.049,1.089,7.8,.106,2.201)
  cast(v,-5.355,y,2.176,7.807,.946,16)
  for(const u of [-9.24,-1.47])v.box(iron,u,y+.948,1.091,.055,.049,2.19)
  if(!v.detail)return
  for(const k of [-1,1]){
    const x=k*3.052
    v.box(0x542628,x,4.234,.163,1.938,1.021,.285)
    caption(v,x,4.49,.332,1.87,.416,'СЫРНАЯ',wine,lemon)
    caption(v,x,4.094,.334,1.895,.316,k<0?'МАСТЕРСКАЯ':'ЛАВКА',wine,lemon)
    caption(v,x,3.848,.335,1.886,.145,k<0?'МАСТЕР-КЛАССЫ  •  ЭКСКУРСИИ':'СЫРЫ  •  ДЕГУСТАЦИИ',wine,'#ffe7bc')
  }
  v.ring(0xf5ac27,0,8.489,.298,.914,0,13,0,Math.PI*2,.577)
  caption(v,0,8.466,.367,1.484,.41,'ТЕРРУАР','#f6af28','#71241c')
  v.box(0x84552e,-3.024,2.19,.334,1.868,1.126,.165)
  v.rect(0xe9c890,-3.024,2.185,.421,1.722,1.007)
  v.rect(wood,-3.024,2.263,.445,1.163,.612)
  caption(v,-3.015,1.845,.466,1.665,.205,'СЫРНЫЙ ДОМ','#e9c890','#4f2b1f')
  goat(v)
}
function streetShop(v){
  v.box(ash,4.035,.152,.683,5.812,.306,1.447)
  v.box(limestone,4.035,.318,.683,5.832,.129,1.483)
  v.box(ivory,2.661,1.672,.113,1.699,2.588,.236)
  v.rect(wood,2.661,1.672,.253,1.338,2.588)
  v.box(ivory,5.34,1.803,.082,1.74,2.226,.19)
  v.rect(light,5.34,1.803,.187,1.391,1.899)
  v.box(0x9d5031,3.889,3.421,.175,5.313,.732,.451)
  v.box(0x682b22,0,3.44,.227,2.454,.928,.496)
  if(!v.detail)return
  v.box(0xd6ac80,2.201,1.451,.324,.073,.19,.076)
  caption(v,0,3.625,.5,2.364,.426,'СЫРНАЯ',wine,lemon)
  caption(v,0,3.225,.502,2.372,.346,'ЛАВКА',wine,lemon)
  caption(v,2.661,3.439,.42,2.348,.437,'МУЗЕЙ СЫРА',wine,'#ffeac9')
  caption(v,5.251,3.439,.42,2.068,.437,'СЫР ТӦШТЕР',wine,'#ffeac9')
  caption(v,2.473,4.248,.231,.455,.293,'10Г','#234679','#ffffff')
  for(let i=0;i<10;i++)v.box(ash,5.342,.381+.041*i,.987-i*.076,2.788,.057,.086)
}
export function cheeseFacade(g,b,detail){
  elevation(g,b,detail,1)
  elevation(g,b,detail,3)
  for(const i of [0,2]){
    const e=edge(b.p,i),v=venueWall(g,b,detail,e)
    brick(v,0,e.length,-.107,b.h,true)
    v.batch.quad(0x693728,v.point(0,b.h),v.point(e.length,b.h),v.point(e.length*.5,b.h+4.033),v.point(e.length*.5,b.h+4.033))
    v.rect(ash,e.length*.5,.271,.027,e.length,.55)
  }
  g.use('venue').horizontal(0x392d2a,b,b.h)
  if(b.spans?.length)passage(g,b,detail)
  for(const d of b.doors){
    const v=entryFrame(g,d,detail),s=d.stairs
    steps(v,0,s,true,0xc0b7ad)
    stem(v,s.height)
    if(d.id===1844)quayShop(v,s.height)
    else if(d.id===1845)streetShop(v)
    else if(detail){
      const daisy=d.id===1846
      v.box(ivory,0,3.364,.275,2.919,.571,.377)
      caption(v,0,3.366,.497,2.855,.487,daisy?'РОМАШКА':'Счастье','#fffbee',daisy?'#14754c':'#af3545')
      caption(v,-1.269,1.991,.315,.238,.386,'8–19','#295253','#fff6eb')
    }
  }
}
