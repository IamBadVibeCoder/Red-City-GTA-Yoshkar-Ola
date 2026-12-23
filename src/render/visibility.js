import {embeddedShell} from './embedded-shells83.js'
import {sombatheiDistance} from './sombathei.js'
import {leninSkyline} from './lenin-horizon.js'
import {clipSkyline,staticTile,registerOuterFade} from './frustum.js'
import {octagonDistance} from './octagon.js'
import {medvedevoCrown} from './med-roofs.js'
import {campusCrown} from './campus-horizon.js'
import {horizonRoof,HorizonBatch} from './horizon-roofs.js'
import {towerDistance} from './esh-tower.js'
import * as T from 'three'
import {disposeGroup,random} from './mesh.js'
import {styleFor} from './district.js'
import {distantStreet} from './horizon-windows.js'
import {contains} from '../geo/index.js'

export const pedestrianRange=[92,128,155],vehicleRange=[165,220,285]
export const farRange=[950,1270,1620]
const cell=384
const layers=new WeakMap()
const fogMask=`
float rcNoise = fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
`
// Objects share the same few materials. Fade with ordered coverage instead
// of one alpha-sorted transparent draw per object.
export function fadeMaterial(mat,config,which='outer'){
  if(layers.has(mat)||!mat?.isMaterial||mat.transparent||mat.isShaderMaterial)return
  const old=mat.onBeforeCompile
  const cache=mat.customProgramCacheKey()
  mat.onBeforeCompile=function(shader,renderer){
    old.call(this,shader,renderer)
    shader.uniforms.rcRange=config
    if(which==='outer'&&shader.vertexShader.includes('#include <project_vertex>')&&
       shader.fragmentShader.includes('#include <clipping_planes_fragment>'))registerOuterFade(mat,config)
    // Depth along the axis changed whenever the player turned their head,
    // exposing the edge of geometry tiles at the corners of a wide screen.
    shader.vertexShader='varying vec3 rcView;\n'+shader.vertexShader.replace(
      '#include <project_vertex>', '#include <project_vertex>\n rcView=mvPosition.xyz;')
    shader.fragmentShader='varying vec3 rcView;\n'+shader.fragmentShader
    shader.fragmentShader='uniform vec2 rcRange;\n'+shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      float rcD = length(rcView);
      if(rcD>rcRange.x${which==='inner'?'||rcD<=rcRange.x':''}){
        ${fogMask}
        float rcMix=smoothstep(rcRange.x,rcRange.y,rcD);
        ${which==='inner'?'if(rcMix<=rcNoise)discard;':'if(rcMix>rcNoise)discard;'}
      }`)
  }
  mat.customProgramCacheKey=()=>cache+which
  mat.needsUpdate=true
  layers.set(mat,config)
}
export function fadeModel(model,config){
  model.traverse(o=>{if(o.isMesh&&o.material)fadeMaterial(o.material,config)})
}
export function band(a,b){return {value:new T.Vector2(a,b)}}

const tones=[0xbab4ac,0xbcae9a,0xaea7a3,0xbabbb9,0xc0b19f,0xdbccc0]
import {parkGateDistance} from './park-gate.js'
export function silhouette(batch,b){
  if(embeddedShell(b))return
  if(b.parkGate)return parkGateDistance(batch)
  if(b.sombathei)return sombatheiDistance(batch,b)
  if(b.id===29742||b.coffeeHouse)return // Independent landmark layers include a distant version.
  if(b.leninStreet!=null||b.firstMay||b.mayTower||b.sportsClubs||b.assumption||b.parishHome||b.parishChapel||b.ministrySport||b.publicOffice||b.pizzeria||b.friendship||b.teatrYouth||b.amsterdamHall||b.artMuseum||b.stageAnnex)return leninSkyline(batch,b)
  if(b.octagonal)return octagonDistance(batch,b)
  if(b.seventh)return towerDistance(batch,b)
  if(b.wheel||b.boulevard||b.venue==='gallery')return
  if(b.name==='Часовня святых Петра и Февроньи Муромских'||b.name==='Благовещенская башня')return
  const central=/набережная Брюгге|Воскресенская набережная|Царьградский проспект, (35|37)$/.test(b.addr)
  const profile=b.doors&&b.p.length>5?styleFor(b):null
  const windows=!b.stadiumStand&&!b.waterTower&&!b.medvedevo&&b.h>4.18&&!profile?.garage&&!profile?.industrial&&!b.openShelter
  const wall=b.medvedevo?0xb16b4b:b.opera?0xc68155:b.academic==='hall'?0xe5bd87:central?0xc47755:profile?.tint??(b.material==='brick'?0xb38471:tones[b.id%tones.length])
  const cap=b.stadiumStand?0x275797:central?0x3c5a50:profile?.cap??0x65655e
  function level(o,h,base){
    horizonRoof(batch,o,h,cap)
    for(const ring of o.holes||[]){
      let x=ring.at(-2),z=ring.at(-1)
      for(let i=0;i<ring.length;i+=2){
        const a=ring[i],c=ring[i+1]
        batch.quad(wall,[x,base,z],[a,base,c],[a,h,c],[x,h,z],undefined,.57)
        x=a;z=c
      }
    }
    let x=o.p.at(-2),z=o.p.at(-1)
    for(let i=0;i<o.p.length;i+=2){
      const a=o.p[i],c=o.p[i+1]
      let uv
      const length=Math.hypot(a-x,c-z)
      if(windows&&length>2.42&&h-base>2.1){
        const floors=o===b?b.levels:0
        const u=-1-(b.id&7)/8,v=((b.id>>3)&7)/8
        const right=u-Math.max(1,Math.round(length/(central?2.54:3.2)))/8
        const top=v+Math.max(1,floors||Math.round((h-base)/3.12))/8
        uv=[u,v,right,v,right,top,u,top]
      }
      batch.quad(wall,[x,base,z],[a,base,c],[a,h,c],[x,h,z],uv,.57)
      x=a;z=c
    }
  }
  if(b.stadiumStand){
    if(b.stadiumStand==='east')level(b,9.34,8.73)
    for(const wing of b.groundWings)level(wing,wing.h,0)
    return
  }
  if(b.zarubina){
    const wing=b.groundWings[0]
    level(wing,wing.h,0)
    level(b,b.h,wing.h)
    return
  }
  if(b.sixthParts){
    for(const wing of b.sixthParts)level(wing,wing.h,0)
    return
  }
  level(b.sixthTop||b,b.academic==='hall'?b.h:b.h+(b.roofHeight||profile?.peak||0)*.42,b.base||0)
  if(b.sixthTop)level(b.sixthTop.annex,b.sixthTop.annex.h,0)
  // The connecting floors must remain solid well after the walls switch
  // to their horizon meshes. Keep the opening underneath the skybridge.
  // The theatres already include their raised portions in campusCrown.
  if(b.spans&&!b.opera&&b.academic!=='hall'){
    for(const span of b.spans)if(!span.portal&&span.h>span.base&&span.base<b.h)level(span,span.h,span.base)
  }
  if(b.medvedevo)medvedevoCrown(batch,b)
  if(b.opera||b.academic==='hall')campusCrown(batch,b)
  for(const a of b.parts||[])if(a.h>b.h+1.6)level(a,a.h,b.h)
}
function clump(batch,x,z,h,color,a){
  // At a kilometre's distance the tree crown covers a few screen pixels.
  const dx=h*.31*Math.cos(a),dz=h*.31*Math.sin(a)
  const bit=()=>batch.quad(color,[x-dx,h*.26,z-dz],[x+dx,h*.26,z+dz],[x+dx*.6,h,z+dz*.6],[x-dx*.6,h,z-dz*.6],undefined,.48)
  bit()
  batch.quad(color,[x-dz,h*.27,z+dx],[x+dz,h*.27,z-dx],[x+dz*.6,h,z-dx*.6],[x-dz*.6,h,z+dx*.6],undefined,.46)
}
// This row is seen against open sky between the theatre and two-storey
// pavilion, in the centre of the first frame from Bruges Embankment.
function leafyCrown(g,{x,z,h,kind,angle}){
  const color=[0x86853b,0x956729,0x7d7938][kind]
  for(const a of [angle,angle+Math.PI*.5]){
    const c=h*Math.cos(a),s=h*Math.sin(a)
    const p=(u,v)=>[x+u*c,v*h,z+u*s]
    g.quad(0x69524a,p(-.012,0),p(.012,0),p(.009,.469),p(-.009,.469))
    const row=(l,r,b,m,n,t,k)=>g.quad(color,p(l,b),p(r,b),p(n,t),p(m,t),undefined,k)
    row(-.056,.061,.214,-.283,.242,.42,.49)
    row(-.283,.242,.42,-.266,.284,.735,.57)
    row(-.266,.284,.735,-.154,.121,.94,.71)
    row(-.154,.121,.94,-.024,.016,1,.77)
    g.quad(color,p(-.319,.514),p(.044,.69),p(-.099,.897),p(-.232,.877),undefined,.64)
    g.quad(color,p(.035,.556),p(.247,.386),p(.322,.658),p(.205,.816),undefined,.62)
  }
}
function* skyline(w,i,j){
  const g=new HorizonBatch(),x=i*cell+cell/2,z=j*cell+cell/2
  const inside=(a,b)=>Math.floor(a/cell)===i&&Math.floor(b/cell)===j
  let pause=4096
  for(const b of w.near(x,z,273,'buildings')){
    if(!inside(b.x,b.z)||b.h<2.8)continue
    silhouette(g,b)
    if(g.count>=pause){pause=g.count+4096;yield}
  }
  const rng=random(x*227+z)
  for(const p of w.near(x,z,273,'trees')){
    if(inside(p.x,p.z))clump(g,p.x,p.z,7+rng()*6,0x9c7e38,rng()*Math.PI)
    if(g.count>=pause){pause=g.count+4096;yield}
  }
  if(w.sites?.theatreTrees&&x>825&&x<1424&&z> -662&&z< -149)
    for(const p of w.sites.theatreTrees)if(inside(p.x,p.z))leafyCrown(g,p)
  const woods=w.near(x,z,273,'areas').filter(a=>(a.type==='forest'||a.type==='park')&&
    a.left<x+cell/2&&a.right>x-cell/2&&a.top<z+cell/2&&a.bottom>z-cell/2)
  if(woods.length)for(let k=0;k<415;k++){
    if(k===208)yield
    const u=x+(rng()-.5)*cell,v=z+(rng()-.5)*cell
    if(woods.some(o=>u>o.left&&u<o.right&&v>o.top&&v<o.bottom&&contains(u,v,o)))
      clump(g,u,v,8+rng()*8,rng()<.7?0x686331:0xb28535,rng()*Math.PI)
  }
  if(g.count>=2048)yield
  for(const s of w.near(x,z,273,'segments')){
    if(!s.r.drive||!inside((s.a.x+s.b.x)/2,(s.a.z+s.b.z)/2))continue
    // A single inter-village strip can cross a crest. Follow the same
    // scale as the distant surface so its endpoints cannot form a flying road.
    const n=Math.max(1,Math.ceil(s.len/48))
    let x=s.a.x,z=s.a.z
    for(let i=1;i<=n;i++){
      const u=s.a.x+(s.b.x-s.a.x)*i/n,v=s.a.z+(s.b.z-s.a.z)*i/n
      g.strip(0x5c5754,x,z,u,v,s.r.width,-.01,4,.5)
      x=u;z=v
    }
  }
  return g
}
export class Horizon{
  cells=new Map()
  queue=[]
  constructor(scene,world,edge){
    this.scene=scene;this.world=world
    this.material=distantStreet()
    this.material.userData.distant=true
    fadeMaterial(this.material,edge,'inner')
  }
  plan(p,q,angle=0){
    const R=farRange[q]+cell*.75
    const ix=Math.floor(p.x/cell),iz=Math.floor(p.z/cell)
    const needed=new Set()
    this.queue=[]
    const n=Math.ceil(R/cell)
    for(let i=ix-n;i<=ix+n;i++)for(let j=iz-n;j<=iz+n;j++){
      const dx=(i+.5)*cell-p.x,dz=(j+.5)*cell-p.z
      const d=Math.hypot(dx,dz)
      if(d>R)continue
      const key=i+':'+j
      needed.add(key)
      if(this.cells.has(key))continue
      this.queue.push({i,j,key,d:d-.28*(dx*Math.sin(angle)-dz*Math.cos(angle))})
    }
    for(const [key,old] of this.cells){
      if(needed.has(key))continue
      disposeGroup(old);this.cells.delete(key)
    }
    this.queue.sort((a,b)=>a.d-b.d)
    if(this.pending){
      const at=this.queue.findIndex(t=>t.key===this.pending.key)
      if(at<0)this.pending=null
      else if(at>0)this.queue.unshift(...this.queue.splice(at,1))
    }
  }
  advance(end,full){
    while(this.queue.length){
      const {key,i,j}=this.queue[0]
      // The map and reflection camera see only completely built cells.
      // Reuse the in-progress cell on the next frame when travelling.
      if(this.pending?.key!==key)this.pending={key,parts:skyline(this.world,i,j)}
      const {done,value}=this.pending.parts.next()
      if(!done){
        if(!full&&performance.now()>=end)return
        continue
      }
      this.queue.shift()
      this.pending=null
      const group=new T.Group(),mesh=value.build(this.material,group,false,false)
      if(mesh){clipSkyline(mesh);this.scene.add(staticTile(group))}
      this.cells.set(key,group)
      if(!full&&performance.now()>=end)break
    }
  }
}
