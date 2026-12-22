import {face,side,sash} from './academic-base.js'
import {venueWall,flank,doors,caption} from './venue-parts.js'
import {panel} from './retail-base.js'

const steel=0x5c6366,trim=0x343b40,gasket=0x22282a,pale=0xe7e6dd,lemon=0xffc442
const silver=0xadb5b8,screen=0x1c2a30
// Skin, trim, identity band, lining, outer wall atlas index, portal sign.
const colours={
  680:[0xf6f2ec,0x444c50,0xf1932b,0x3e646d,10,'Мой сам'],
  950:[0xd8b18f,0x514b44,0x276ba4,0x3582ad,0,'Мансарда'],
  1061:[0xe8edeb,0x2d4556,0x1768a6,0x127eaf,3,'Посейдон'],
  1376:[0xeee7d7,0x474741,0xcb4230,0x2b6f83,1,'АвтоСвет'],
  1443:[0xe4e9e9,0x345563,0x128695,0x178595,5,'Шик и блеск'],
  1526:[0xd8e2e4,0x3b4050,0xd6442d,0x324777,10,'Эксперт'],
  1569:[0xc78b70,0x373839,0x893129,0x6a7284,0,'4×4'],
  1675:[0xc5c8c8,0x353c3f,0xcf3035,0xa33536,9,'Лератон12'],
  1761:[0xb8c3c6,0x353c3f,0xcb3034,0xa33536,3,'Лератон12'],
  1768:[0xe7e4dc,0x474341,0x317584,0x168893,13,'S7'],
  1851:[0xe7ebeb,0x21588d,0x235c98,0x18869c,12,'Roboprime'],
  1989:[0xd6e0e0,0x2b4a65,0x107fb0,0x2186c0,10,'Акватория'],
  2030:[0xe6e4df,0x213449,0x098695,0x178f99,11,'Робомойка'],
  2045:[0xd6e0e0,0x2b4a65,0x107fb0,0x2186c0,10,'Акватория'],
  2440:[0xe0e5e6,0x374963,0x1c5196,0x1f6b9f,8,'Автобаня12'],
  7574:[0xd8dbda,0x293d3b,0x138c76,0x275659,5,'F5']
}
const css=c=>'#'+c.toString(16).padStart(6,'0')
function strip(w,x,a,u,b,width,c,y=.011,name='stripes'){
  const [x0,,z0]=w.point(x,0,a),[x1,,z1]=w.point(u,0,b)
  w.g.use(name).strip(c,x0,z0,x1,z1,width,y,4.244,0)
}
function plate(w,x,y,d,width,h,text,col,ink='#fffbe7'){
  w.box(trim,x,y,d-.065,width+.117,h+.094,.139)
  caption(w,x,y,d+.019,width,h,text,css(col),ink)
}
function entry(g,b,d,detail,c){
  const w=venueWall(g,b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
  const name=d.id===2030?'ВХОД':d.tenants.find(t=>t.type==='car_wash')?.name||d.tenants[0]?.name||d.label
  const tone=d.id===b.wash?.doorId?c[2]:c[1]
  const height=Math.min(2.427,b.h-.694)
  if(detail){
    w.box(steel,0,height*.5,.094,2.087,height+.131,.184)
    w.box(0x83837b,0,.056,.323,2.319,.106,.891)
    for(const k of [-1,1])w.box(pale,k*1.012,height*.5,.18,.094,height+.091,.181)
  }
  doors(w,0,.028,.193,1.916,height-.021,gasket,0xc3cdd3)
  const width=Math.min(2.59,Math.max(1.47,name.length*.19))
  plate(w,0,height+.388,.315,width,.398,name,tone)
  if(!detail)return
  w.box(c[1],0,height+.098,.462,2.622,.133,.951)
  w.box(silver,0,height+.171,.449,2.68,.041,.994)
  w.rect(0xdecfc0,.466,1.581,.272,.469,.358)
  w.rect(tone,.466,1.694,.281,.421,.074)
  w.rect(steel,.466,1.575,.28,.291,.051)
  w.rect(steel,.466,1.499,.28,.22,.034)
}
function cladding(w,lo,hi,bottom,top,c){
  const width=hi-lo,h=top-bottom
  if(width<.009||h<.009)return
  const n=Math.max(1,Math.ceil(width/(c[4]===0?5.13:8.73)))
  const m=Math.max(1,Math.ceil(h/5.375))
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const u=lo+(i+.5)*width/n,y=bottom+(j+.5)*h/m
    face(w,c[0],u,y,0,width/n+.008,h/m+.004,c[4])
    if(w.detail&&i)w.rect(0x898886,u-width/(n*2),y,.017,.041,h/m)
  }
  if(bottom>.05)return
  w.rect(c[1],(lo+hi)*.5,.356,.023,width,.722)
  if(w.detail){
    w.rect(0x363836,(lo+hi)*.5,.074,.032,width,.151)
    w.rect(c[2],(lo+hi)*.5,.82,.039,width,.112)
  }
}
function shutter(w,x,y,width,h,c){
  w.rect(gasket,x,y+h*.5,.051,width+.317,h+.196)
  face(w,c,x,y+h*.5,.082,width,h,5)
  for(const k of [-1,1]){
    w.rect(trim,x+k*width*.504,y+h*.5,.109,.137,h+.153)
    if(w.detail){
      w.rect(silver,x+k*width*.187,y+1.764,.101,width*.257,.463)
      panel(w,12,x+k*width*.187,y+1.764,.123,width*.23,.368)
    }
  }
  if(w.detail){
    w.box(steel,x,y+h+.064,.128,width+.25,.223,.318)
    w.rect(gasket,x,y+.186,.118,.717,.08)
  }
}
function frontage(g,b,detail,i,c){
  const w=side(g,b,detail,b.p,i),L=w.len
  const gates=[b.wash,b.wash?.next].flatMap(bay=>bay?.ends.filter(t=>t.i===i)||[]).sort((a,b)=>a.u-b.u)
  const doors=[]
  for(const d of b.doors){
    const dx=d.x-w.x,dz=d.z-w.z,u=dx*w.cos+dz*w.sin
    if(Math.abs(dx*w.sin-dz*w.cos)<.06&&u>-.01&&u<L+.01)doors.push(u)
  }
  const h=b.h
  let start=0
  for(const {u,half} of gates){
    cladding(w,start,u-half,-.031,h,c)
    cladding(w,u-half,u+half,4.2,h,c)
    start=u+half
  }
  cladding(w,start,L,-.029,h,c)

  w.rect(c[1],L*.5,h-.307,.032,L,.585)
  if(L<.46)return
  w.box(steel,L*.5,h-.057,0,L+.117,.123,.241)
  if(detail&&L>1)w.rect(c[2],L/2,h-.526,.059,L,.117)
  const count=Math.max(1,Math.floor(L/4.83)),step=L/count
  for(let n=0;n<count&&step>=3.29;n++){
    const u=(n+.5)*step
    const overPortal=gates.some(g=>Math.abs(u-g.u)<g.half+step*.5)
    if(h>6.192){
      const floors=Math.floor((h-3.416)/2.687)
      for(let f=0;f<floors;f++){
        const y=h-1.687-f*2.841
        if(overPortal&&y<6.02)continue
        sash(w,u,y,.057,Math.min(2.69,step*.61),1.297,n,0xa6bac4,true)
      }
    }
    if(overPortal)continue
    if(doors.some(a=>Math.abs(a-u)<step*.5+1.456))continue
    if(step>4.5&&((n%4)>1||h<4.131)){
      shutter(w,u,.024,Math.min(3.873,step-.53),Math.min(3.612,h-.897),c[1])
    }else if(n%3!==2){
      sash(w,u,1.961,.069,Math.min(step*.743,2.687),1.79,n,0xb3c6cb,true)
      if(detail)w.box(silver,u,1.004,.081,Math.min(step*.77,2.806),.126,.21)
    }
  }
}

