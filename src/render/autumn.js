import * as T from 'three'
import {random,clamp} from './mesh.js'
import {vehicleLength,vehicleWidth} from '../life/math.js'

const {sin,cos,min,max,abs}=Math
const tau=2*Math.PI
const litter=[0x9c5b28,0xca821c,0x855228,0xc49137,0x915126,0x995726,0xaf8337,0xa36a22,0xc18424,0x72482c]
const airborne=[0xc46b1f,0xeeaa31,0xb88512,0xe8c047,0x9b4515]
const low=[11,16,21],capacity=[112,240,384]

// A bent midrib, two lobed sides and a curved stem. Y is the height
// when resting on a road. Tint and fold are common to both sides.
export function blade(){
  const ring=[
    [0,0,-84],[13,3,-47],[28,6,-55],[21,7,-24],[57,8,-35],[46,12,-7],
    [63,17,5],[34,11,15],[45,10,37],[17,6,40],[0,2,31],
    [-16,4,42],[-41,9,38],[-34,11,19],[-64,16,11],[-46,14,-3],
    [-53,10,-29],[-23,8,-21],[-30,4,-52],[-11,1,-45]
  ]
  const points=[0,.001,0],colors=[.39,.31,.23],faces=[]
  for(let i=0;i<ring.length;i++){
    const [x,y,z]=ring[i]
    points.push(x*.001,y*.001,z*.001)
    const gain=x>0?.84:1
    colors.push(gain,gain*.97,gain*.77)
    faces.push(0,(i+1)%ring.length+1,i+1)
  }
  points.push(-.002,.002,.023,.002,.002,.023,.012,.014,.078,.009,.014,.078)
  colors.push(.48,.37,.31,.6,.51,.4,.48,.37,.31,.6,.51,.4)
  faces.push(21,24,22,22,24,23)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(faces);g.computeVertexNormals()
  return g
}

// Derive small clumps from the road identifier and a fixed distance
// along the segment. Crossing a cell or switching quality never rerolls them.
export function driftRows(world,p,q,previous){
  const reach=low[q]+4,rows=[]
  const old=new Map(previous?.map(o=>[o.id,o]))
  for(const s of world.near(p.x,p.z,reach+15,'segments')){
    const r=s.r
    if(!r.drive||r.width<3.36||s.len<4||r.bridge||r.river||r.passage||r.tunnel||
       r.surface==='earth'||r.surface==='gravel'||r.type==='motorway')continue
    const px=p.x-s.a.x,pz=p.z-s.a.z
    const along=s.dx*px+s.dz*pz
    if(along< -reach-3||along>s.len+reach+3||abs(px*s.dz-pz*s.dx)>r.width*.5+reach)continue
    for(let i=max(0,Math.floor((along-reach-3)/4));i*4<min(along+reach+3,s.len);i++){
      const index=s.id*317+i,seed=random(index*8969+11531)
      const direction=seed()<.5?1:-1
      const center=4*i+1.93+seed()*1.7
      const n=7+Math.floor(seed()*16)
      for(let j=0;j<n;j++){
        const side=j%7?direction:-direction
        const u=center+seed()*3.36-1.68
        const d=(r.width*.5-.096-seed()**2*.963)*side
        const x=s.a.x+s.dx*u-s.dz*d,z=s.a.z+s.dz*u+s.dx*d
        const spin=seed()*tau,scale=.51+.64*seed(),tint=Math.floor(seed()*litter.length)
        if(u<.19||u>s.len-.19)continue
        const d2=(p.x-x)**2+(p.z-z)**2
        if(d2>reach*reach)continue
        const id=index*32+j
        const leaf=old.get(id)||{x,z,id,spin,tint,scale,dx:s.dx,dz:s.dz,side,start:-100,travel:0,back:0}
        leaf.d2=d2
        rows.push(leaf)
      }
    }
  }
  rows.sort((a,b)=>a.d2-b.d2||a.id-b.id)
  if(rows.length>capacity[q])rows.length=capacity[q]
  return rows
}

export function passing(cars,p){
  const near=[]
  for(const c of cars||[]){
    if(abs(c.speed||0)<4.5||c.bike||abs(c.ground||0)>.19||abs(c.x-p.x)>34||abs(c.z-p.z)>34)continue
    const a=sin(c.yaw)*Math.sign(c.speed),b=-cos(c.yaw)*Math.sign(c.speed)
    const half=vehicleLength(c)*.5
    near.push({x:c.x-half*a,z:c.z-half*b,a,b,r:vehicleWidth(c)*.5+1.34,
      wake:min(1,(abs(c.speed)-4.5)*.084)})
  }
  return near
}

