import {Wall,turn} from './masonry.js'

// Local U points along the main elevation, V is positive towards the square.
// Coordinates and heights follow OSM building 29742 and its 39 components.
// The stage house has a pitched roof. The brickwork of the two tallest
// towers steps back several times, unlike the intersecting OSM solids.
const yaw=.356,q=Math.PI*.5
const brick=0xd46e44,terra=0xc8613a,apricot=0xd96e49,slate=0x59423e
const chalk=0xfff3d9,stone=0xeed8ac,green=0x277454,iron=0x253436
const glass=0x323d44,shade=0x461e19,slab=0x8e6d5f

function walls(b,far){
  const front=new Wall(b,1125.58,-309.13,yaw)
  const wall=(u,d,r=0)=>{
    const [x,,z]=front.point(u,0,d)
    return Object.assign(new Wall(b,x,z,yaw+r),{far})
  }
  const block=(l,r,back,d,h,color=brick,base=-.034)=>{
    front.box(color,(l+r)*.5,(base+h)*.5,(back+d)*.5,r-l,h-base,d-back)
  }
  return {front,wall,block,b,far}
}

// The upper windows are in pairs under a shared brick arch. Use a short
// elliptical head and narrow stone bands rather than a rectangular decal.
function arch(w,c,u,y,d,width,h,rise){
  const a=width*.5,t=y+h-rise
  w.rect(c,u,y+(h-rise)*.5,d,width,h-rise)
  if(w.far){
    w.batch.quad(c,w.point(u-a,t,d),w.point(u+a,t,d),w.point(u+a*.49,t+rise*.886,d),w.point(u-a*.49,t+rise*.886,d))
    return
  }
  for(const k of [-1,1]){
    w.batch.quad(c,w.point(u,t,d),w.point(u+k*a,t,d),
      w.point(u+k*a*.744,t+rise*.718,d),w.point(u,t+rise,d))
    if(width>3)w.batch.quad(c,w.point(u,t+rise,d),w.point(u+k*a*.744,t+rise*.718,d),
      w.point(u+k*a*.564,t+rise*.836,d),w.point(u+k*a*.277,t+rise*.966,d))
  }
}
function light(w,x,y,d,width=.71,h=1.688,flat=false,light=false){
  if(w.far){
    w.rect(glass,x,y+h*.5,d+.079,width,h)
    return
  }
  const c=light?0x735147:glass,r=flat?0:width*.46
  if(flat){
    w.rect(chalk,x,y+h+.073,d+.019,width+.27,.182)
    w.rect(c,x,y+h*.5,d+.037,width,h)
  }else{
    arch(w,chalk,x,y+h-r-.054,d+.023,width+.268,r+.276,r+.104)
    arch(w,c,x,y,d+.046,width,h,r)
  }
  const warm=light||Math.sin(x*5+w.x*.95+w.z*.661+w.angle*12+y*6)>.761
  w.rect(warm?0xdaaa6c:0x859195,x,y+h*.457,d+.053,width*.758,h*.694)
  w.rect(0x201c1a,x,y+h*.384,d+.059,width,.073)
  w.rect(0x1d1b19,x,y+h*.63,d+.061,width,.073)
  if(width>.798)w.rect(0x201c1a,x,y+h*.484,d+.067,.052,h*.968)
  w.rect(slab,x,y-.044,d+.078,width+.111,.088)
}
function twin(w,u,y,d,h=1.648,width=.838){
  if(!w.far)arch(w,0x995137,u,y-.137,d+.022,width*2+.418,h+.54,.821)
  for(const s of [-1,1])light(w,u+s*width*.592,y,d+.054,width,h)
  if(!w.far){
    w.rect(chalk,u,y+h*.49,d+.127,.106,h*1.059)
    w.rect(stone,u,y-.065,d+.14,width*2+.432,.116)
  }
}
function stripe(w,a,b,y,h,c=chalk,d=.024){
  w.rect(c,(a+b)*.5,y,d,b-a,h)
}
function battlements(w,a,b,h,n,d=.029,cream=false){
  if(!w.far){
    const step=(b-a)/n
    for(let i=0;i<n;++i){
      const x=a+(i+.5)*step
      w.rect(cream?chalk:brick,x,h+.236,d,step*.616,.5)
      w.rect(cream?chalk:stone,x,h+.492,d+.026,step*.689,.089)
    }
  }
  stripe(w,a,b,h-.114,.19,cream?stone:0x9c4635,d+.014)
}
function wing(w,n,pitch,y=12.254,window=true){
  const a=n*pitch*.5
  stripe(w,-a,a,.483,1.027,slate,.056)
  if(!w.far)for(const h of [3.771,6.967])stripe(w,-a,a,h,.119)
  if(window)for(let i=0;i<n;++i){
    const x=(i+.5-n*.5)*pitch
    if(!w.far){
      for(const k of [-1,1])light(w,x+k*.6,1.111,.087,.816,2.117,true)
      twin(w,x,4.421,.036)
    }
    twin(w,x,7.416,.043,window===2?2.871:2.396,1.064)
  }
  if(!w.far)stripe(w,-a,a,y-1.189,.137,stone)
  battlements(w,-a,a,y,n*4,.051)
}

