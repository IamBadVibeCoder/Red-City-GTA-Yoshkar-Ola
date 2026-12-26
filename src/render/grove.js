import {streetTexture} from './textures.js'
import {Footprint} from './footprint.js'
import {blocked,envelope,screen,streetView} from './occlusion82.js'
import {trunkRadii} from '../geo/wood.js'
import * as T from 'three'
import trees from './grove.json' with {type:'json'}

// One 12-byte record per Blender vertex. Normals are shared at the
// branch rings. Leaf normals point out of the crown for soft light.
export function treeGeometry([count,encoded],shape){
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
  const src=new DataView(bytes.buffer)
  const pos=new Float32Array(count*3),uv=new Float32Array(count*2),rgb=new Float32Array(count*3)
  const bend=new Float32Array(count)
  for(let i=0;i<count;i++){
    const p=i*12
    uv[i*2]=src.getUint16(p+6,true)/65535
    uv[i*2+1]=src.getUint16(p+8,true)/65535
    for(let j=0;j<3;j++){
      pos[i*3+j]=src.getInt16(p+2*j,true)/2048
      rgb[i*3+j]=src.getUint8(p+10)/176
    }
    bend[i]=src.getUint8(p+11)/255
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  geo.setAttribute('bend',new T.BufferAttribute(bend,1))
  geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,count*12),1))
  if(shape)shape(geo.attributes)
  geo.computeVertexNormals()
  const n=geo.attributes.normal,v=new T.Vector3()
  for(let i=0;i<count;i++){
    if(uv[i*2+1]<.25)n.setXYZ(i,0,1,0)
    else if(bend[i]){
      v.fromArray(pos,i*3)
      v.y=1.5+v.y*.27
      v.normalize()
      n.setXYZ(i,v.x,v.y,v.z)
    }
  }
  geo.computeBoundingSphere()
  return geo
}

// Derive the two local growth forms once, reusing bark, needle fans,
// branch rings and the wind weights of the packed assets.
export function crownGeometry(id){
  if(id<4)return treeGeometry(trees[id])
  return treeGeometry(trees[id===4?3:2],attrs=>shapeCrown(attrs,id===4))
}
function shapeCrown({position:p,uv,color,bend},pine){
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z)
    if((y<.65&&r<1&&!bend.getX(i))||uv.getY(i)<.25)continue
    const a=Math.atan2(z,x)
    if(pine){
      // Long clear bole, copper bark above the furrows, spreading whorls
      // and an asymmetric, shallow top in place of a spruce spire.
      const top=Math.max(0,(y-1.5)/8.5)
      const reach=Math.min(1,r*.97)
      const width=1+reach*(top*1.15+.16*Math.cos(3*a+y*.62)-.23)
      const h=5.1+top*4.9+reach*(.42*Math.sin(a*4+y*.3)-Math.max(0,1.5-y)*.81)
      p.setXYZ(i,x*width+.23*top,h,z*width)
      if(!bend.getX(i)){
        const c=color.getX(i)
        color.setXYZ(i,c*1.63,c*1.12,c*.82)
      }
    }else{
      // Arching limbs. The ends hang below the inner forks, especially
      // on the long flexible outer sprays. Keep the litter on the soil.
      const outer=Math.min(1,Math.max(0,(r-.48)*.35))
      const width=1+outer*.09
      const drop=outer*outer*(2.08+.51*Math.cos(a*7)+(1-bend.getX(i))*.73)
      p.setXYZ(i,x*width,Math.max(.38,y+.35*outer-drop),z*width)
      if(!bend.getX(i)&&uv.getX(i)>.75)color.setX(i,color.getX(i)*.83)
    }
  }
}
const coverage=`
  float depthMix=smoothstep(rcCanopy.z,rcCanopy.w,length(rcRoot-rcCanopy.xy));
  float threshold=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
`
// Object-space distance and the same threshold in both materials keep
// the two layers complementary, including through the wet road pass.
export function treeMix(shader,zone,near){
  shader.uniforms.rcCanopy=zone
  shader.vertexShader='varying vec2 rcRoot;\n'+shader.vertexShader.replace('#include <project_vertex>',(near?
    'rcRoot=(instanceMatrix*vec4(position,1.)).xz;':'rcRoot=position.xz;')+'\n#include <project_vertex>')
  shader.fragmentShader='varying vec2 rcRoot; uniform vec4 rcCanopy;\n'+shader.fragmentShader
    .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+coverage+
      (near?'if(threshold<depthMix)discard;':'if(threshold>=depthMix)discard;'))
}