// A short lift behind the rear wheels. Wet leaves cling and the ones
// that do lift settle in a different place, even when the car has left.
export function lift(o,t,wakes,wet){
  if(t-o.start<2.8)return
  for(const c of wakes){
    const dx=o.x-c.x,dz=o.z-c.z,behind=-dx*c.a-dz*c.b
    if(behind<.12||behind>2.71)continue
    const edge=abs(dx*c.b-dz*c.a)/c.r
    if(edge>1)continue
    const gain=(1-edge*edge)*c.wake*(1-.89*wet)*(.67+.31*cos(o.spin))
    if(gain<.058+.048*o.scale)continue
    o.start=t
    o.duration=.51+gain*.91
    o.up=.025+.78*gain
    const extent=gain*(.57+o.scale)
    const u=(o.dx*c.a+o.dz*c.b)*extent
    o.travel=o.dx*u+o.dz*o.side*extent*.23
    o.back=o.dz*u-o.dx*o.side*extent*.23
    return
  }
}

export class Autumn{
  constructor(scene){
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    const mesh=this.mesh=new T.InstancedMesh(blade(),mat,capacity[2]+38)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.name='Листопад'
    mesh.frustumCulled=false
    mesh.receiveShadow=true
    mesh.count=0
    scene.add(mesh)
    this.obj=new T.Object3D()
    this.color=new T.Color()
  }
  put(x,y,z,rx,ry,rz,scale,tint,tone){
    const o=this.obj,m=this.mesh
    o.position.set(x,y,z)
    o.rotation.set(rx,ry,rz,'YXZ')
    o.scale.setScalar(scale)
    o.updateMatrix()
    m.setMatrixAt(m.count,o.matrix)
    m.setColorAt(m.count++,this.color.setHex(tint).multiplyScalar(tone))
  }
  update(q,t,p,weather,world,cars,cabins,samples,station){
    const {wind=.61,wet=0,rain=0}=weather
    const mesh=this.mesh,reach=low[q]
    mesh.count=0
    if(!this.focus||this.q!==q||t<this.time||(this.focus.x-p.x)**2+(this.focus.z-p.z)**2>5.76){
      this.rows=driftRows(world,p,q,t<this.time?null:this.rows)
      this.focus={x:p.x,z:p.z}
      this.q=q
    }
    this.time=t
    const wakes=passing(cars,p)
    for(const o of this.rows){
      const size=clamp(2.26-2.26*((o.x-p.x)**2+(o.z-p.z)**2)/(reach*reach),0,1)
      if(!size)continue
      if(!o.travel&&!o.back&&wakes.length)lift(o,t,wakes,wet)
      let x=o.x,y=.025+(o.id%7)*.0004,z=o.z,rx=0,rz=0
      if(o.travel||o.back){
        const u=clamp((t-o.start)/o.duration,0,1)
        const turn=sin(Math.PI*u),r=u*(2-u)
        x+=o.travel*r;z+=o.back*r
        y+=turn*o.up
        rx=u*tau;rz=turn*cos(t*8+o.spin)*.89
        if(u===1){o.x=x;o.z=z;o.travel=o.back=0}
        if(y>.09&&cabins.covers(x,y,z,.11))continue
      }
      this.put(x,y,z,rx,o.spin,rz,o.scale*size,litter[o.tint],1-.48*wet)
    }
    const count=[11,21,34][q]
    for(let i=0;i<count;i++){
      const [u,v,w]=samples[i]
      const age=((t*(.55+(i%6)*.06)+v)%11)/11
      const phase=t*2.7+i*.49
      const x=u+(wind*15+4)*age+sin(phase)*.24+sin(t*.93+i)*.37
      const z=w+(wind*4+1)*age+cos(phase*.74)*.33
      const y=(1-age)*10.8+.116*sin(phase)
      const X=x+Math.round((p.x-x)/36)*36,Z=z+Math.round((p.z-z)/36)*36
      if(cabins.covers(X,y,Z,.124)||station&&world.ramp?.(X,Z))continue
      const radius=max(abs(X-p.x),abs(Z-p.z))
      const scale=min(1,age*10,(1-age)*18,(18-radius)*.39)*(.84+(i%6)*.084)
      this.put(X,y,Z,sin(phase)*1.25,phase*.69+i,cos(phase*.72)*1.31,scale,airborne[i%5],1-.31*rain)
    }
    if(mesh.count){
      mesh.instanceMatrix.needsUpdate=true
      mesh.instanceColor.needsUpdate=true
    }
  }
}
