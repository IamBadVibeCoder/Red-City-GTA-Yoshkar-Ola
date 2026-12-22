import {edge} from '../geo/blocks.js'
import {tileUV} from './district-textures.js'
import {venueWall,caption,doors,steps} from './venue-parts.js'
import {entryWalk} from './entry-walk45.js'

const white=0xecebe4,iron=0x343b3c,steel=0x929996,red=0xc62324,mint=0x75b7ae
function masonry(w,l,r,b,t,d,tone,tile=1){
  const n=Math.max(1,Math.round((r-l)/3.41)),width=(r-l)/n
  const p=(u,y)=>w.point(u,y,d)
  const batch=w.g.use('district')
  for(let i=0;i<n;i++){
    const a=l+i*width
    batch.quad(tone,p(a,b),p(a+width,b),p(a+width,t),p(a,t),tileUV(tile))
  }
}
function glass(w,u,y,d,width,h,count,sash=white){
  w.rect(iron,u,y,d,width+.07,h+.08)
  const span=width/count
  for(let j=0;j<count;j++){
    const x=u+(j+.5-count*.5)*span
    w.rect(sash,x,y,d+.014,span-.005,h)
    const p=(i,k)=>w.point(x+i*(span-.093),y+k*(h-.128),d+.023)
    w.g.use('district').quad(0xc8d4d7,p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5),tileUV(20+(j+3)%9,0))
    if(w.detail)w.rect(sash,x,y+h*.268,d+.034,span,.058)
  }
  w.box(steel,u,y-h*.5,d+.082,width+.176,.067,.185)
}
function metalDoor(w,x,h,d,color){
  w.rect(0x302e2c,x,h+1.092,d,1.215,2.184)
  w.rect(color,x,h+1.059,d+.022,1.102,2.072)
  w.box(0xd0c8ab,x-.411,h+1.047,d+.059,.056,.217,.071)
  w.ring(0xe4b442,x,h+1.531,d+.033,.106)
}
function signboard(w,x,y,d,width,h,text,bg,ink='#fff6ed'){
  w.box(iron,x,y,d,width+.033,h+.047,.088)
  caption(w,x,y,d+.052,width,h,text,bg,ink)
}
function shops(w,L,i){
  const {magnit,semol,dairy}=w.g.world.sites.oraya74.gates
  const supermarket=i<=3
  masonry(w,0,L,-.145,4.255,0,supermarket?0xd9d8d1:0xd9d5c9,supermarket?7:1)
  w.box(0x6a6b63,L*.5,4.255,.031,L+.042,.135,.161)
  w.rect(0x655f57,L*.5,.179,.014,L,.516)
  if(supermarket){
    w.box(red,L*.5,3.911,.091,L+.055,.597,.203)
    w.rect(0xb6b8b4,L*.5,.65,.021,L,.592)
    for(let j=1;j<4;j++)w.rect(0x888f8c,L*.5,j*.892,.036,L,.019)
    for(let j=1;j*1.467<L;j++)w.rect(0xa1a5a0,j*1.467,1.914,.037,.018,3.335)
    if(i===0){
      const x=magnit.oraya74.u
      w.rect(0x4c4946,x,1.35,.05,5.585,2.698)
      doors(w,x,.017,.089,2.505,2.419,white,0xa8b5b3,2)
      for(const sign of [-1,1]){
        glass(w,x+sign*2.013,1.264,.122,1.397,2.339,1)
        w.box(red,x+sign*2.984,1.779,.939,.377,3.597,1.919)
        w.box(0x8c2021,x+sign*2.993,.143,.939,.441,.326,2.013)
      }
      w.box(0xc8c9c4,x,2.979,.933,6.352,.484,1.964)
      w.box(white,x,3.696,1.868,6.424,1.312,.228)
      caption(w,x,3.677,2.005,5.699,1.029,'М   МАГНИТ','#efefeb','#bb1720')
      if(w.detail){
        w.box(white,x,2.726,1.134,3.138,.061,.215)
        w.rect(0xf4be19,x+.631,1.41,.178,.393,.566)
      }
    }
    if(i===1){
      glass(w,L*.49,1.91,.094,L-2.616,1.845,17)
      w.box(white,L*.49,.884,.193,L-2.453,.133,.436)
      caption(w,8.29,3.87,.222,10.624,.449,'УНИВЕРСАМ  •  МАГНИТ','#c12a2c')
    }
    return
  }
  const shade=i===7||i===4||i===5?mint:0xadaba0
  w.rect(shade,L*.5,.566,.032,L,1.28)
  if(i===6){
    const d=semol,x=d.oraya74.u
    const h=d.stairs.height
    steps(w,x,d.stairs,true)
    metalDoor(w,x,h,.083,0x41494b)
    w.box(0xe6e1d7,x,3.016,.873,3.859,.313,1.813)
    w.box(0x256073,x,3.175,.877,3.915,.102,1.855)
    caption(w,x,3.018,1.802,3.711,.292,'СЕМОЛ   •   ПРОДУКТЫ','#275e70')
    caption(w,x+.917,2.042,.061,.541,.415,'34','#1b4776')
    for(const u of [x+3.263,x+6.719])glass(w,u,1.866,.067,2.076,1.438,2)
    if(w.detail){
      w.box(0xb7b6ac,x+5.183,3.211,.245,.908,.577,.499)
      w.ring(0x786f65,x+5.19,3.21,.515,.221,.153)
    }
  }else if(i===7){
    const x=dairy.oraya74.u
    metalDoor(w,x,.049,.091,0x344648)
    glass(w,x+2.331,1.725,.069,1.728,1.218,1)
    glass(w,x-2.918,1.739,.068,1.166,1.174,1)
    caption(w,x-.991,2.21,.086,.519,.316,'34','#194174')
    caption(w,2.851,3.388,.084,4.478,.605,'ШОКТА','#e5e3d8','#28294f')
  }
}
export function magnit74(g,b,detail){
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i)
    shops(venueWall(g,b,detail,e),e.length,i)
  }
  g.use('plain').horizontal(0x737771,b,b.h+.006)
  if(detail)for(const d of b.doors)entryWalk(g,d,b,false)
}

