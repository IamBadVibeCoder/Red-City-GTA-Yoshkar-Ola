import * as T from 'three'
import {indicatorOn,bothIndicators} from './flasher.js'
import {Batch} from '../render/mesh.js'
import {makePools} from './lighting.js'
import {fitWipers} from './wet.js'

const tint=new T.Color()
const lens={head:0x9fafb3,fog:0x968474,blink:0xb26122,tail:0x861d16,stop:0x891c13,reverse:0xacaaa4,mark:0xd97725}
const glare={head:0xfff6d5,fog:0xffdf96,blink:0xffbc2c,tail:0xf21809,stop:0xff4930,reverse:0xfffffe,mark:0xff9523}

function roundLens(b,color,x,y,z,r){
  const n=18,center=b.pos.length/3,c=tint.setHex(color)
  b.vertex(x,y,z-.007,c,.5,.5)
  for(let j=0;j<n;j++){
    const theta=2*Math.PI*j/n,u=Math.cos(theta),v=Math.sin(theta)
    b.vertex(x+r*u,y+r*v,z,c,.5+.47*u,.5+.47*v)
    b.idx.push(center,center+1+j,center+1+(j+1)%n)
  }
}

export function heavyLights(spec,asset,detailed,plate){
  const b=new Batch(),groups=[]
  for(const [key,x,y,z,w,h,r] of asset.bulbs){
    const color=lens[key]
    const start=b.pos.length/3
    if(r)roundLens(b,color,x,y,z,r)
    else b.quad(color,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z])
    const index=(z>0?2:0)+(x>0?1:0)
    groups.push({start,end:b.pos.length/3,key,color,index})
  }
  const wipers=fitWipers(b,detailed)
  for(let i=1;i<b.tex.length;i+=2)b.tex[i]=(772+b.tex[i]*248)/1024
  // Region 12 registration plates share the fleet's existing atlas.
  for(const s of [-1,1]){
    const x=s*.26,z=s*(spec.length*.5+.011),y=asset.plate[s<0?0:1]
    const u=(plate%2)*.5,v=(448-Math.floor((plate-2)/2)*64)/1024
    b.quad(0xd7d5cd,[-x,y-.056,z],[x,y-.056,z],[x,y+.056,z],[-x,y+.056,z],
      [u,v,u+.5,v,u+.5,v+.0625,u,v+.0625])
  }
  return {geometry:b.geometry(),groups,wipers,tailPlate:b.pos.length/3-4}
}

export function updateHeavyLights(lamps,car,time,night){
  const color=lamps.geometry.attributes.color
  const blink=indicatorOn(car,time)
  const lit=car.hp>0&&!car.parked
  for(const g of lamps.groups){
    const key=g.key
    const broken=car.hp<=0||car.lightsOut&1<<g.index
    const on=key==='blink'?blink&&(bothIndicators(car)||((g.index&1)?car.turn>0:car.turn<0)):
      key==='stop'?car.brake:key==='reverse'?car.speed<-.21:
      key==='fog'?lit&&(car.rain>.44||night>.55):lit
    const value=broken?0x17181a:on?glare[key]:g.color
    if(value===g.on)continue
    g.on=value
    tint.setHex(value)
    if(!broken&&on)tint.multiplyScalar(1.33)
    for(let i=g.start;i<g.end;i++)color.setXYZ(i,tint.r,tint.g,tint.b)
    color.needsUpdate=true
  }
}

// Reuse the fleet pool shader, with footprint and glow anchors moved
// to the actual wheel and bulb positions of the truck.
export function heavyPools(spec,asset){
  const pool=makePools(2,spec.width/2,spec.length/2,spec.span,false)
  const pos=pool.mesh.geometry.attributes.position
  for(const l of pool.lights){
    const rear=l.mode==='stop'||l.mode==='red'||l.mode==='tail'
    const side=l.bit%2?1:-1
    const [,x,y,z]=asset.bulbs.find(a=>a[0]===(rear?'tail':'head')&&a[1]*side>0)
    const dx=(x-side*.656)*(l.mode==='beam'?1.6:1)
    for(let i=l.start;i<l.start+4;i++){
      pos.setX(i,pos.getX(i)+dx)
      if(l.mode==='stop'||l.mode==='bulb'){
        pos.setY(i,pos.getY(i)+y-(rear?.831:.821))
        pos.setZ(i,z+(rear?.021:-.031))
      }
    }
  }
  for(const p of pool.spray)p.z=spec.axles.at(-1)
  // Skip the centre shadow, lamp pools and spray. The remaining quads
  // are the two soft contact patches at each side of the front and rear.
  for(let i=4;i<pool.spray[0].start;i+=4){
    if(pool.lights.some(l=>l.start===i))continue
    const z=(pos.getZ(i)+pos.getZ(i+2))*.5
    const target=z<0?spec.axles[0]:spec.axles.at(-1)
    for(let j=i;j<i+4;j++)pos.setZ(j,pos.getZ(j)+target-z)
  }
  return pool
}
