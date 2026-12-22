import {sosnyPoles} from './sosny-walls72.js'
import {yardLights71,forestPlay71} from './yard-walls71.js'
import {arcLadder} from './arc-ladder46.js'
import {arenaTrack} from './druzhba-track.js'
import {archedShelter} from './nursery-east-elevations44.js'
import {veranda} from './yasnaya-elevations44.js'
import {balance,carousel,flowerBeds,clothesline,workout} from './courts42.js'
import {rinkLamps} from '../geo/sombathei.js'
import * as T from 'three'
import {canopySeat} from './parkway.js'
import {parkPaving} from './gardens.js'
import {gamePoint,goalHalf,goalHeight,petrovFence} from '../geo/recreation.js'
import {Wall,turn} from './masonry.js'
import {canvasTexture,random} from './mesh.js'

const white=0xf5edd5,wood=0xb47d48,iron=0x4d5650,black=0x2d3536
const playColors=[
  [0x367a96,0xc45c31,0xecbe55,0x569b6a],
  [0x3c886d,0xc7a13c,0xdee4d9,0xc65232],
  [0xc49349,0x547e75,0x66858a,0xd66a35],
  [0x345389,0x629953,0xf0af32,0xc84137],
  [0x833f30,0x4288a3,0xe29d3c,0xa95d3a],
  [0x307b6b,0x336854,0x377c67,0x347455],
  [0xe3bb42,0x37527c,0x37527c,0x37527c]
]
export function recreationMaterials(){
  const grain=new Uint8Array(128*128*4),rng=random(32648)
  for(let i=0;i<grain.length;i+=4){
    const c=203+Math.floor((rng()+rng()-.91)*41)
    grain[i]=grain[i+1]=grain[i+2]=c;grain[i+3]=255
  }
  const rubber=new T.DataTexture(grain,128,128)
  rubber.wrapS=rubber.wrapT=T.RepeatWrapping
  rubber.magFilter=T.LinearFilter
  rubber.minFilter=T.LinearMipMapLinearFilter
  rubber.generateMipmaps=true
  rubber.needsUpdate=true
  const mesh=typeof document==='undefined'?null:canvasTexture(128,128,(c,w,h)=>{
    c.fillStyle='#fffcf0'
    for(let i=0;i<128;i+=8){
      c.fillRect(i,0,.81,h)
      c.fillRect(0,i,128,.72)
    }
  })
  const court=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:rubber})
  court.userData.planar=true
  const wire={map:mesh,side:T.DoubleSide,vertexColors:true}
  const fineNet=new T.MeshLambertMaterial({...wire,transparent:true,opacity:.66,depthWrite:false})
  fineNet.forceSinglePass=true
  return {court,net:new T.MeshLambertMaterial({...wire,alphaTest:.296}),fineNet}
}
function patch(w,c,u,v,dx,dz,y=-.012){
  const l=u-dx/2,r=u+dx/2,a=v-dz/2,b=v+dz/2
  const W=dx/2.6,H=dz/2.6
  w.batch.quad(c,w.point(l,y,a),w.point(r,y,a),w.point(r,y,b),w.point(l,y,b),
    [0,0,W,0,W,H,0,H])
}
function net(w,color,x,z,u,v,lo,h){
  const length=Math.hypot(u-x,v-z)*.565,H=(h-lo)*.565
  w.batch.quad(color,w.point(x,lo,z),w.point(u,lo,v),w.point(u,h,v),w.point(x,h,z),
    [0,0,length,0,length,H,0,H])
}
function basketball(w,mesh,x,k,detail){
  const start=x+.51*k,board=x-.745*k
  w.box(iron,start,1.73,0,.123,3.54,.125)
  w.bar(iron,[start,2.52,0],[board,3.17,0],.066,4)
  w.box(white,board,3.443,0,.083,1.06,1.81)
  if(!detail)return
  const rim=board-.299*k
  w.box(0xb4452b,board-.051*k,3.298,0,.027,.441,.683)
  w.box(white,board-.076*k,3.298,0,.031,.363,.603)
  for(let j=0;j<10;j++){
    const a=turn*j/10,A=a+turn/10
    const p=(a,r,y)=>w.point(rim+Math.sin(a)*r,y,Math.cos(a)*r)
    const b=p(a,.232,3.072),d=p(A,.232,3.072)
    w.batch.quad(0xd45330,b,d,p(A,.232,3.028),p(a,.232,3.028))
    mesh.batch.quad(0xd9d8ca,b,d,p(A,.14,2.73),p(a,.14,2.73),[0,0,.09,0,.09,.19,0,.19])
  }
}
function goal(w,mesh,p,x,k,detail){
  const R=goalHalf(p),H=goalHeight(p)
  const rear=x+.93*k
  const color=p.kind==='rink'?0xd73325:white
  for(const z of [-R,R]){
    w.box(color,x,H*.5,z,.106,H,.111)
    if(!detail)continue
    w.box(0xc0bda6,rear,H*.49,z,.054,H*.983,.053)
    w.bar(0xcac8b1,[x,H,z],[rear,H*.97,z],.033,4)
    net(mesh,0xcfdbca,x,z,rear,z,.042,H*.973)
    if(p.kind==='petrov')for(let j=0;j<4;j++)w.box(0x235263,x,.138+j*.503,z,.111,.251,.116)
  }
  w.box(color,x,H,0,.104,.112,2*R+.114)
  if(detail)net(mesh,0xc7cfbd,rear,-R,rear,R,.04,H*.98)
}
function yardFence(g,w,mesh,p,detail){
  const paving=g.use('paving')
  const walk=(x,z,u,v,width=2.27)=>{
    const a=gamePoint(p,x,z),b=gamePoint(p,u,v)
    paving.strip(0xe4cbb2,a.x,a.z,b.x,b.z,width,-.023,4,.2)
  }
  for(const k of [-1,1]){
    walk(-23.56,k*11.44,23.56,k*11.44)
    walk(k*22.48,-11.44,k*22.48,11.44)
    walk(k*14.55,k*9.31,k*22.61,2.38)
  }
  for(const [x,z,u,v] of petrovFence){
    const n=Math.ceil(Math.hypot(u-x,v-z)/2.615)
    const c=0x2d4d49
    for(let j=0;j<=n;j++){
      w.box(c,x+(u-x)*j/n,2.505,z+(v-z)*j/n,.076,5.04,.082)
    }
    w.bar(c,[x,4.981,z],[u,4.981,v],.052,4)
    if(detail){
      net(mesh,0x38584f,x,z,u,v,.063,5.02)
      w.bar(c,[x,3.026,z],[u,3.026,v],.024,4)
    }
  }
  if(!detail)return
  const q=gamePoint(p,0,-9.6)
  g.sign('ПЕТРОВА, 20',q.x+.091*w.sin,2.04,q.z-.091*w.cos,w.sin,-w.cos,
    2.118,.444,'#264e53')
  for(const k of [-1,1]){
    w.box(0x545e5d,k*10.54,3.27,-9.646,.117,6.54,.127)
    w.box(0x50585d,k*10.54,6.33,-9.51,.64,.33,.182)
    w.rect(0xf4ddae,k*10.54,6.33,-9.403,.538,.253)
  }
}
function playFence(w,mesh,p,detail){
  for(const [x,z,u,v] of p.enclosure){
    const count=Math.ceil(Math.hypot(u-x,v-z)/2.56)
    for(let i=0;i<=count;i++)
      w.box(0x26554a,x+(u-x)*i/count,1.35,z+(v-z)*i/count,.073,2.74,.073)
    w.bar(0x285b48,[x,2.69,z],[u,2.69,v],.04,4)
    if(detail){
      net(mesh,0x294e36,x,z,u,v,.052,2.69)
      w.bar(0x456655,[x,.098,z],[u,.098,v],.016,4)
    }
  }
}