function lining(w,len,c,side){
  const n=Math.ceil(len/3.071)
  const width=len/n
  const sheen=side<0?0xcfddde:0xb8cccd
  for(let i=0;i<n;i++){
    const u=width*(i+.5-n*.5)
    panel(w,2,u,2.093,0,width+.008,4.253,sheen)
    w.rect(c[3],u,.512,.006,width+.007,1.038)
    w.rect(c[3],u,3.966,.043,width+.007,.562)
    if(!w.detail)continue
    w.rect(0xc0e0e2,u,.998,.018,width,.06)
    w.rect(0x6b7979,u,.115,.018,width,.214)
    if(i)w.rect(0x647783,u-width*.5,2.344,.03,.048,2.824)
    if(i%3===1&&side===1){
      w.rect(trim,u,1.981,.038,width*.851,1.361)
      panel(w,19,u,1.981,.048,width*.79,1.244,0xa6b8bf,.72)
      w.rect(steel,u,1.981,.064,.073,1.32)
    }else if(i===n-1||!i){
      // Painted diagonal hazard panels. Keep every detail behind
      // the advertised vehicle envelope, including the red controls.
      const k=i===0?-1:1,dx=u+k*(width*.5-.288)
      w.rect(lemon,dx,1.427,.053,.379,2.12)
      for(let j=0;j<6;j++){
        const a=.418+j*.318
        w.batch.quad(trim,w.point(dx-.184,a,.057),w.point(dx+.184,a+.131,.057),
          w.point(dx+.184,a+.276,.057),w.point(dx-.184,a+.145,.057))
      }
      w.rect(screen,dx-k*.5,1.456,.069,.419,.659)
      w.rect(0x79aec1,dx-k*.5,1.591,.079,.32,.201)
      w.rect(0xda382d,dx-k*.588,1.314,.079,.103,.124)
      w.rect(0x64ce8c,dx-k*.413,1.314,.079,.103,.124)
    }
  }
}
function apron(w,reach,width,side){
  const v=width*.5
  strip(w,0,0,0,reach,width+1.732,0xe5e5e0,-.006,'tar')
  for(const k of [-1,1]){
    const x=(v-.273)*k
    strip(w,x,.07,x,Math.min(reach,3.711),.146,0xf8d87a,.028)
  }
  if(reach>3.317){
    strip(w,0,3.213,0,1.656,.162,pale,.023)
    for(const k of [-1,1])strip(w,0,1.453,-.473*k,2.128,.175,pale,.03)
  }
  if(!w.detail)return
  w.box(gasket,0,4.345,.115,width+.193,.232,.287)
  for(const k of [-1,1]){
    const x=k*(v+.093)
    w.box(steel,x,2.069,.071,.18,4.263,.231)
    w.rect(lemon,x,1.159,.194,.176,2.161)
    for(let i=0;i<6;i++)w.rect(trim,x,.274+.353*i,.202,.176,.186)
    w.box(trim,x,3.393,.171,.217,.654,.222)
    w.rect(k===side?0x82e796:0x9a6f47,x,3.54,.301,.148,.156)
    w.rect(k===side?0x926f49:0x75df8e,x,3.248,.301,.148,.156)
  }
}
function tunnel(g,b,detail,c,bay){
  const {x,z,yaw,length,width,ends,doorId}=bay,v=length*.5,u=width*.5
  const w=venueWall(g,b,detail,{x,z,angle:yaw})
  if(!ends.length){
    w.box(c[1],0,4.794,0,width+.454,1.121,length+.156)
    for(const k of [-1,1]){
      w.box(c[0],k*(u+.099),2.09,0,.168,4.212,length)
      const outer=flank(w,k*(u+.185),0,-k*Math.PI/2)
      cladding(outer,-v,v,-.033,4.216,c)
    }
  }
  for(const {a,z,depth} of bay.aprons||[]){
    g.use('tar').strip(0xe4e1dd,a.x,a.z,z.x,z.z,depth,-.018,5.78)
  }
  // The axis is level. The steel side strips sit outside both wheel
  // tracks, and there is no invisible step at either door.
  strip(w,0,-v,0,v,width+.014,0x939fa1,.009,'paving')
  w.box(0xa6acad,0,4.307,0,width+.011,.16,length+.027)
  for(const k of [-1,1]){
    const l=flank(w,k*u,0,k*Math.PI/2)
    lining(l,length,c,k)
    const m=flank(w,0,k*v,k<0?Math.PI:0)
    const reach=doorId===1675&&k>0?5.319:doorId===950?7.585:8.33
    apron(m,reach,width,k)
    if(doorId===2030){
      m.box(pale,0,5.066,.28,5.493,.825,.537)
      m.box(c[2],0,4.508,.19,5.493,.285,.245)
      m.box(silver,0,4.277,.21,width+.094,.136,.254)
      const off=bay===b.wash.next
      if(off)plate(m,.183,5.083,.637,3.54,.574,'ROBOPRIME',0x116bb3)
      if(k===1){
        const x=-width*.5-.367
        m.box(silver,x,.845,2.526,.697,1.721,.521)
        m.rect(gasket,x,1.088,2.796,.56,.931)
        m.rect(0x567b98,x,1.243,2.804,.472,.391)
        m.rect(0xb8d3cd,x,1.316,2.812,.276,.067)
        m.rect(0x528578,x,.86,2.817,.361,.233)
      }
    }else plate(m,0,4.77,.326,width+.215,.681,c[5]+'   •   МОЙКА',c[2])
    if(detail){
      w.box(steel,k*1.445,4.255,0,.207,.096,length-.522)
      // Sample an unlettered white area of the illuminated sign atlas.
      const a=k*1.445-.084,t=a+.168,r=v-.372,y=4.201
      w.retail.quad(0xdfffff,w.point(a,y,-r),w.point(t,y,-r),w.point(t,y,r),w.point(a,y,r),
        [.632,.24,.638,.24,.638,.233,.632,.233])
      strip(w,k*1.812,-v,k*1.812,v,.074,lemon,.024)
      strip(w,k*1.432,-v,k*1.432,v,.207,screen,.019)
      for(let i=.185;i<length;i+=.219)strip(w,k*1.327,i-v,k*1.537,i-v,.038,steel,.025)
      strip(w,k*(u-.161),-v,k*(u-.161),v,.256,0x4c5c61,.017,'tar')
    }
  }
}
// The waiting room on Libknekhta is a two-storey drum. Keep its curved
// outline from OSM all the way up to the blue cornice and roof rail.
function sirius(g,b,detail){
  const ring=b.p.slice(0,28)
  g.use('plain').horizontal(steel,{p:ring},7.357)
  for(let i=0;i<14;i++){
    const w=side(g,b,detail,ring,i),L=w.len
    face(w,pale,L/2,3.39,0,L+.006,6.85,12)
    w.rect(trim,L/2,.247,.031,L,.531)
    const door=i===9
    if(i<13){
      if(!door){
        w.rect(trim,L/2,1.813,.063,L-.132,2.601)
        panel(w,i===5?18:11+i%5,L*.5,1.822,.095,L-.208,2.485,0xacbfc3)
        w.rect(silver,L/2,1.804,.125,.043,2.411)
      }
      w.rect(steel,L/2,5.46,.036,L-.093,1.392)
      panel(w,8+i%6,L/2,5.48,.064,L-.183,1.317,0xb4c5cf)
      if(detail&&i%2===0&&i!==8&&i!==10){
        w.box(silver,0,3.128,.104,.356,6.37,.363)
        w.box(trim,0,3.617,.329,.173,.317,.123)
        w.rect(0xf4ddaa,0,3.49,.403,.186,.078)
      }
    }
    const wide=L+.319
    w.box(0x10717c,L*.5,6.727,.21,wide,1.177,.951)
    for(const y of [6.176,7.287])w.box(silver,L*.5,y,.198,wide+.012,.084,.981)
    if(i===5||i===6){
      const x=L/2+(i===5?.12:-.12)
      plate(w,x,6.79,.746,L-.178,.614,i===5?'СИРИУС':'СЕРВИС',0x134482)
      caption(w,x,6.296,.797,L-.477,.199,'АВТОСЕРВИС','#134482','#ffe892')
    }
    if(!detail)continue
    for(const y of [7.415,7.64,7.855])w.bar(steel,[0,y,.014],[L,y,.014],.037,4)
    w.cylinder(steel,0,7.318,.013,.043,.561,.039,4)
  }
}
export function serviceCourt(g,b,detail){
  if(b.washUnit){
    const c=colours[b.washUnit]
    for(let i=0;i<b.p.length/2;i++){
      const w=side(g,b,detail,b.p,i),L=w.len
      cladding(w,0,L,-.051,b.h,c)
      w.box(c[1],L/2,b.h-.187,.029,L+.039,.398,.137)
      if(L>4&&L<8){
        if(b.h>4)shutter(w,L/2,.081,Math.min(3.627,L-.874),3.184,c[1])
        else face(w,c[1],L/2,1.297,.14,1.136,2.4,16)
      }
    }
    g.use('plain').horizontal(steel,b,b.h)
    return
  }
  const c=colours[b.wash.doorId]
  if(b.wash.next)sirius(g,b,detail)
  for(let i=b.wash.next?13:0;i<b.p.length/2;i++)frontage(g,b,detail,i,c)
  g.use('plain').horizontal(steel,b,b.h+.008)
  tunnel(g,b,detail,c,b.wash)
  if(b.wash.next)tunnel(g,b,detail,c,b.wash.next)
  for(const d of b.doors)entry(g,b,d,detail,c)
}
