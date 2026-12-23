import {schoolSurface70} from './school-track70.js'
import {Color} from 'three'
import {bank,halfWidth,corridor} from './shoreline.js'
import {landingGround} from './pier.js'
import {raisedBasin} from '../geo/basin.js'
import {sections,rimY,toeY} from '../geo/foreshore.js'
import coast from '../geo/banks.json' with {type:'json'}
const {step,ground,trim}=coast

const meadow=new Color(0xdbe2c7)
// An uncut 512 m square is common outside the river valley. Emit its
// visible part directly as a shared 16 m grid, including a one-cell margin.
// Keep every patch containing a stair cut on the polygon path.
function plainGround(b,x,z,extent,y){
  const pitch=16,clip=(k,v)=>Math.floor((k+v)/pitch)*pitch
  const X=Math.min(x+step,clip(extent.x,extent.r)+pitch)
  const Z=Math.min(z+step,clip(extent.z,extent.r)+pitch)
  x=Math.max(x,clip(extent.x,-extent.r))
  z=Math.max(z,clip(extent.z,-extent.r))
  if(X<=x||Z<=z)return
  const stride=1+(X-x)/pitch
  for(let v=z;v<=Z;v+=pitch)for(let u=x;u<=X;u+=pitch){
    const i=b.pos.length/3
    b.vertex(u,y,v,meadow,u/4.9,-v/4.9)
    if(u<X&&v<Z)b.idx.push(i,i+stride,i+1,i+1,i+stride,i+stride+1)
  }
}

export function earth(g,p,r){
  for(const _ of earthChunks(g,p,r)){}
}
export function* earthChunks(g,p,r){
  const level=-.096,b=g.use('lawn')
  const k=x=>Math.floor(x/step)
  const extent=g.groundGrid?.extent
  const plain=extent&&!b.idx.length&&!g.world.sites.underpasses?.some(q=>
    Math.abs(q.x-p.x)<extent.r+80&&Math.abs(q.z-p.z)<extent.r+80)
  let pause=b.pos.length+3072*3
  if(plain){
    for(let i=k(p.x-r);i<=k(p.x+r);i++)for(let j=k(p.z-r);j<=k(p.z+r);j++){
      if(!ground[i+':'+j])plainGround(b,i*step,j*step,extent,level)
      if(b.pos.length>=pause){pause=b.pos.length+3072*3;yield}
    }
    b.levelIndices=b.idx.length
  }
  for(let i=k(p.x-r);i<=k(p.x+r);i++)for(let j=k(p.z-r);j<=k(p.z+r);j++){
    if(plain&&!ground[i+':'+j])continue
    const x=i*step,z=j*step
    const patches=ground[i+':'+j]??[{p:[x,z,x+step,z,x+step,z+step,x,z+step]}]
    for(const a of patches){
      b.horizontal(0xdbe2c7,a,level,4.9)
      if(b.pos.length>=pause){pause=b.pos.length+3072*3;yield}
    }
  }
}
function shoreline(g,area){
  if(area.id===2392&&g.world.sites.pier)landingGround(g)
  const b=g.use('embankment')
  for(const row of sections(area)){
    let length=0
    for(let i=0;i<row.length;i++){
      const a=row[i],d=row[(i+1)%row.length],type=a.style
      if(type>=3)continue
      const len=Math.hypot(d.x-a.x,d.z-a.z)
      const reach=g.surfExtent
      const left=length/17.64,right=(length+=len)/17.64
      if(reach&&(Math.abs(a.x-reach.x)>reach.r||Math.abs(a.z-reach.z)>reach.r))continue
      const top=1-(type+.019)/3,base=top-.962/3
      b.quad(type===1?0xddd8d2:0xffffff,
        [a.x,toeY,a.z],[d.x,toeY,d.z],[d.u,rimY,d.v],[a.u,rimY,a.v],
        [left,base,right,base,right,top,left,top],.78)
      // Close the varied heights of neighbouring lawns and paved verges.
      b.quad(0x958779,[a.u,-.13,a.v],[d.u,-.13,d.v],[d.u,rimY,d.v],[a.u,rimY,a.v],
        [left,top-.009,right,top-.009,right,top,left,top],.52)
    }
  }
}
export function zone(g,a,style){
  if(a.id===1790&&g.world.sites.schoolCourt70)return schoolSurface70(g,a)
  if(a.type==='water'){
    // Continue the plaza under the round plinth. The surveyed opening
    // is slightly offset and has fewer sides than the granite mesh.
    if(raisedBasin(a)){
      g.use('paving').horizontal(0xe8c9b0,a,-.021,3.8)
      return
    }
    shoreline(g,a)
    g.use('river').horizontal(0xffffff,a,-3.2,5)
    return
  }
  const slices=trim[a.p.slice(0,4).join('/')]??[a]
  const plaza=a===g.world.sites.square
  for(const piece of slices){
    if(plaza){
      const b=g.use('plaza'),start=b.pos.length
      b.horizontal(0xffffff,piece,.005)
      const cs=Math.cos(.36)/6.43,sn=Math.sin(.36)/6.43
      for(let i=start;i<b.pos.length;i+=3){
        const x=b.pos[i]-1000,z=b.pos[i+2]+300
        b.tex[2*i/3]=cs*x+sn*z
        b.tex[2*i/3+1]=sn*x-cs*z
      }
    }else g.use(style[0]).horizontal(style[1],piece,style[2],style[3])
  }
}
export function promenade(g){
  const a=bank(halfWidth),b=bank(-halfWidth),path=g.use('promenade')
  let u=0
  for(let i=1;i<corridor.length;i++){
    const p=a[i-1],q=b[i-1],r=b[i],s=a[i]
    const len=Math.hypot(p.x-s.x,p.z-s.z)
    const v=u+len/6.4
    path.quad(0xffffff,[p.x,.019,p.z],[q.x,.019,q.z],[r.x,.019,r.z],[s.x,.019,s.z],[0,u,1,u,1,v,0,v])
    u=v
  }
}