function pitch(g,p,detail,w,surface){
  const X=p.width*.5,Z=p.depth*.5
  const basket=p.kind==='basket'||p.kind==='court'
  const racket=p.kind==='volley'||p.kind==='tennis'
  const sand=p.kind==='field'&&p.area===-3
  const color=sand?0xb99d69:p.kind==='petrov'?0x35768f:
    p.kind==='rink'?0x8c9497:p.kind==='skate'?0x948e86:p.kind==='tennis'?0xacc092:
    basket?[0xa36049,0x9a6658,0x4f7868,0x428289][p.style]:0x648849
  const mesh=new Wall(g.use(p.enclosure?'fineNet':'net'),p.x,p.z,p.ang)
  if(p.ruemTrack||p.schoolBasket){
    for(const k of [-1,1]){
      if(p.schoolBasket)basketball(w,mesh,k*X,k,detail)
      else goal(w,mesh,p,k*X,k,detail)
    }
    return
  }
  if(p.enclosure){
    playFence(w,mesh,p,detail)
    patch(surface,sand?0xb7a164:0x9b5146,0,0,p.width+3.14,p.depth+2.02,-.022)
  }
  if(p.redBoards)repairedBoards(g,w,p,detail)
  else if(p.apron)patch(surface,p.apron.color,0,0,p.apron.width,p.apron.depth,-.019)
  else if(p.kind==='petrov')patch(surface,color,0,0,42.22,19.28,-.019)
  else patch(surface,color,0,0,p.width+1.275,p.depth+1.091,-.019)
  if(sand){
    for(const k of [-1,1])goal(w,mesh,p,k*X,k,detail)
    return
  }
  if(!p.redBoards&&['football','field','multi'].includes(p.kind)){
    const n=Math.min(14,Math.max(4,Math.round(p.width/4)))
    for(let i=0;i<n;i+=2)
      patch(surface,0x6d934f,-X+p.width*(i+.5)/n,0,p.width/n,p.depth,-.016)
  }
  const stripe=g.use('stripes')
  const line=(u,d,v,e,width=.089,tint=white)=>{
    const a=gamePoint(p,u,d),b=gamePoint(p,v,e)
    stripe.strip(tint,a.x,a.z,b.x,b.z,width,.003,1,.022)
  }
  function arc(x,y,r,first,last,n,tint=white){
    for(let j=0;j<n;j++){
      const a=first+(last-first)*j/n,b=first+(last-first)*(j+1)/n
      line(x+r*Math.cos(a),y+r*Math.sin(a),x+r*Math.cos(b),y+r*Math.sin(b),.089,tint)
    }
  }
  if(p.kind==='rink'){
    // Autumn markings on the dry surface, including clearance behind
    // both goals. A box with boards continues to its chamfered corners.
    const red=0x9b4436,blue=0x425c7a,span=p.redBoards?Z+1.31:Z
    const n=detail?28:12
    line(0,-span,0,span,.257,red)
    arc(0,0,Math.min(4.5,X*.21),0,turn,n,blue)
    for(const k of [-1,1]){
      const x=k*X
      goal(w,mesh,p,x,k,detail)
      line(x,-Z,x,Z,.079,red)
      line(.422*x,-span,.422*x,span,.235,blue)
      arc(x,0,1.81,Math.PI*.5,Math.PI*(.5+k),n/2,red)
      if(detail)for(const d of [-1,1]){
        const v=Z*.528*d
        arc(.773*x,v,Math.min(4.5,Z*.307),0,turn,20,red)
        line(.773*x-.19,v,.773*x+.19,v,.363,red)
      }
    }
    return
  }
  if(p.kind==='skate'){
    w.box(0x746e63,0,.246,0,1.23*X,.51,1.21)
    w.box(iron,0,.512,0,1.23*X,.036,1.24)
    return
  }
  line(0,-Z,0,Z)
  if(!racket)arc(0,0,Math.min(p.depth*.145,9.15),0,turn,detail?24:12)
  if(p.kind==='petrov')yardFence(g,w,mesh,p,detail)
  for(const k of [-1,1]){
    const x=k*X
    line(x,-Z,x,Z)
    line(-X,Z*k,X,Z*k)
    if(racket){
      const high=p.kind==='tennis'?1.04:2.43
      w.box(iron,0,high*.5,k*(Z+.367),.089,high+.11,.099)
      if(k===1){
        net(mesh,0x505855,0,-Z-.367,0,Z+.367,high-.991,high)
        w.box(white,0,high,0,.056,.053,p.depth+.73)
      }
      line(x*.566,-Z*.827,x*.566,Z*.827)
      if(p.kind==='tennis'){
        line(-X,Z*k*.81,X,Z*k*.81)
        line(0,0,x*.566,0)
      }
      continue
    }
    const boxEdge=x*(basket?.602:.75),boxWidth=Z*(basket?.328:.486)
    line(boxEdge,-boxWidth,boxEdge,boxWidth)
    for(const z of [-boxWidth,boxWidth])line(boxEdge,z,x,z)
    if(basket){
      basketball(w,mesh,x,k,detail)
      if(detail)arc(x*.912,0,Z*.835,Math.PI*.5,Math.PI*.5+k*Math.PI,18)
    }else goal(w,mesh,p,x,k,detail)
  }
}
function tower(w,c,slide,detail,openFrame){
  const x=slide?-.854:0,y=slide?1.298:.603
  for(const sign of [-1,1]){
    const d=.628*sign
    for(const j of [-1,1]){
      const u=x+j*.656
      w.box(c[0],u,(y+.987)*.5,d,.104,y+.988,.104)
      if(detail)w.box(black,u,.086,d,.156,.182,.145)
    }
    w.box(c[1],x,y+.328,d,1.275,.539,.062)
    w.box(c[2],x,y+.715,d,1.334,.066,.089)
    if(detail)for(let j=-2;j<3;j++)
      w.box(c[2],x+j*.233,y+.376,d+sign*.063,.116,.382,.018)
    if(openFrame)continue
    const v=y+1.021
    w.batch.quad(c[3],w.point(x-.865,v,sign*.818),w.point(x+.865,v,sign*.818),
      w.point(x+.869,v+.566,0),w.point(x-.869,v+.566,0))
    if(detail){
      w.bar(c[2],[x-.866,v,sign*.819],[x+.868,v,sign*.819],.044,4)
    }
  }
  w.box(wood,x,y,0,1.407,.128,1.418)
  if(!slide)return
  const steps=[[-.217,y+.018],[.37,y-.149],[1.928,.285],[2.67,.18]]
  for(let i=1;i<steps.length;i++){
    const [u,h]=steps[i-1],[v,t]=steps[i]
    w.batch.quad(0xa6a7a5,w.point(u,h,-.411),w.point(v,t,-.411),w.point(v,t,.411),w.point(u,h,.411))
    for(const d of [-.411,.411]){
      w.batch.quad(c[2],w.point(u,h-.05,d),w.point(v,t-.05,d),w.point(v,t+.183,d),w.point(u,h+.183,d))
      if(detail)w.bar(c[3],[u,h+.188,d],[v,t+.188,d],.037,4)
    }
  }
  for(const k of [-1,1]){
    w.bar(c[0],[-2.63,.02,k*.392],[-1.533,y,k*.392],.076,4)
    if(detail){
      w.bar(c[3],[-2.63,.02,k*.419],[-2.63,.459,k*.419],.029,4)
      w.bar(c[3],[-2.63,.459,k*.419],[-1.533,y+.488,k*.419],.029,4)
    }
  }
  for(let i=1;i<=5;i++)w.box(openFrame?c[0]:wood,-2.682+i*.206,i*.223,0,.233,.061,.828)
}
function swings(w,c,p,detail){
  const X=p.width/2-.11
  for(const sign of [-1,1]){
    const x=X*sign
    for(const d of [-.689,.689])w.bar(c[0],[x,0,d],[x,2.326,0],.056,4)
    if(detail)w.bar(c[1],[x,.79,-.445],[x,.79,.445],.031,4)
  }
  w.bar(c[1],[-X-.1,2.328,0],[X+.1,2.328,0],.081,5)
  if(p.kind==='nest'){
    w.cylinder(black,0,.439,0,.591,.081,.61,12)
    for(const k of [-1,1])for(const d of [-.386,.386])
      w.bar(c[3],[k*.426,.48,d],[k*.684,2.311,0],.019,3)
    if(detail)w.cylinder(c[3],0,.518,0,.627,.046,.576,12)
  }else for(const k of [-1,1]){
    const x=k*.788
    w.box(black,x,.477,0,.512,.083,.301)
    w.box(c[2],x,.577,-.136,.518,.237,.06)
    for(const side of [-1,1])w.bar(iron,[x+.221*side,.49,0],[x+.353*side,2.303,0],.016,3)
  }
}
function small(g,p,w,c,detail){
  if(p.kind==="spinner")return carousel(w,c,detail)
  if(p.kind==="seesaw")return balance(w,c,detail,p.ref===67)
  if(p.kind==='sand'){
    w.box(0xe4be7e,0,.03,0,p.width,.071,p.depth)
    for(const s of [-1,1]){
      w.box(c[0],s*(p.width*.5-.073),.073,0,.154,.151,p.depth)
      w.box(c[3],0,.074,s*(p.depth*.5-.073),p.width,.154,.154)
    }
  }else if(p.kind==='climb'){
    for(const k of [-1,1]){
      const u=k*1.551
      for(const d of [-.478,.478])w.box(c[0],u,1.126,d,.093,2.23,.093)
      w.bar(c[1],[-1.62,2.251,k*.478],[1.62,2.251,k*.478],.019,8)
      for(let j=1;j<=6;j++)w.bar(p.style===6?c[0]:wood,[u,j*.333,-.482],[u,j*.333,.482],.033,4)
    }
    for(let j=-3;j<=3;j++)w.bar(c[1],[j*.378,2.22,-.481],[j*.378,2.22,.481],.029,4)
  }else if(p.kind==='jump'){
    const mesh=new Wall(g.use('net'),p.x,p.z,p.ang)
    w.cylinder(black,0,.181,0,1.231,.194,1.231,12)
    w.cylinder(c[1],0,.346,0,1.295,.114,1.243,12)
    w.cylinder(black,0,.451,0,1.026,.018,1.026,12)
    for(let i=0;i<10;i++){
      const a=i*turn/10,A=a+turn/10,x=1.209*Math.cos(a),d=1.209*Math.sin(a)
      w.box(c[0],x,1.011,d,.062,2.021,.061)
      if(detail&&i)net(mesh,0x353c3e,x,d,1.209*Math.cos(A),1.209*Math.sin(A),.397,2.008)
    }
  }
}
// Coloured shock-absorbing islands, edged in a thin pale aggregate.
function island(surface,p,detail){
  const tone=p.kind==='sand'||p.style===2?0xc1aa79:p.style===3?0x4e8d8a:0x9f715b
  const n=detail?16:10
  const X=p.width*.5+1.63,Z=p.depth*.5+1.67
  function at(i,r){
    const t=-i*turn/n
    return surface.point(Math.cos(t)*X*r,-.013,Math.sin(t)*Z*r)
  }
  const g=surface.batch
  const center=at(0,0)
  for(let i=0;i<n;i++){
    const a=at(i,1),b=at(i+1,1)
    if(detail)g.quad(0xd0bea2,at(i,1.041),at(i+1,1.041),b,a)
    g.quad(tone,a,b,center,center,[0,0,1,0,.5,1,.5,1],.79)
  }
}
export function recreation(g,x,z,within,detail){
  parkPaving(g,within)
  yardLights71(g,within,detail)
  sosnyPoles(g,within,detail)
  flowerBeds(g,x,z,within,detail)
  if(g.world.layers.playPads)for(const p of g.world.near(x,z,96,'playPads')){
    if(p.pitch||!within(p.x,p.z))continue
    const surface=new Wall(g.use('court'),p.x,p.z,p.ang)
    const color=[0x9c5145,0xd1ae73,0x93908a,0x74736d][p.style]
    patch(surface,color,0,0,p.width,p.depth,-.016)
    if(detail)for(const k of [-1,1]){
      patch(surface,0xc0b7a3,0,k*(p.depth-.084)*.5,p.width,.084,-.011)
      patch(surface,0xc0b7a3,k*(p.width-.084)*.5,0,.084,p.depth-.168,-.011)
    }
  }
  for(const a of g.world.near(x,z,96,'playYards')){
    if(!within(a.x,a.z))continue
    for(const [u,v,X,Z] of a.paths){
      const wide=Math.hypot(u-X,v-Z)>36
      g.use('paving').strip(0xe9d2b9,u,v,X,Z,wide?2.36:1.75,-.023,3.8,.22)
    }
  }
  for(const p of g.world.near(x,z,96,'recreation')){
    if(!within(p.x,p.z))continue
    if(p.garden){canopySeat(g,p,detail);continue}
    const surface=new Wall(g.use('court'),p.x,p.z,p.ang)
    const w=new Wall(g.use('plain'),p.x,p.z,p.ang)
    if(p.kind==='archedShelter'){archedShelter(w,p,detail);continue}
    if(p.kind==='veranda'){veranda(w,p,detail);continue}
    if(p.ref===71&&p.court&&p.area===-2&&forestPlay71(w,p,detail))continue
    if(p.kind==='arcLadder'){arcLadder(w,detail);continue}
    if(p.kind==='workout'){workout(w,p.style,detail);continue}
    if(p.kind==='yardFrame'){
      const X=p.width*.5,Z=p.depth*.5,metal=0xa9aaa1
      for(const k of [-1,1]){
        for(const z of [-Z,0,Z]){
          w.cylinder(metal,k*X,0,z,.043,2.181,.043,detail?7:4)
          if(detail)w.cylinder(0x595b56,k*X,0,z,.079,.094,.069,7)
        }
        w.bar(metal,[k*X,2.167,-Z],[k*X,2.167,Z],.037,5)
        w.bar(metal,[-X,2.167,k*Z],[X,2.167,k*Z],.037,5)
      }
      continue
    }
    if(p.kind==='drying'){clothesline(w,detail,p.style===2&&p.area===-1);continue}
    if(p.area===1340&&g.world.sites.druzhba){arenaTrack(g,p,detail,w,goal);continue}
    if(p.width>8){pitch(g,p,detail,w,surface);continue}
    const c=playColors[p.style]
    if(p.area!==-2)island(surface,p,detail)
    if(p.kind==='slide'||p.kind==='tower')tower(w,c,p.kind==='slide',detail,p.style===5)
    else if(p.kind==='swing'||p.kind==='nest')swings(w,c,p,detail)
    else small(g,p,w,c,detail)
  }
}

