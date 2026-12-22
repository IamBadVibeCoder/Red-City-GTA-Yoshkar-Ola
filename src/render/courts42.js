import {forestPlants71} from './yard-walls71.js'
import {random} from './mesh.js'
import {Wall,turn} from './masonry.js'

const curbs=[0xbbaea0,0x94897c,0xa48069,0xb6b29f]
const petals=[0xb75931,0xc69438,0xc79a80,0x994c32]
const foliage=[0x79733c,0x667138,0x575830,0x444d2e,0x746132]

// The rim and the soft soil share the same 13 cm step used by the walker.
// Low details retain the four edges and planting. Individual dry leaves and
// remaining flowers are budgeted per planter, including very large beds.
function bed(w,p,detail){
  const {width:l,depth:d}=p
  const rim=curbs[p.style%4]
  if(p.lesnaya71)forestPlants71(w,p,detail)
  const rng=random(Math.floor(p.x*71+p.z*39))
  w.box(0x513b2b,0,.051,0,l,.159,d)
  if(p.kitchenGarden75){
    // Nolka 38 has low planting rows without concrete kerbs.
    const n=Math.floor(l/(detail?.491:1.074))
    for(let i=0;i<n;i++)for(const s of [-1,1]){
      const x=l*((i+.516+rng()*.105)/n-.5)
      const h=.231+rng()*.134
      const color=foliage[(i+(s===1?2:4))%5]
      w.box(color,x,.137+h*.411,s*.214,l/n*.943,h,.482)
      if(detail)w.box(0x69713d,x-.086,.132+h*.64,s*.184,.236,h,.271)
    }
    return
  }
  for(const s of [-1,1]){
    w.box(rim,0,.061,s*(d-.085)*.5,l,.19,.085)
    w.box(rim,s*(l-.085)*.5,.061,0,.085,.19,d-.17)
  }
  const n=Math.min(56,Math.ceil(l*d*2.7))
  for(let i=0;i<n;i++){
    const u=(rng()-.5)*(l-.462),v=(rng()-.5)*(d-.419)
    const h=.114+rng()*.242,tint=foliage[i%5],color=petals[(p.style+i)%4]
    const x=.096+rng()*.122,r=.046+rng()*.043,t=.13+h
    if(!detail&&i%3)continue
    for(const dir of [1,-1]){
      const a=w.point(u-dir*.068,.123,v-.048),b=w.point(u+dir*.074,.123,v+.056)
      const c=w.point(u+dir*x,t,v+.116),e=w.point(u-dir*x,t-.013,v-.083)
      w.batch.quad(tint,a,b,c,e)
      w.batch.quad(tint,e,c,b,a)
    }
    if(i%3!==1){
      const a=w.point(u-r,t,v),b=w.point(u,t+r*.3,v+r),c=w.point(u+r,t,v),e=w.point(u,t+r*.52,v-r)
      w.batch.quad(color,a,b,c,e)
      if(detail)w.batch.quad(color,e,c,b,a)
    }
  }
}

export function flowerBeds(g,x,z,within,detail){
  if(!g.world.layers.planters)return
  for(const p of g.world.near(x,z,96,'planters')){
    if(within(p.x,p.z))bed(new Wall(g.use('plain'),p.x,p.z,p.ang),p,detail)
  }
}

// Painted side plates on the balance beam in the Meditsinskaya yard.
// The two plywood profiles sit inside the width of the seats.
function elephant(w,detail){
  const blue=0x40a1d3
  for(const side of [-1,1]){
    const z=side*.128
    const disk=(u,v,r,color,layer=0,aspect=1)=>w.ring(color,u*side,v,z+side*layer,r,0,detail?14:7,0,turn*side,aspect)
    disk(-.144,.728,.521,blue,0,.681)
    disk(.286,.88,.315,blue,.004)
    for(const x of [-.526,.12])w.box(blue,side*x,.469,z,.183,.348,.039)
    const tip=[[.501,.848],[.568,.639],[.701,.594],[.751,.673]]
    for(let i=1;i<tip.length;i++){
      const pt=([x,y])=>[side*x,y,z]
      w.bar(blue,pt(tip[i-1]),pt(tip[i]),.082,6)
    }
    if(!detail)continue
    disk(.096,.892,.183,0x275083,.011,1.18)
    disk(.096,.892,.158,0x75b8d5,.015,1.17)
    disk(.395,.949,.051,0xffefd7,.012)
    disk(.411,.942,.031,0x1a3245,.017)
    w.bar(blue,[-side*.563,.799,z],[-side*.718,.578,z],.024,4)
  }
}
export function balance(w,c,detail,painted=false){
  if(painted)elephant(w,detail)
  w.cylinder(0x575958,0,0,0,.196,.535,.159,7)
  w.bar(c[1],[-1.535,.355,0],[1.535,.652,0],.088,4)
  for(const s of [-1,1]){
    const y=.546+s*.127
    w.box(c[0],s*1.334,y,0,.435,.076,.412)
    w.box(c[2],s*1.539,y+.101,0,.048,.212,.41)
    w.bar(c[3],[s*.994,y,0],[s*.994,y+.269,0],.026,5)
    w.box(c[3],s*.994,y+.257,0,.049,.051,.435)
    if(detail)w.cylinder(0x373936,s*1.34,.011,0,.187,.117,.198,8)
  }
}