// Ground relief and pitched cameras can move the crowns vertically. Only
// reject an instance whose full horizontal footprint misses the view.
const footprint=new Footprint(),identity=new T.Matrix4(),sources=new WeakMap()
function treeSource(mesh){
  const {position,uv,bend}=mesh.geometry.attributes
  let crown=0,stem=0,root=0,low=Infinity,high=-Infinity
  for(let i=0;i<position.count;i++){
    const r=Math.hypot(position.getX(i),position.getZ(i)),y=position.getY(i)
    root=Math.max(root,r)
    low=Math.min(low,y)
    high=Math.max(high,y)
    if(uv.getX(i)>.75&&y<2.4)stem=Math.max(stem,r)
    // See the shader below. |lean| <= .5 and the wind amplitude is
    // at most 1.47 * (0.191 + 1.23) * 1.29 < 3 with weather.wind <= 1.
    const sway=.077*Math.max(0,y-1.08)+3*(.008*Math.max(0,y-1.6)+.066*bend.getX(i)+.006*Math.max(0,y-3))
    crown=Math.max(crown,r+sway)
  }
  const n=mesh.instanceMatrix.count
  const source={crown,stem,root,low,high,count:0,slots:new Int32Array(n),radius:new Float32Array(n),
    reach:new Float32Array(n),horizontal:new Float32Array(4*n),vertical:new Float32Array(4*n),
    matrices:new Float32Array(n*16),colors:new Float32Array(n*3),roots:new Float32Array(n)}
  sources.set(mesh,source)
  return source
}
function changed(mesh){
  mesh.instanceMatrix.needsUpdate=true
  mesh.instanceColor.needsUpdate=true
  mesh.geometry.attributes.rootScale.needsUpdate=true
}
// Grove.update writes the full candidate list only when a tile or the
// player's location changes. Keep this order for every subsequent view.
function rememberTrees(mesh,zone){
  const source=sources.get(mesh)??treeSource(mesh)
  source.zone=zone
  source.count=mesh.count
  if(!mesh.count)return
  source.matrices.set(mesh.instanceMatrix.array)
  source.colors.set(mesh.instanceColor.array)
  source.roots.set(mesh.geometry.attributes.rootScale.array)
  const a=source.matrices
  for(let i=0;i<source.count;i++){
    const k=16*i
    const scale=Math.sqrt(Math.max(a[k]**2+a[k+2]**2,a[k+8]**2+a[k+10]**2))
    source.radius[i]=scale*(source.crown+source.stem*Math.max(0,source.roots[i]-1))
    // The blend shader measures the undeformed vertex, even in a gust.
    // Keep an extra margin for coordinate rounding on outlying streets.
    source.reach[i]=scale*source.root+.16
    source.vertical[i*4+2]=NaN
    source.slots[i]=i
  }
  changed(mesh)
}
function hiddenTree(s,i,x,z){
  const a=s.horizontal,v=s.vertical,k=i*4
  if(Number.isNaN(v[k+2])){
    const r=s.radius[i]+.16,h=s.matrices[i*16+5]
    a[k]=x-r;a[k+1]=z-r;a[k+2]=x+r;a[k+3]=z+r
    // The tree vertex shader's vertical wind travel is below 0.1 * h.
    v[k]=(s.low-.15)*h-.1;v[k+1]=(s.high+.15)*h+.1
    envelope(x-r,z-r,x+r,z+r,v,k+2)
  }
  return blocked(screen,a,v,i)
}
function packTrees(mesh,view,street=false){
  const s=sources.get(mesh)
  if(!s)return false
  const m=mesh.instanceMatrix.array,c=mesh.instanceColor?.array,r=mesh.geometry.attributes.rootScale.array
  const zone=s.zone.value
  let count=0,dirty=false
  for(let i=0;i<s.count;i++){
    const k=i*16,x=s.matrices[k+12],z=s.matrices[k+14]
    if(view&&!view.intersectsCircle(x,z,s.radius[i]))continue
    if(street&&((x-zone.x)**2+(z-zone.y)**2>(zone.w+s.reach[i])**2||
        screen.cones.length&&hiddenTree(s,i,x,z)))continue
    if(s.slots[count]!==i){
      for(let j=0;j<16;j++)m[count*16+j]=s.matrices[k+j]
      for(let j=0;j<3;j++)c[count*3+j]=s.colors[i*3+j]
      r[count]=s.roots[i]
      s.slots[count]=i
      dirty=true
    }
    count++
  }
  if(dirty)changed(mesh)
  mesh.count=count
  return count>0
}
function restoreTrees(mesh){return packTrees(mesh,null)}
// Three calls intersectsFrustum before uploading attributes on each
// render. Water, mirrors and the street get independent selections.
// A shadow caster could be submitted twice in the same render.
function selectTrees(frustum){
  if(!this.boundingSphere)this.computeBoundingSphere()
  if(this.castShadow||!this.matrixWorld.equals(identity))return restoreTrees(this)
  return packTrees(this,footprint.set(frustum),!this.material.wireframe&&streetView(frustum))
}