// Late September 2026, Kirova 9. There is still a dry marked hard court
// inside the repaired boards. Longitudinal cracks are sealed in asphalt.
function repairedBoards(g,w,p,detail){
  const red=0x9a3e34,cyan=0x216c80
  g.use('court').horizontal(0xb9afa0,g.world.areas[p.area],-.019,3.8)
  const wall=g.use('venue')
  for(const a of p.redBoards){
    const l=a.len,q=new Wall(wall,a.start.x,a.start.z,a.angle)
    q.box(red,l*.5,.544,0,l+.034,1.203,.131)
    q.box(0x887264,l*.5,1.147,0,l+.051,.076,.183)
    q.rect(0x9ecaaa,l*.5,.564,.069,l,1.136)
    if(a.high){
      const mesh=new Wall(g.use('net'),a.start.x,a.start.z,a.angle)
      net(mesh,0x446764,0,0,l,0,1.17,2.822)
      q.box(cyan,l*.5,2.855,0,l+.062,.073,.064)
    }
    const n=Math.max(1,Math.round(l/3.15))
    for(let i=0;i<=n;i++){
      const u=i*l/n
      if(a.high)q.box(cyan,u,1.419,0,.114,2.895,.176)
      else if(detail)q.box(0x732f26,u,.564,0,.121,1.199,.186)
      if(!detail||i===n)continue
      const pitch=l/n
      for(let j=1;j<11;j++){
        q.rect(j%3===0?0x8c362a:0xaa483c,u+pitch*j/11,.553,-.069,.026,1.087)
      }
      q.rect(0x7eaa90,u+pitch*.5,.635,.081,pitch,.042)
    }
  }
  for(const d of p.walks)g.use('paving').strip(0xa6a198,d.a.x,d.a.z,d.b.x,d.b.z,d.width,-.022,3.81,.16)
  for(const [u,v] of p.lamps??rinkLamps){
    const grey=0x988e78
    w.cylinder(grey,u,-.096,v,.186,6.927,.109,detail?7:4)
    w.cylinder(0x584d42,u,6.83,v,.081,1.095,.079,detail?6:4)
    for(const k of [-1,1]){
      w.bar(0x695a4c,[u,7.597,v],[u+k*.421,8.774,v],.045,4)
      w.bar(0x695a4c,[u+k*.421,8.774,v],[u+k*1.488,9.692,v],.039,4)
      w.box(0x62615b,u+k*1.741,9.674,v,.677,.127,.267)
      w.box(0xffedc4,u+k*1.741,9.597,v,.548,.036,.204)
    }
  }
  if(detail){
    const paint=g.use('stripes')
    const scar=(a,b,c,d,width)=>{
      const x=gamePoint(p,a,b),z=gamePoint(p,c,d)
      paint.strip(0x534839,x.x,x.z,z.x,z.z,width,-.015,1,.041)
    }
    const randomSpot=random(4986)
    for(let i=0;i<34;i++){
      let u=randomSpot()*43-23,v=randomSpot()*19-10
      const h=.022+randomSpot()*.043
      for(let k=0;k<8;k++){
        const a=u+randomSpot()*.72,b=v+(randomSpot()-.5)*.51
        scar(u,v,a,b,h)
        u=a;v=b
      }
    }
  }
}
