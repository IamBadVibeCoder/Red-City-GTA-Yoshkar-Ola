import {nearbyWalks,overWalk} from './entry-walk45.js'
import * as T from 'three'
import {random,clamp} from './mesh.js'
import {inside,keepClear,forestTile} from '../geo/wood.js'
import {habitat} from './vegetation.js'
import {streetTexture} from './textures.js'
import {quayGrass} from './quay-grass.js'
import {Footprint} from './footprint.js'
import {streetView} from './occlusion82.js'

const span=12,N=15,level={park:-.061,forest:-.078,grass:-.05,farmland:-.069}
const shade=new T.Color()
const gold=new T.Color(0xe6cc8b),olive=new T.Color(0xc4d983)
// The OSM points omit procedural stands and include trees pruned at
// construction time. Derive litter from the same crowns as the renderer.
const cover=new WeakMap()
function canopyAt(w,cx,cz){
  const near=[]
  for(let i=Math.floor((cx-12)/128);i<=Math.floor((cx+12)/128);i++)
    for(let j=Math.floor((cz-12)/128);j<=Math.floor((cz+12)/128);j++){
      const tile=forestTile(w,i,j)
      let patches=cover.get(tile)
      if(!patches){
        const {crown}=habitat(w,i*128+64,j*128+64,tile)
        patches=tile.plants.map(p=>{
          const {model,width}=crown(p)
          return {x:p.x,z:p.z,r2:Math.min(6,p.h*width*.39)**2,needles:model===3||model===4}
        })
        cover.set(tile,patches)
      }
      for(const p of patches)if(Math.abs(cx-p.x)<12&&Math.abs(cz-p.z)<12)near.push(p)
    }
  return near
}
// Generate only a tiny field around the observer. The world seed and fixed
// patch cells keep blades and fallen leaves still when returning to a street.
export function meadowTile(w,i,j){
  const cx=(i+.5)*span,cz=(j+.5)*span,rows=[]
  const rnd=random(i*104729+j*41843+42601)
  const areas=w.near(cx,cz,10,'areas'),restricted=[],allowed=[]
  for(const a of areas)(level[a.type]!==undefined?allowed:restricted).push(a)
  const trees=canopyAt(w,cx,cz),walks=nearbyWalks(w,cx,cz,span/2)
  for(let u=0;u<N;u++)for(let v=0;v<N;v++){
    const x=(i+(u+.13+.74*rnd())/N)*span,z=(j+(v+.13+.74*rnd())/N)*span
    const a=rnd(),b=rnd(),c=rnd(),angle=rnd()*Math.PI
    const patch=clamp(.441+.186*Math.sin(.31*x-.043*z)+.127*Math.cos(.142*z+.41*x)+.174*Math.sin(.73*z-.052*x),.05,.96)
    if(a>.311+.747*patch)continue
    if(overWalk(walks,x,z)||w.bluesPaving?.(x,z)||!keepClear(w,restricted,x,z,.45))continue
    let floor=-.096,field=false
    for(const o of allowed)if(inside(o,x,z)){
      floor=Math.max(floor,level[o.type])
      field||=o.type==='forest'||o.type==='farmland'
    }
    const shore={}
    const height=w.riverBank?.(x,z,shore)
    if(height){
      if(shore.style!==0)continue
      floor=height-.068
      field=true
    }
    const tree=trees.find(t=>(t.x-x)**2+(t.z-z)**2<t.r2)
    const reeds=height&&shore.style===0&&shore.t>.27&&patch>.31
    const tall=reeds||(field?b<.58:b<.056+.19*patch)
    const remote=a<.128
    const growth=tree ? (tree.needles ? .53 : .77) : 1
    const h=reeds ? .48+.44*c : (.156+.284*patch)*(.381+1.095*c)*(tall?1.38:1)*(field?1.25:1)*growth
    const side=(.469+.525*patch)*(.792+.441*b)*(remote?1.19:1.)
    const id=(tall?3:0)+Math.floor(2.99*c)
    const tint=patch*.3+.7*b
    shade.setHex(0xd0d5aa).lerp(tint>.49?gold:olive,.37)
    if(tree)shade.multiplyScalar(tree.needles?.63:.81)
    rows.push({x,z,y:floor,side,h,id,remote,c:Math.cos(angle),s:Math.sin(angle),leaves:tree&&!tree.needles?7:6,r:shade.r,g:shade.g,b:shade.b})
  }
  quayGrass(w,rows,i,j,span)
  return rows
}