function face(ctx){
  const {block,wall,far}=ctx
  block(-14.55,15.65,-9.41,-4.41,12.254)
  block(-9.46,8.52,-6,-.221,14.445)
  block(-14.58,-9.364,-7.411,-4.241,13.245,apricot)
  for(const [x,z,width,h] of [[-11.915,-4.232,5.271,13.245],[12.124,-4.408,7.012,12.254]]){
    const w=wall(x,z)
    wing(w,1,width,h)
  }
  const f=wall(.015,-.176)
  for(const k of [-1,1]){
    const x=k*5.464
    wing(wall(x,-.173),1,4.143,12.462)
    if(!far)for(let i=0;i<6;i++)f.rect(stone,k*(3.681+i*.727),12.54,.043,.384,.667)
  }
  stripe(f,-7.501,7.501,13.244,.877,stone,.088)
  battlements(f,-7.554,7.495,14.425,18,.116,true)
  const e=wall(-.118,.063)
  e.box(terra,0,9.122,-.077,6.789,6.898,.323)
  for(const k of [-1,1])e.box(chalk,k*3.247,9.663,.131,.56,6.12,.297)
  if(!far){
    light(e,0,7.558,.238,1.324,2.573)
    e.rect(chalk,0,11.047,.118,1.007,.981)
    e.rect(iron,0,11.047,.157,.697,.664)
    for(const k of [-1,1]){
      light(e,k*2.159,7.559,.246,.582,1.785)
      light(e,k*1.876,4.224,.226,.766,2.016,true)
      e.box(chalk,k*2.871,5.16,.378,.556,3.126,.537)
    }
    for(let i=-6;i<=6;++i)e.box(chalk,i*.523,7.427,1.731,.396,.532,.421)
    for(const k of [-1,1])for(let i=0;i<4;i++){
      const y=12.617+i*.621
      arch(e,chalk,k*(2.831-i*.503),y,.368,.316,.538,.143)
    }
  }
  e.box(chalk,0,6.86,.842,7.071,.744,1.964)
  const door=wall(-.125,5.813)
  door.box(chalk,0,1.958,-2.962,6.832,3.952,6.002)
  arch(door,0x51332d,0,.002,.071,4.109,3.096,1.638)
  arch(door,0x221b1d,0,.009,.113,3.84,2.998,1.587)
  if(!far){
    door.box(0x36211c,0,1.207,.158,1.985,2.398,.158)
    for(const k of [-1,1]){
      door.rect(0x48575c,k*.462,1.465,.267,.813,1.695)
      door.rect(0x967555,k*.462,1.613,.271,.784,.45)
      door.rect(0xecce8e,k*.462,1.79,.276,.603,.048)
      door.rect(iron,k*.462,1.979,.279,.818,.071)
      door.box(0xc89b5e,k*.096,1.087,.317,.046,.428,.059)
      door.rect(stone,k*2.737,.544,.109,1.29,1.088)
      door.box(chalk,k*3.225,1.78,-2.854,.43,3.591,6.098)
      const g=wall(k*3.527-.125,2.889,-k*q)
      for(let j=-2;j<=2;j++)g.rect(stone,j*.992,3.115,.061,.814,.083)
    }
    door.box(stone,0,3.842,-2.969,7.021,.18,6.26)
    battlements(door,-3.457,3.457,3.965,14,.113,true)
  }
  // White stepped surround, visible against the brick stage house.
  pediment(e,0,12.462,.103,6.964,4.332,7,true)
}