export class Grove{
  constructor(scene,clock,pine){
    this.pine=pine
    this.scene=scene
    const zone=this.zone={value:new T.Vector4(0,0,-2,-1)}
    this.groups=[]
    const tex=streetTexture('canopy',()=>{this.ready=true})
    tex.colorSpace=T.SRGBColorSpace
    const m=this.material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:tex,alphaTest:.375})
    m.onBeforeCompile=shader=>{
      treeMix(shader,zone,true)
      shader.uniforms.windTime=clock
      shader.uniforms.windGain=clock.gain
      shader.vertexShader='attribute float bend,rootScale; uniform float windTime,windGain; varying float spray;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 base=instanceMatrix[3].xyz;
        // Crown width and stop pruning must not shrink a solid trunk.
        if(uv.x>.75)transformed.xz*=mix(rootScale,1.,smoothstep(.85,2.4,position.y));
        // Lean the upper stem and its branches together. The foot,
        // exposed roots and first metre keep their collision positions.
        float lean=fract(base.x*.821+base.z*.347)-.5;
        transformed.x+=lean*.154*max(0.,position.y-1.08);
        spray=bend;
        float phase=base.x*.19+base.z*.31;
        float wave=sin(phase+windTime*.875)+.47*sin(1.95*windTime+position.z+position.x*.75);
        wave*=windGain;
        transformed.x+=wave*(max(0.,position.y-1.6)*.008+bend*.066);
        transformed.z+=wave*max(0.,position.y-3.)*.006;
        transformed.y+=windGain*bend*.053*sin(phase+position.x*2.7+windTime*2.4);
      `)
      shader.fragmentShader='varying float spray;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(spray>0.)outgoingLight=outgoingLight*.838+diffuseColor.rgb*.202;
        #include <opaque_fragment>
      `)
    }
    m.customProgramCacheKey=()=> 'RedCityGrove2'
    const spruce=m.clone()
    spruce.map=pine
    spruce.onBeforeCompile=m.onBeforeCompile
    spruce.customProgramCacheKey=m.customProgramCacheKey
    for(let id=0;id<6;id++){
      const geo=crownGeometry(id)
      geo.setAttribute('rootScale',new T.InstancedBufferAttribute(new Float32Array(96),1).setUsage(T.DynamicDrawUsage))
      const o=new T.InstancedMesh(geo,id===3||id===4?spruce:m,96)
      o.count=0
      o.name='Деревья рядом'
      o.intersectsFrustum=selectTrees
      o.receiveShadow=true
      o.instanceMatrix.setUsage(T.DynamicDrawUsage)
      scene.add(o)
      this.groups.push(o)
    }
    this.color=new T.Color()
    this.place=new T.Object3D()
  }
  update(terrain,p){
    if(!this.ready||!this.pine?.image?.width)return
    const q=terrain.q,start=[18,31,43][q],end=[29,46,61][q]
    this.zone.value.set(p.x,p.z,start,end)
    if(this.last&&this.q===q&&terrain.queue.length===this.pending&&
       (this.last.x-p.x)**2+(this.last.z-p.z)**2<1.6)return
    this.last={x:p.x,z:p.z}
    this.q=q
    this.pending=terrain.queue.length
    this.visibleCount=0
    for(const o of this.groups)o.count=0
    const obj=this.place
    for(const list of [terrain.surface.userData.canopy,...Array.from(terrain.active.values(),a=>a.detail&&a.mesh.userData.canopy)]){
      if(!list)continue
      for(const row of list){
        const [x,z,r,h,i,rot,tint]=row
        if(!h||(x-p.x)**2+(z-p.z)**2>(end+h*.55+2)**2)continue
        let o=this.groups[i]
        if(o.count===o.instanceMatrix.count){
          const larger=new T.InstancedMesh(o.geometry,o.material,o.count*2)
          larger.count=o.count
          larger.name=o.name
          larger.intersectsFrustum=selectTrees
          larger.receiveShadow=true
          larger.instanceMatrix.setUsage(T.DynamicDrawUsage)
          larger.instanceMatrix.array.set(o.instanceMatrix.array)
          const roots=new Float32Array(o.count*2)
          roots.set(o.geometry.attributes.rootScale.array)
          o.geometry.dispose()
          larger.geometry.setAttribute('rootScale',new T.InstancedBufferAttribute(roots,1).setUsage(T.DynamicDrawUsage))
          larger.setColorAt(0,this.color)
          larger.instanceColor.array.set(o.instanceColor.array)
          o.removeFromParent()
          o.dispose()
          this.scene.add(larger)
          this.groups[i]=o=larger
        }
        const k=h*.1,radius=k*(row[7]??1)
        const source=i===4?3:i===5?2:i
        o.geometry.attributes.rootScale.setX(o.count,(trunkRadii[row[8]??source]/trunkRadii[source])/(row[7]??1))
        obj.position.set(x,0,z)
        obj.rotation.y=rot
        obj.scale.set(radius*(1+.085*Math.cos(x)),k,radius*(1+.096*Math.sin(z)))
        obj.updateMatrix()
        o.setMatrixAt(o.count,obj.matrix)
        this.color.setHex(tint).lerp(white,.16).multiplyScalar(i===3||i===4?1.21:1.09)
        o.setColorAt(o.count++,this.color)
        this.visibleCount++
      }
    }
    for(const o of this.groups)rememberTrees(o,this.zone)
  }
}
const white=new T.Color(0xffffff)