function fieldGeometry(limit){
  const geometry=new T.InstancedBufferGeometry()
  const corners=[],atlas=[],normal=[],indices=[]
  function quad(a,b,c,d,foot=false){
    const base=corners.length/3
    corners.push(...a,...b,...c,...d)
    for(let i=0;i<4;i++)normal.push(0,1,0)
    indices.push(base,base+1,base+2,base,base+2,base+3)
    const add=foot?2:0
    atlas.push(.02,add+.02,.98,add+.02,.98,add+.98,.02,add+.98)
  }
  quad([-.5,0,0],[.5,0,0],[.5,1,0],[-.5,1,0])
  quad([0,0,-.5],[0,0,.5],[0,1,.5],[0,1,-.5])
  quad([-.47,0,.47],[.47,0,.47],[.47,0,-.47],[-.47,0,-.47],true)
  geometry.setAttribute('position',new T.Float32BufferAttribute(corners,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(atlas,2))
  geometry.setIndex(indices)
  for(const name of ['patchPosition','grassSize','grassDye']){
    const attribute=new T.InstancedBufferAttribute(new Float32Array(limit*4),4)
    attribute.setUsage(T.DynamicDrawUsage)
    geometry.setAttribute(name,attribute)
  }
  geometry.instanceCount=0
  return geometry
}
function grassMaterial(time,visitor,onReady){
  const map=streetTexture('meadow',onReady)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=2
  const m=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.283})
  m.userData.planar=true
  m.customProgramCacheKey=()=>'autumn-grass-v1'
  m.onBeforeCompile=shader=>{
    shader.uniforms.windTime=time
    shader.uniforms.windGain=time.gain
    shader.uniforms.visitor=visitor
    shader.vertexShader=`
      attribute vec4 patchPosition,grassSize,grassDye;
      uniform float windTime,windGain;
      uniform vec4 visitor;
      varying vec3 meadowTint;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      vec2 center=patchPosition.xz;
      bool soil=uv.y>1.;
      float cell=soil?grassDye.w:mod(patchPosition.w,8.);
      vMapUv=vec2(.25,.5)*(vec2(mod(cell,4.),1.-floor(cell*.25))+fract(uv));
      vec2 towards=center-visitor.xy;
      float away=length(towards);
      float limit=visitor.z*(patchPosition.w>7.?1.386:.713+.287*fract(grassSize.w*5.736));
      float fade=1.-smoothstep(limit*(.343+.361*fract(grassSize.z*13.47)),limit,away);
      float depress=1.-smoothstep(.0,visitor.w,away);
      mat2 spin=mat2(grassSize.z,grassSize.w,-grassSize.w,grassSize.z);
      vec3 transformed=patchPosition.xyz;
      transformed.xz+=spin*position.xz*grassSize.x*fade;
      if(soil){
        transformed.y+=.007;
      }else{
        float breeze=sin(center.x*.879+center.y*.311+windTime*1.831)+.43*sin(center.y*2.7+windTime*2.63);
        transformed.y+=grassSize.y*(position.y*1.146-.094)*fade*(1.-.84*depress);
        transformed.xz+=position.y*grassSize.y*(vec2(.119,.077)*windGain*breeze+towards*.923*depress)*fade;
      }
      meadowTint=soil?vec3(.869):grassDye.rgb*mix(.49,1.19,position.y);
    `)
    shader.fragmentShader='varying vec3 meadowTint;\n'+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=meadowTint;')
      .replace('#include <map_fragment>',`
        vec4 blades=texture2D(map,vMapUv,-.63);
        blades.a=clamp(blades.a*1.41,0.,1.);
        diffuseColor*=blades;
      `)
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=mat3(viewMatrix)*vec3(0.,1.,0.);')
  }
  return m
}
const identity=new T.Matrix4()
// Once the fade in grassMaterial reaches zero, both crossed cards and
// the ground patch have zero area. Bound the exact shader limit from
// above. Around fract() discontinuities keep the full non-remote radius.
// Include small advances so walking does not reupload all three buffers
// for each step. The shader continues to read the live visitor position.
const travel=.64
function grassLimit(row,radius){
  if(row.remote)return radius*1.386+.16+travel
  const phase=row.s*5.736,f=phase-Math.floor(phase)
  return radius*(f<.01?1:.713+.287*f)+.16+travel
}
export class Meadow{
  cache=new Map()
  queue=[]
  patches=[]
  strips=[]
  view=new Footprint()
  visitor={value:new T.Vector4()}
  constructor(scene,world,clock){
    this.world=world
    const mat=grassMaterial(clock,this.visitor,()=>this.ready=true)
    const mesh=this.mesh=new T.Mesh(fieldGeometry(23040),mat)
    mesh.name='Осенняя трава'
    mesh.intersectsFrustum=frustum=>this.selectGrass(frustum)
    mesh.visible=false
    mesh.receiveShadow=true
    scene.add(mesh)
  }
  update(p,q,force){
    const radius=[21,27,34][q]
    this.visitor.value.set(p.x,p.z,radius,p.car?1.46:.612)
    this.mesh.visible=!!this.ready
    if(!this.ready)return
    let changed=false
    if(force||q!==this.q||Math.hypot(p.x-this.x,p.z-this.z)>5.11){
      this.x=p.x;this.z=p.z;this.q=q
      this.queue.length=0
      const edge=radius*1.386+span*.71+5.23
      for(const [key,a] of this.cache)if(Math.hypot(a.x-p.x,a.z-p.z)>edge+5.9){
        this.cache.delete(key);changed=true
      }
      for(let i=Math.floor((p.x-edge)/span);i<=Math.floor((p.x+edge)/span);i++)
        for(let j=Math.floor((p.z-edge)/span);j<=Math.floor((p.z+edge)/span);j++){
          const x=(i+.5)*span,z=(j+.5)*span,d=Math.hypot(x-p.x,z-p.z),key=10000*i+j
          if(d<edge&&!this.cache.has(key))this.queue.push({x,z,d,i,j,key})
        }
      this.queue.sort((a,b)=>a.d-b.d)
    }
    const start=performance.now()
    while(this.queue.length){
      const a=this.queue.shift()
      a.rows=meadowTile(this.world,a.i,a.j)
      this.cache.set(a.key,a)
      changed=true
      if(!force&&performance.now()-start>1.17)break
    }
    if(changed)this.collectGrass(radius)
  }
  // Keep the original iteration order, radius test and instance budget,
  // even when an entire tile is currently behind the camera. The rows
  // belong to the tile cache; only references are needed here.
  collectGrass(radius){
    const {patches,strips}=this
    const limit=this.mesh.geometry.attributes.patchPosition.count
    this.limits??=new Float32Array(limit)
    this.fadeRadius=radius
    patches.length=strips.length=0
    for(const {rows} of this.cache.values()){
      let strip
      for(const row of rows){
        const {x,z,h,side,remote}=row
        const end=radius*(remote?1.386:1)+5.32
        if((x-this.x)**2+(z-this.z)**2>end*end)continue
        if(patches.length===limit)return
        if(!strip||strip.count===24){
          strip={start:patches.length,count:0,slot:-1,left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity}
          strips.push(strip)
        }
        // The rotated footprint reaches .47 * sqrt(2). Wind moves a
        // tip by at most 1.43 * 1.84 * .119 * h on either axis and
        // depression by at most 1.46 * .923 * h under a car.
        const r=.67*side+1.7*h
        strip.left=Math.min(strip.left,x-r)
        strip.top=Math.min(strip.top,z-r)
        strip.right=Math.max(strip.right,x+r)
        strip.bottom=Math.max(strip.bottom,z+r)
        strip.count++
        this.limits[patches.length]=grassLimit(row,radius)**2
        patches.push(row)
      }
    }
  }
  selectGrass(frustum){
    const mesh=this.mesh
    const view=mesh.castShadow||!mesh.matrixWorld.equals(identity)?null:this.view.set(frustum)
    return this.packGrass(view,view&&!mesh.material.wireframe&&streetView(frustum))
  }
  // Three uploads instanced attributes after intersectsFrustum. Compact
  // independently for the main camera and mirrors. Unmoved runs already
  // occupy the right slots, so a stationary view requires no uploads.
  packGrass(view,street=false){
    const geometry=this.mesh.geometry
    const {patchPosition,grassSize,grassDye}=geometry.attributes
    const visitor=this.visitor.value
    const filter=street&&this.fadeRadius===visitor.z
    if(filter&&(this.maskX===undefined||(visitor.x-this.maskX)**2+(visitor.y-this.maskZ)**2>travel**2)){
      this.maskX=visitor.x;this.maskZ=visitor.y
    }
    let n=0,dirty=false
    for(const strip of this.strips){
      if(view&&!view.intersectsBox(strip.left,strip.top,strip.right,strip.bottom)){
        strip.slot=-1
        continue
      }
      // One bit per patch (at most 24). A turn or an advance can expose
      // new blades even when the first GPU slot of this strip is unchanged.
      let mask=(1<<strip.count)-1
      if(filter){
        if(strip.x===this.maskX&&strip.z===this.maskZ)mask=strip.coverage
        else{
          for(let j=0;j<strip.count;j++){
            const row=this.patches[strip.start+j]
            if((row.x-this.maskX)**2+(row.z-this.maskZ)**2>this.limits[strip.start+j])mask&=~(1<<j)
          }
          strip.x=this.maskX;strip.z=this.maskZ;strip.coverage=mask
        }
      }
      if(!mask){strip.slot=-1;continue}
      if(strip.slot===n&&strip.mask===mask){n+=strip.used;continue}
      strip.mask=mask
      dirty=true
      strip.slot=n
      for(let i=strip.start;i<strip.start+strip.count;i++){
        if(!(mask&(1<<(i-strip.start))))continue
        const {x,y,z,h,c,s,id,side,remote,r,g,b,leaves}=this.patches[i]
        patchPosition.setXYZW(n,x,y,z,id+(remote?8:0))
        grassSize.setXYZW(n,side,h,c,s)
        grassDye.setXYZW(n,r,g,b,leaves)
        n++
      }
      strip.used=n-strip.slot
    }
    geometry.instanceCount=n
    if(dirty)for(const a of [patchPosition,grassSize,grassDye]){
      a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true
    }
    return n>0
  }
}

// A rotated second sample of the same turf, plus broad patches of damp
// ground. Interpolate the patch colours across different base lawn UVs.
export function meadowGround(mat){
  mat.customProgramCacheKey=()=>'autumn-lawn-1'
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 lawnXZ;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n lawnXZ=position.xz;')
    shader.fragmentShader='varying vec2 lawnXZ;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',`
        #include <map_fragment>
        vec2 other=mat2(.0721,.091,-.091,.0721)*lawnXZ;
        vec3 coarse=texture2D(map,other).rgb;
        float turfPatch=sin(lawnXZ.x*.21-lawnXZ.y*.15)+sin(lawnXZ.y*.31+lawnXZ.x*.19)*.674;
        float wash=clamp(.318+.28*turfPatch+.157*cos(lawnXZ.x*.65+lawnXZ.y*.42),.0,1.);
        diffuseColor.rgb=mix(diffuseColor.rgb,coarse*.792,.338);
        diffuseColor.rgb*=mix(vec3(.84,.923,.742),vec3(1.38,1.08,.919),wash);
      `)
  }
  return mat
}