function pediment(w,x,y,d,l,h,n,white=false){
  const dy=h/n
  if(w.far){
    w.batch.quad(white?chalk:brick,w.point(x-l*.5,y,d),w.point(x+l*.5,y,d),w.point(x,y+h,d),w.point(x,y+h,d))
    return
  }
  for(let i=0;i<n;i++){
    const width=l*(1-i/n)
    w.box(white?chalk:terra,x,y+(i+.5)*dy,d,width,dy+.009,.283)
    if(white&&i<n-1)w.rect(terra,x,y+(i+.5)*dy,d+.244,width-l/n*1.489,dy+.017)
    if(!white)for(const k of [-1,1]){
      const a=l*.535/n
      w.box(chalk,x+k*(width-a)*.5,y+(i+1)*dy,d,a+.085,.183,.411)
    }
  }
}

function turret(ctx,u,d,r,h,roof,base,bays,needle=false){
  const {front,b,far}=ctx,[x,,z]=front.point(u,0,d)
  const n=far?8:r<1?10:r<2.75?14:16
  // Horizontal faces at the crown are visible from the wheel. The
  // hidden caps under the projecting ledges are never submitted.
  const body=(c,y,h,a,t=a,cap=false)=>{
    if(cap||!t)return b.cylinder(c,x,y,z,a,h,t,n,yaw)
    let u=[x+a*Math.cos(yaw),y,z+a*Math.sin(yaw)]
    let v=[x+t*Math.cos(yaw),y+h,z+t*Math.sin(yaw)]
    for(let i=1;i<=n;i++){
      const c0=Math.cos(yaw+turn*i/n),s0=Math.sin(yaw+turn*i/n)
      const U=[x+a*c0,y,z+a*s0],V=[x+t*c0,y+h,z+t*s0]
      b.quad(c,U,u,v,V,undefined,.818)
      u=U
      v=V
    }
  }
  body(terra,base,h-base,r)
  if(base<1)body(slate,.004,1.012,r+.039)
  body(chalk,h-1.575,.698,r+.038,r+.366)
  body(chalk,h-.904,.901,r+.351,r+.351,true)
  body(green,h-.021,roof,r+.234,0)
  if(needle){
    body(iron,h+roof-.241,1.25,.04)
    body(0xc59b42,h+roof+.409,.171,.123,.114)
  }
  if(far)return
  const count=Math.floor(r*4.091)
  for(let j=0;j<count;++j){
    const a=turn*j/count+yaw
    const f=new Wall(b,x,z,a,r+.024)
    for(const y of bays)light(f,0,y,.009,.684,1.759)
    for(let k=0;k<2;k++){
      const tooth=new Wall(b,x,z,a+k*Math.PI/count,r+.31)
      tooth.box(chalk,0,h-.097,.008,.342,1.209,.208)
      tooth.rect(terra,0,h-.889,.159,.217,.45)
    }
  }
  for(const y of bays.slice(1))body(stone,y-.419,.136,r+.034,r+.113)
  if(needle){
    body(chalk,h-5.369,.56,r+.077,r+.462,true)
    const vane=new Wall(b,x,z,yaw)
    vane.rect(0xaf8948,.038,h+roof+.864,.08,.723,.062)
    vane.rect(iron,.273,h+roof+.864,.081,.114,.29)
    vane.ring(0xd0a551,-.261,h+roof+.899,.082,.141,0,6)
  }
}