// Three posts support two bars. The gaps beneath both bars stay open.
export function workout(w,style,detail){
  const pole=[0x235297,0x3667a1,0x313336,0xa64131][style]
  const bar=style===1||style===3?0xe8c04a:0xbf3927
  for(const x of [-1.57,0,1.57]){
    const h=x>0?2.11:2.45
    w.cylinder(pole,x,0,0,.067,h,.067,detail?8:5)
    if(detail){
      w.cylinder(0x444549,x,h-.009,0,.073,.028,.049,7)
      w.cylinder(0x959698,x,0,0,.104,.047,.097,8)
    }
  }
  for(const k of [-1,1]){
    const y=k<0?2.339:1.999
    w.bar(bar,[0,y,0],[1.57*k,y,0],.024,5)
    if(detail)for(const u of [0,1.57*k])w.cylinder(bar,u,y-.044,0,.078,.092,.078,8)
  }
}

// A drying sheet folds over the line. The lower edge hangs freely,
// leaving the ground clear like the other courtyard washing lines.
export function clothesline(w,detail,linen=false){
  if(linen&&detail){
    // Offset alternating folds from the catenary. The edge nearest the
    // pegs is taut. The centre and hem of the fabric are much looser.
    const panels=16,bands=7
    function point(j,k){
      const f=j/panels,t=k/bands,slack=4*f*(1-f),drop=1.061+.293*slack
      const u=-1.138+f*2.087+t*((.5-f)*.176+.036*Math.sin(j+t))
      const wave=Math.sin(7.7*t-4.1*slack+.71*f)
      const y=2.116+.029*Math.abs(u)-t*drop+.037*t*Math.sin(j*1.35)
      return w.point(u,y,.27+Math.sin(j*1.726+t*2.6)*(.015+t*.037)+t*slack*(.36+.122*wave))
    }
    for(let j=0;j<panels;j++)for(let k=0;k<bands;k++){
      const a=point(j,k),b=point(j+1,k),c=point(j+1,k+1),d=point(j,k+1)
      const tint=k===0?0xf8edf6:0xd9cfeb
      w.batch.quad(tint,d,c,b,a,undefined,.911)
      w.batch.quad(tint,c,d,a,b,undefined,.911)
    }
    for(const j of [0,5,11,16])w.box(0xd4a15b,-1.138+j/panels*2.087,2.119,.275,.046,.15,.051)
    for(const s of [-1,1])for(const d of [-1,1]){
      w.bar(0x9ca5a3,[s*1.7,2.133,0],[s*1.7,.024,d*.384],.032)
      w.bar(0x727d7b,[s*1.7,1.52,0],[s*1.7,1.52,d*.116],.021)
    }
  }
  for(const s of [-1,1]){
    w.cylinder(0x59645f,s*1.7,0,0,.05,2.171,.051,5)
    w.box(0x64716a,s*1.7,2.15,0,.071,.061,1.301)
    if(detail)for(const d of [-1,1])
      w.bar(0x827664,[s*1.7,1.86,0],[s*1.7,2.144,.415*d],.019,4)
  }
  if(detail)for(let i=-2;i<=2;i++)for(const s of [-1,1])
    w.bar(0x8d8377,[s*1.7,2.149,i*.27],[0,2.103+.018*i,i*.27],.008,3)
}

export function carousel(w,c,detail){
  w.cylinder(0x545554,0,.013,0,.175,.94,.171,7)
  w.cylinder(c[1],0,.163,0,1.18,.091,1.186,detail?18:12)
  w.cylinder(c[0],0,.954,0,.252,.073,.236,9)
  for(let j=0;j<4;j++){
    const a=turn*j/4,u=Math.cos(a),v=Math.sin(a)
    w.bar(c[3],[.99*u,.24,.99*v],[.99*u,.862,.99*v],.031,5)
    w.bar(c[3],[.99*u,.862,.99*v],[.094*u,.862,.094*v],.031,5)
    w.box(c[2],.898*u,.472,.898*v,j%2?.551:.379,.084,j%2?.379:.551)
    if(detail)w.box(c[0],.898*u,.347,.898*v,.116,.295,.116)
  }
}
