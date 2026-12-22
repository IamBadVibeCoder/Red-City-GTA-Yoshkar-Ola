import {cityInscription} from './river-margin.js'
import {schoolDistance} from './school-quay.js'
import {distantCoffee} from './coffee-hall.js'
import {homeLights} from './home-lights.js'
import {glassSky} from './glass-sky.js'
import {Wall,stone,red,ivory,dark,gold,green,turn} from './masonry.js'
import {elevations,waterline,railing,arcFoot,arcRail,lamps} from '../geo/quay.js'

// Interleaved gradient noise is stable in screen space. Complementary tests
// in the two opaque passes avoid sorting artefacts and double darkening.
// No material is recompiled when the distance changes.
export function coverage(material,amount,inverted=false){
  const rooms=material.userData.apartments
  const layer=rooms?'apartments':material.userData.skySurface
  const key=(inverted?'city-far-v3':'city-near-v3')+(layer||'')
  material.customProgramCacheKey=()=>key
  material.onBeforeCompile=shader=>{
    if(rooms)homeLights(shader,true)
    if(layer)glassSky(shader,layer)
    shader.uniforms.cityCoverage=amount
    shader.fragmentShader='uniform float cityCoverage;\n'+shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\n'+
      'if (cityCoverage < 0.99999) {\n'+
      'float q = fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));\n'+
      (inverted?'if (q < 1.0-cityCoverage) discard;':'if (q >= cityCoverage) discard;')+'\n}')
  }
  return material
}
export function approach(distance,start,end){
  const t=Math.max(0,Math.min(1,(distance-start)/(end-start)))
  return t*t*(3-2*t)
}

function steeple(b,x,z,h,r,tip,y=0){
  b.cylinder(red,x,y,z,r,h-y,r,8)
  b.cylinder(ivory,x,h-.79,z,r+.21,.69,r+.21,8)
  b.cylinder(green,x,h-.11,z,r+.23,tip+.11,0,8)
}
export function distantClock(b){
  const a=.935
  b.box(red,1006.2,10.78,-371.4,6.32,21.56,6.32,a)
  b.box(ivory,1006.2,18.64,-371.4,6.83,.39,6.84,a)
  b.cylinder(green,1006.2,21.52,-371.4,4.57,1.79,0,4,a+Math.PI/4)
  const w=new Wall(b,1003.75,-369.6,a,.21)
  w.ring(ivory,0,15.6,0,1.78,0,8)
  for(let y=.36;y<18.4;y+=.75)w.rect(0xe4b481,0,y,-.09,6.31,.31)
  steeple(b,1022.4,-348.9,15.56,3.54,2.4)
  const front=new Wall(b,1012.4,-358.75,.891)
  front.box(red,0,5.25,-2.16,22,10.54,4.46)
  for(const y of [6.43,9.78])front.box(stone,0,y,.75,22.26,.42,1.75)
  b.box(red,1019.05,9.26,-360.5,10.2,6.32,10.2,a)
  b.cylinder(green,1019.05,12.41,-360.5,5.61,4.46,0,4,a+Math.PI/4)
}
export {distantTheatre} from './puppet-castle.js'
export function distantChapel(b){
  const x=1084.85,z=-290.85
  b.box(red,x,4.52,z,7.83,9.04,7.83,.321)
  b.box(ivory,x,8.55,z,8.1,.48,8.1,.321)
  steeple(b,x,z,12.64,3.48,4.32,8.66)
  b.cylinder(red,x,16.19,z,.78,1.59,.66,8)
  b.cylinder(gold,x,17.57,z,.77,.94,1.19,8)
  b.cylinder(gold,x,18.51,z,1.19,1.34,.04,8)
}
export function distantBells(b){
  const x=782.8,z=22.36,a=.35
  const foot=new Wall(b,782.45,23.4,a-Math.PI/2)
  foot.box(red,1.31,13.11,0,18.922,8.35,17.796)
  foot.box(red,-5.773,4.55,0,4.756,9.12,17.79)
  foot.box(red,7.088,4.55,0,7.331,9.12,17.79)
  foot.box(red,-10.947,5.63,-.18,5.61,11.26,9.77)
  foot.box(red,14.218,5.63,-.389,6.89,11.26,9.90)
  foot.box(stone,1.31,15.505,0,19.147,.321,18.147)
  b.box(red,x,21,z,11.75,9.7,11.75,a)
  b.box(stone,x,19.24,z,12.28,.32,12.28,a)
  steeple(b,x,z,37,4.67,16.21,25.9)
  for(let i=0;i<4;i++){
    const f=new Wall(b,x,z,a+i*Math.PI/2,5.91)
    f.ring(stone,0,22.58,.075,2.11,0,10)
    f.ring(0x282728,0,22.58,.13,1.74,0,10)
  }
}
export const cupolas=[[878.3,110.5,27.9,3.13],[895.35,116.7,27.9,3.13],[872.5,127.2,27.9,3.13],
  [888.95,133.35,27.9,3.13],[891.9,99.7,24.8,3.26],[883.7,122,40.31,2.94]]