function flyTower(ctx){
  const {block,wall,front,far,b}=ctx
  const x=-.219
  block(-11.949,11.51,-46.93,-36.563,21.689,terra,9.24)
  for(const z of [-36.507,-47.015]){
    const f=wall(x,z,z< -40?Math.PI:0)
    pediment(f,0,21.651,.055,23.791,7.541,12)
    if(!far){
      f.ring(chalk,0,23.41,.331,1.116,0,17)
      f.ring(0x302427,0,23.41,.371,.815,0,17)
      for(let j=-2;j<=2;j++)light(f,j*1.436,24.616-.461*Math.abs(j),.346,.472,1.116)
    }
  }
  for(const k of [-1,1]){
    const p=(u,y,v)=>front.point(x+k*u,y,v)
    b.quad(green,p(12.021,21.679,-36.547),p(12.021,21.679,-46.971),
      p(0,29.085,-46.971),p(0,29.085,-36.547))
    const f=wall(x+k*11.778,-41.774,-k*q)
    stripe(f,-5.414,5.414,21.527,.169,slate,.142)
    if(!far)for(let j=-5;j<=5;j++)f.rect(0x7d3827,j*.833,21.277,.112,.166,.326)
    turret(ctx,x+k*11.627,-36.578,.796,22.017,2.053,17.42,[])
    turret(ctx,x+k*11.593,-46.513,.788,22.03,1.761,17.42,[])
    turret(ctx,k*11.364,-29.925,2.063,21.696,3.717,9.25,[16.739])
    block(x+k*9.144-2.214,x+k*9.144+2.214,-36.664,-30.004,21.606,brick,9.201)
  }
}