function glassPorch(w,x,heat){
  const pale=0xd4d8d6,width=heat?4.358:3.638
  w.box(0x596060,x,1.219,.648,width,2.526,1.286)
  glass(w,x,1.287,1.301,width-.033,2.458,5,pale)
  doors(w,x,.037,1.353,1.865,2.378,pale,0xacc0c6)
  for(const sign of [-1,1]){
    w.box(white,x+sign*width/2,1.246,.665,.092,2.55,1.321)
    w.box(0x8e9da0,x+sign*width/2,1.313,.719,.128,2.22,1.127)
  }
  w.box(white,x,2.716,.767,width+.396,.377,1.66)
  signboard(w,x-.817,2.729,1.626,width*.54,.319,heat?'ГазТеплоСтрой':'СТАННУМ','#244175')
  if(heat)caption(w,x+1.231,2.733,1.611,1.488,.328,'ТЕПЛО 112','#f7f1e4','#ae5429')
  if(w.detail){
    w.rect(0xe0dec9,x-.42,1.562,1.419,.315,.377)
    w.box(steel,x,2.914,.747,width+.455,.054,1.788)
    w.box(0x504a42,x,.032,1.669,1.883,.055,.557)
  }
}
function poolDoor(w,x,d){
  const h=d.stairs.height
  steps(w,x,d.stairs,false)
  w.rect(0x343a3b,x,h+1.182,.081,1.649,2.364)
  w.rect(0x51b9c9,x,h+1.17,.102,1.497,2.186)
  w.box(steel,x,2.649,.565,2.124,.156,1.215)
  caption(w,x,h+1.804,.119,1.416,.271,'АКУЛЁНОК','#d2eef1','#126080')
  w.ring(white,x-.081,h+1.233,.13,.433,0,13,0,Math.PI*2,.537)
  w.ring(iron,x+.146,h+1.28,.136,.049)
  for(let i=0;i<3;i++)w.ring(white,x+.259+i*.101,h+1.369+i*.099,.146,.039+i*.021,.021+i*.021,8)
  w.box(white,x+.679,h+1.173,.132,.034,.374,.064)
  caption(w,x-.46,2.369,.122,.416,.212,'66','#203e72')
}
function studio(w,x,d,anna){
  const s=d.stairs
  steps(w,x,s,false)
  const tone=anna?0xcb9b84:0x28272a
  masonry(w,x-4.429,x+4.426,0,3.184,.149,0x84898a)
  glass(w,x,1.578,.192,8.314,1.663,7,white)
  doors(w,x,s.height,.271,1.349,2.297,white,0xaab4bc,1)
  signboard(w,x,2.782,.323,anna?4.638:5.798,.673,anna?'ANNA KOCHEVA STYLE':'СТУДИЯ   •   DARYA GULINA',anna?'#dcc5b9':'#211f20',anna?'#673325':'#f3eddf')
  w.rect(tone,x,1.379,.312,.747,.161)
  if(w.detail){
    w.ring(white,x-.199,1.295,.32,.214,.207)
    w.box(0x637277,x+4.097,1.668,.344,.119,3.423,.151)
    for(const k of [-1,1])w.box(white,x+k*2.7,.741,.234,2.723,.094,.343)
  }
}

// These are two commercial faces of occupied apartment houses, opposite
// one another across the parking courtyard. The home entrances stay intact.
export function orayaShops(g,b,e,i,detail){
  const w=venueWall(g,b,detail,e)
  for(const d of b.doors){
    const row=d.oraya74
    if(!row||row.i!==i)continue
    const {u,key}=row
    if(key==='pool')poolDoor(w,u,d)
    else if(key==='alarm'||key==='heat')glassPorch(w,u,key==='heat')
    else studio(w,u,d,key==='style')
  }
  if(i===0&&b.id===23225)caption(w,2.257,3.373,.287,.746,.379,'64','#2150a0')
  if(i===1&&b.id===13555&&detail){
    for(let x=3.63;x<e.length-1.6;x+=3.749){
      if(b.doors.some(d=>d.oraya74&&Math.abs(d.oraya74.u-x)<2.956))continue
      w.rect(iron,x,.651,.133,1.028,.617)
      w.box(white,x,.976,.177,1.172,.057,.168)
    }
  }
}