export function distantDomes(b){
  b.cylinder(red,883.62,10,122.04,6.24,17,6.46,8)
  b.cylinder(green,883.62,27,122.04,6.37,11,1.82,8)
  for(const [x,z,y,r] of cupolas){
    b.cylinder(dark,x,9.3,z,r*.97,y-9.3,r*.97,8)
    b.cylinder(stone,x,y-.71,z,r,.72,r,8)
    b.cylinder(gold,x,y,z,r*.68,r*.75,r,8)
    b.cylinder(gold,x,y+.74*r,z,r,1.24*r,0,8)
    b.cylinder(gold,x,y+1.79*r,z,.16,1.24*r,.16,6)
  }
}
export function distantQuay(b){
  for(const e of elevations){
    if(e.index===1||e.index===2){schoolDistance(b,e);continue}
    if(e.index===0){distantCoffee(b,e);continue}
    if(e.index===9){
      let l=0
      for(const [i,r] of [15.816,27.113,45.843,65.13,e.length].entries()){
        const {x,z}=e.point((l+r)*.5,.408),f=new Wall(b,x,z,e.angle)
        f.box(i%2?0xd4c4ae:0x8b8991,0,4.949,-1.77,r-l,9.899,3.61)
        f.box(stone,0,9.821,-.079,r-l,.27,.39)
        f.box(i===2?green:0x8a443b,0,11.37,-6.29,r-l,3.12,12.56)
        l=r
      }
      continue
    }
    const y=14.45
    for(const unit of e.units){
      const {x,z}=e.point(unit.u,unit.front),f=new Wall(b,x,z,e.angle)
      f.box(unit.style===6?0xd4bc97:unit.style===3?0xab412c:0xb8694e,0,y/2,-1.77,unit.width,y,3.61)
      f.box(stone,0,y,-.079,unit.width,.38,.49)
      f.box(green,0,y+.87,-2.51,unit.width,1.49,4.83)
      const peak=unit.style===6?6.61:unit.style===7?4.83:3.74
      b.quad(red,f.point(-unit.width*.35,y,.05),f.point(unit.width*.35,y,.05),f.point(0,y+peak,.05),f.point(0,y+peak,.05))
    }
  }
}
export function distantBank(b){
  const rails=[...arcRail.slice(0,-1),...railing],feet=[...arcFoot.slice(0,-1),...waterline]
  for(const p of lamps)b.box(0x302a27,p.x,3.38,p.z,.17,6.76,.17)
  for(let j=1;j<rails.length;j++){
    const a=rails[j-1],c=rails[j],u=feet[j-1],v=feet[j]
    b.quad(0x978779,[a.x,0,a.z],[c.x,0,c.z],[v.x,-3.25,v.z],[u.x,-3.25,u.z])
    b.quad(0x53463a,[a.x,0,a.z],[c.x,0,c.z],[c.x,.47,c.z],[a.x,.47,a.z])
  }
}
import {pierObjects} from './pier.js'
export function distantSquare(b,world){
  cityInscription(b,false)
  if(world.sites.pier)pierObjects(b,false)
  for(const p of world.sites.lamps){
    b.box(0x211c1c,p.x,2.42,p.z,.119,4.84,.119,p.angle)
    b.box(0xb7a388,p.x,4.61,p.z,.723,.184,.198,p.angle)
  }
  for(const q of world.sites.fences){
    b.box(0x544d42,(q.a+q.c)*.5,.87,(q.b+q.d)*.5,q.length,.197,.173,q.angle)
  }
}