function lookout(ctx){
  const {block,wall,far,b}=ctx
  // The tall eastern tower has a narrower shaft and outward corbels
  // with three pointed recesses on every side of the crown.
  const x=16.875,z=-13.737,r=3.588
  block(x-r,x+r,z-r,z+r,17.608,brick)
  block(x-r-.829,x+r+.829,z-r-.829,z+r+.829,21.677,brick,19.812)
  for(let k=0;k<4;k++){
    const a=-k*q
    const f=wall(x-r*Math.sin(a),z+r*Math.cos(a),a)
    const p=(u,y,v)=>f.point(u,y,v)
    b.quad(brick,p(-r,17.372,0),p(r,17.372,0),p(r+.832,19.819,.832),p(-r-.832,19.819,.832))
    stripe(f,-4.58,4.58,21.65,.192,chalk,.887)
    if(!far){
      f.box(slab,0,21.453,.874,9.051,.193,.236)
      stripe(f,-r,r,.46,.974,slate,.04)
      for(let j=0;j<3;j++){
        const u=(j-1)*2.376
        const base=17.416,h=3.172,half=.814
        const y=base+h-.89
        b.quad(shade,p(u-half,base,.071),p(u+half,base,.071),p(u+half,y,.93),p(u-half,y,.93))
        b.quad(shade,p(u-half,y,.93),p(u+half,y,.93),p(u,y+.89,.93),p(u,y+.89,.93))
        b.quad(0x8c9395,p(u-.182,18.061,.337),p(u+.182,18.061,.337),
          p(u+.182,18.761,.612),p(u-.182,18.761,.612))
      }
      if(!k){
        f.rect(chalk,2.036,11.29,.046,.928,1.192)
        f.rect(iron,2.036,11.29,.083,.614,.889)
      }
      if(k===1){
        for(const u of [-2.145,0,2.145]){
          for(const y of [4.297,7.738,11.347,14.912])light(f,u,y-.285,.187,.614,1.711)
        }
      }
    }
  }
  turret(ctx,x,z,3.223,26.328,3.602,21.66,[21.782])
}
function wings(ctx){
  const {wall,block,b,far}=ctx
  block(-19.061,18.212,-34.263,-7.428,12.377)
  block(-17.642,21.742,-46.892,-34.225,13.218)
  block(-21.301,-17.227,-46.021,-34.264,12.919)
  block(-18.866,18.024,-53.379,-46.811,13.005)
  for(const k of [-1,1]){
    const r=k<0?-19.312:18.269
    const e=wall(r,k<0?-26.861:-26.208,-k*q)
    wing(e,4,3.633,12.35)
    const a=wall(r,k<0?-10.366:-9.215,-k*q)
    wing(a,1,k<0?5.88:2.965,12.09)
    if(k<0){
      const f=wall(-16.871,-7.312)
      wing(f,1,4.79,12.358)
      const g=wall(-14.501,-6.606,q)
      stripe(g,-1.748,1.749,.466,.937,slate)
    }
  }
  // Square corner towers of the stage service wing.
  for(const [x,z,r,h] of [[20.662,-37.022,2.668,18.491],[15.388,-53.795,2.68,18.591],
    [-17.224,-53.518,2.936,18.439],[-.015,-53.931,2.659,15.383]]){
    block(x-r,x+r,z-r,z+r,h,apricot)
    b.cylinder(green,...ctx.front.point(x,h-.16,z),r*1.571,2.918,0,4,yaw+Math.PI*.25)
    for(let i=0;i<4;i++){
      const a=i*q
      const f=wall(x-r*Math.sin(a),z+r*Math.cos(a),a)
      stripe(f,-r,r,h-.524,.563,stone,.078)
      if(!far){
        for(let j=-2;j<=2;j++)f.rect(chalk,j*.841,h-1.036,.093,.379,.452)
        for(const y of [1.316,4.866,8.44,11.966])light(f,0,y,.041,.812,1.753)
        if(h>16)for(const k of [-1,1])light(f,k*.807,h-3.492,.041,.869,1.841)
        stripe(f,-r,r,.472,1.016,slate,.07)
      }
    }
  }
  if(!far){
    wing(wall(7.651,-53.437,Math.PI),3,3.323,12.839)
    wing(wall(-8.384,-53.432,Math.PI),3,3.741,12.812)
    wing(wall(21.817,-43.273,-q),2,3.395,12.817)
    wing(wall(-21.38,-40.833,q),2,4.711,12.787)
  }
  const f=wall(18.255,-26.189,-q)
  for(let i=-1;i<=1;i++)f.rect(0x442721,i*2.56,1.347,.227,1.821,2.693)
  if(!far){
    f.box(0x513f38,0,3.132,.683,8.339,.119,1.345)
    for(let i=-1;i<=1;i++){
      const x=i*2.56
      f.rect(0x696768,x,1.603,.29,1.659,1.91)
      f.rect(iron,x,1.433,.339,.062,2.371)
    }
  }
  // A low western corner tower and the thin off-axis steeple behind it.
  block(-19.276,-14.61,-12.779,-7.391,14.547,apricot)
  b.cylinder(green,...ctx.front.point(-16.958,14.482,-10.097),3.897,2.989,0,4,yaw+.785)
  for(const f of [wall(-16.958,-7.341),wall(-19.311,-10.097,q)]){
    for(const y of [3.19,7,13.824])stripe(f,-2.36,2.36,y,.179,chalk,.087)
  }
  const pillar=wall(-19.274,-16.849,q)
  stripe(pillar,-3.734,3.717,.47,1.065,slate,.084)
  if(!far){
    for(const y of [1.32,4.691,7.913,10.368])light(pillar,0,y,.041,.687,1.214)
    for(const k of [-1,1])stripe(pillar,k*2.886-.279,k*2.886+.279,6.113,12.328,0x96432c)
  }
  turret(ctx,-15.253,-16.894,3.015,16.02,1.101,12.143,[])
  turret(ctx,-15.284,-16.94,2.363,21.714,10.403,15.472,[16.613],true)
  turret(ctx,-22.673,-35.431,1.927,18.603,10.45,.004,[1.303,4.564,7.513,10.717,14.256],true)
}

function castle(b,far){
  const ctx=walls(b,far)
  wings(ctx)
  face(ctx)
  flyTower(ctx)
  lookout(ctx)
  turret(ctx,-9.327,-1.078,2.091,15.502,2.319,0,[1.306,4.621,7.921,11.112])
  turret(ctx,8.291,-1.284,2.298,15.503,2.417,0,[1.306,4.621,7.921,11.112])
}

export function theatre(b){castle(b,false)}
export function distantTheatre(b){castle(b,true)}
