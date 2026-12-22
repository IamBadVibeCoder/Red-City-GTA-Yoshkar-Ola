import * as T from 'three'
import { Batch, canvasTexture } from '../render/mesh.js'
import { band, fadeMaterial } from '../render/visibility.js'
import { trainExits as exits } from '../life/trains.js'
import { distance2 } from '../life/math.js'
import mesh from './railbus.json' with {type:'json'}
import {saloonKit,makeSaloon,saloon,stowSaloon} from './rail-saloon.js'

const silver=0xbec4c7,red=0xc9332d,seal=0x171b21,iron=0x47535d
const glass=0x26373e
const panes=[[-9.838,1.005],[-8.531,1.184],[9.919,1.128]]
for(let i=0;i<8;i++)panes.push([-5.451+1.654*i,1.572])

// Blender faces are flat triangles. Fill exact-size buffers directly, so
// the first railcar in range does not allocate and copy four growable lists.
export function railMesh(record=mesh){
  const {p,f}=record,count=f.length/4*3
  const positions=new Float32Array(count*3),colors=new Float32Array(count*3)
  const indices=count>65534?new Uint32Array(count):new Uint16Array(count)
  const swatches=new Map()
  for(let i=0,k=0,r=0;i<f.length;i+=4){
    const value=f[i]
    let c=swatches.get(value)
    if(!c){c=new T.Color(value);swatches.set(value,c)}
    for(let j=1;j<=3;j++){
      const n=f[i+j]*3
      positions[r]=p[n];colors[r++]=c.r
      positions[r]=p[n+1];colors[r++]=c.g
      positions[r]=p[n+2];colors[r++]=c.b
      indices[k]=k;k++
    }
  }
  const g=new T.BufferGeometry()
  g.setIndex(new T.BufferAttribute(indices,1))
  g.setAttribute('position',new T.BufferAttribute(positions,3))
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(count*2),2))
  g.computeVertexNormals()
  g.computeBoundingSphere()
  return g
}

// All panes share one cabin texture. Seats, silhouettes, a strip of
// overhead lighting and the vestibule remain visible in an evening stop.
function compartments(){
  if(typeof document==='undefined')return null
  return canvasTexture(1024,512,c=>{
    for(let i=0;i<16;i++){
      c.save()
      c.translate(i%4*256,Math.floor(i*.25)*128)
      c.beginPath();c.rect(0,0,256,128);c.clip()
      const band=(shade,x,y,w,h)=>{
        c.fillStyle=shade
        c.fillRect(x,y,w,h)
      }
      const person=(x,y,r,dark='#242935')=>{
        c.save()
        c.translate(x,y)
        c.scale(i>=13?2.16:1.28,1)
        c.translate(-x,-y)
        c.fillStyle=dark
        c.beginPath();c.ellipse(x,y,r*.79,r,.17,0,Math.PI*2);c.fill()
        c.beginPath();c.ellipse(x-4,y+r*2.35,r*1.72,r*1.65,-.08,0,Math.PI*2);c.fill()
        band(dark,x-r*.44,y+r*.49,r*.96,r*.93)
        c.restore()
      }
      const sky=c.createLinearGradient(0,0,0,128)
      sky.addColorStop(0,'#1d303e');sky.addColorStop(.24,'#647177')
      sky.addColorStop(.7,'#48545c');sky.addColorStop(1,'#20272e')
      band(sky,0,0,256,128)
      if(i<2){
        band('#344048',11,25,196,74)
        band('#1e2d38',22,28,139,72)
        band('#3a434c',25,33,133,61)
      }else if(i<11){
        band('#a9a89a',0,0,256,115)
        band('#384452',9,14,231,96)
        band(sky,14,19,221,86)
        band('#647078',156,16,6,96)
        band('#59646d',0,39,256,5)
        band('#333d45',0,3,256,6)
        for(let j=0;j<3;j++){
          const x=j*103-18+i*19%45
          band('#26323a',x,81,61,52)
          band('#52606a',x+2,83,56,41)
          band('#9da4a0',x+7,85,46,16)
        }
        if(i%2)person(77+i*29%53,69-i%7,20+i%3)
        if(i%3===0)person(206,65+i%9,19,'#41403e')
        for(let j=0;j<2;j++){
          const x=j*161+i*13%81-23
          band('#202633',x,105,73,41)
          band('#454c54',x+3,108,66,34)
          band('#9b9e97',x+8,108,54,10)
        }
      }else if(i===11){
        band('#798283',0,0,256,128)
        band('#464f51',0,44,256,17)
        band('#ded9ca',0,61,256,29)
        band('#525961',0,96,256,19)
      }else if(i===12){
        band('#d6d5bd',12,0,232,114)
        band('#868885',44,10,168,104)
        for(const x of [51,132]){
          band('#c0c6c1',x,14,73,89)
          band('#363b46',x+10,23,53,44)
          band('#6a7679',x+13,26,47,38)
          band('#787c76',x+11,80,54,17)
        }
        band('#fbf0d7',0,0,256,5)
        band('#767575',12,103,232,15)
        band('#beb296',21,119,215,3)
        for(const x of [22,229]){
          band('#443c32',x,16,8,105)
          band('#f1bd45',x,16,5,104)
        }
      }else if(i===13||i===14){
        band('#1c242c',9,26,185,101)
        band('#2c3944',13,29,177,71)
        band('#50606a',17,32,151,64)
        band('#3f4a51',92,29,7,74)
        if(i===13)person(111,63,15)
        band('#17202a',0,96,256,32)
        band('#333b44',0,102,256,6)
        for(let j=0;j<12;j++)band('#928567',13+20*j,113,6,3)
      }
      const depth=c.createRadialGradient(127,53,22,127,53,151)
      depth.addColorStop(0,'rgba(9,12,16,0)')
      depth.addColorStop(1,'rgba(9,12,16,.47)')
      band(depth,0,0,256,128)
      c.restore()
    }
  },false)
}
function paneUV(i,a=0,b=1){
  const u=(i%4+.008)*.25,v=(3-Math.floor(i*.25)+.013)*.25
  const x=u+.246,y=v+.2435
  return [u+(x-u)*a,v,u+(x-u)*b,v,u+(x-u)*b,y,u+(x-u)*a,y]
}

const windshield=(x,y,d=.018)=>[x,y,-11.126+.436*(y-2.064)-d+Math.max(0,Math.abs(x)-.914)*.141]
function glazing(b,textured=false){
  for(const s of [-1,1]){
    b.quad(textured?0xa9bbc0:0x243139,windshield(s*.067,2.214),windshield(s*1.243,2.214),
      windshield(s*1.15,3.376),windshield(s*.064,3.376),paneUV(s>0?13:14))
    for(const [i,[z,d]] of panes.entries()){
      const x=s*1.553
      const a=z-d*.5+.072,h=z+d*.5-.072
      b.quad(textured?0xa6c8cf:glass,[x,2.02,a],[x,2.02,h],[x,2.933,h],[x,2.933,a],paneUV(i))
      b.quad(textured?0x718995:0x364850,[x,3.012,a],[x,3.012,h],[x,3.217,h],[x,3.217,a],paneUV(i<2?i:11))
    }
    if(textured)for(const z of exits){
      const x=s*1.552
      b.quad(0xd0cec7,[x,1.204,z-.633],[x,1.204,z+.633],[x,3.283,z+.633],[x,3.283,z-.633],paneUV(12))
    }
  }
}

function beamTexture(){
  if(typeof document==='undefined')return null
  return canvasTexture(128,128,c=>{
    const beam=c.createRadialGradient(64,64,2,64,64,63)
    for(const [x,a] of [[0,1],[.12,.71],[.31,.26],[.55,.09],[1,0]])
      beam.addColorStop(x,'rgba(255,230,178,'+a+')')
    c.fillStyle=beam
    c.fillRect(0,0,128,128)
  },false)
}
function cabBeam(){
  const b=new Batch()
  const flood=(x,y,z,half)=>{
    const l=x-half,r=x+half,m=y-half,n=y+half
    b.quad(0xffedc4,[l,m,z],[r,m,z],[r,n,z],[l,n,z])
  }
  for(const s of [-1,1])flood(s*.801,1.686,-11.25,.64)
  flood(0,3.682,-10.604,.982)
  const h=.053
  b.quad(0x766856,[-2.34,h,-10.9],[2.34,h,-10.9],[4.32,h,-27.1],[-4.32,h,-27.1])
  return b.geometry()
}

function contact(){
  if(typeof document==='undefined')return null
  return canvasTexture(128,512,(c,w,h)=>{
    const shade=c.createLinearGradient(0,0,w,0)
    for(const [x,a] of [[0,0],[.15,.29],[.3,.77],[.7,.77],[.85,.29],[1,0]])
      shade.addColorStop(x,'rgba(0,0,0,'+a+')')
    c.fillStyle=shade;c.fillRect(0,0,w,h)
    c.globalCompositeOperation='destination-in'
    const end=c.createLinearGradient(0,0,0,h)
    for(const [x,a] of [[0,0],[.074,1],[.926,1],[1,0]])
      end.addColorStop(x,'rgba(0,0,0,'+a+')')
    c.fillStyle=end;c.fillRect(0,0,w,h)
  },false)
}

function doorLeaves(){
  const b=new Batch(),leaves=[]
  for(const side of [-1,1]){
    const x=side*1.573
    for(const z of exits)for(const opening of [-1,1]){
      const first=b.pos.length/3
      const centre=z+.335*opening
      b.box(red,x,2.285,centre,.058,2.109,.659)
      b.box(seal,x+side*.036,2.543,centre,.023,1.025,.501)
      b.box(0x42515a,x+side*.049,2.543,centre,.012,.913,.412)
      b.box(0x903735,x+side*.033,1.593,centre,.008,.438,.449)
      b.box(silver,x+side*.039,1.841,centre,.016,.026,.354)
      b.box(seal,x+side*.022,2.25,z+.012*opening,.029,2.140,.039)
      leaves.push({first,last:b.pos.length/3,side,opening})
    }
  }
  return {geometry:b.geometry(),base:b.pos,leaves}
}

// A low-cost side profile keeps the bogies, two-tone paint and each
// window visible from the overpass without an additional material pass.
function profile(){
  const b=new Batch()
  b.box(silver,0,2.468,.828,3.042,2.684,20.402)
  b.box(iron,0,3.938,.552,2.961,.37,20.766)
  b.box(iron,0,.798,.254,2.274,.772,20.935)
  b.box(seal,0,2.356,11.186,2.074,2.66,.379)
  b.box(red,0,1.529,-10.196,3.079,1.192,1.931)
  b.quad(red,[-1.535,2.054,-11.077],[1.535,2.054,-11.077],[1.486,3.942,-10.311],[-1.486,3.942,-10.311])
  b.box(red,0,3.822,-9.957,2.905,.379,.899)
  for(const s of [-1,1]){
    const x=s*1.543
    b.quad(red,[x,2.076,-11.096],[x,2.076,-9.308],[x,3.968,-9.308],[x,3.968,-10.319])
    b.box(red,s*1.531,3.71,.827,.039,.159,20.442)
    b.box(red,s*1.531,1.741,.827,.039,.198,20.442)
    b.box(iron,s*1.531,1.317,.827,.039,.321,20.442)
    for(const z of exits)b.box(red,x,2.273,z,.076,2.103,1.42)
    for(const z of [-7.43,7.43])b.box(seal,s*1.024,.57,z,.342,.98,3.451)
    b.box(seal,s*.933,1.705,-11.148,.774,.318,.08)
  }
  glazing(b)
  return b.geometry()
}

function cabLights(front){
  const b=new Batch()
  const disk=(x,y,z,r,c)=>{
    const point=i=>[x+r*Math.cos(i*Math.PI/6),y+r*Math.sin(i*Math.PI/6),z]
    for(let i=0;i<12;i+=2)b.quad(c,point(i),point(i+1),point(i+2),[x,y,z])
  }
  disk(0,3.679,-10.562,.112,front?0xffebae:0x5b5753)
  for(const s of [-1,1]){
    disk(.801*s,1.686,-11.223,.092,front?0xffefc6:0x62676b)
    disk(1.079*s,1.686,-11.223,.09,front?0x85352e:0xf33322)
  }
  return b.geometry()
}

function signs(){
  if(typeof document==='undefined')return null
  return canvasTexture(512,384,(c,w,h)=>{
    c.fillStyle='#111813';c.fillRect(0,0,w,h)
    c.fillStyle='#ffae40'
    c.textAlign='center'
    c.font='700 54px "Arial",sans-serif'
    c.fillText('ЙОШКАР-ОЛА',256,52,488)
    c.fillText('ПЕРВЫЙ ПУТЬ',256,116,488)
    c.fillStyle='#e2e6df'
    c.font='700 61px Arial,sans-serif'
    c.fillText('МЭ2-012',256,182,460)
    c.fillStyle='#1c272f';c.fillRect(0,192,w,64)
    c.fillStyle='#e7e5df'
    c.font='700 37px Arial,sans-serif';c.fillText('ПРИГОРОДНЫЙ',256,239,445)
    c.fillStyle='#ffae40'
    c.font='700 57px Arial,sans-serif'
    c.fillText('ЛЕСНАЯ',256,307,488)
    c.fillText('92 КМ',256,371,488)
    c.fillStyle='rgba(0,0,0,.22)'
    for(let y=2;y<128;y+=4)c.fillRect(0,y,w,1)
  },false)
}
function board(direction){
  const b=new Batch()
  const pane=(n,points)=>{
    const y=(5-n)/6
    b.quad(0xffffff,...points,[0,y,1,y,1,y+1/6,0,y+1/6])
  }
  pane(2,[[.419,1.316,-11.253],[-.419,1.316,-11.253],[-.419,1.464,-11.253],[.419,1.464,-11.253]])
  for(const s of [-1,1]){
    const at=(z,y)=>[s*1.577,y,z]
    const rect=(z,y,w,h)=>[at(z+s*w,y-h),at(z-s*w,y-h),at(z-s*w,y+h),at(z+s*w,y+h)]
    pane(direction,rect(-5.472,2.56,.702,.127))
    pane(3,rect(6.132,1.622,.771,.113))
    pane(2,rect(-8.537,1.622,.409,.081))
  }
  return b.geometry()
}

function rollingStock(){
  const opaque=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.38,metalness:.27})
  const interior=compartments()
  const windows=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:.125,metalness:.245,map:interior,emissiveMap:interior})
  const beam=new T.MeshBasicMaterial({map:beamTexture(),transparent:true,side:T.DoubleSide,
    vertexColors:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})
  const shadow=new T.MeshBasicMaterial({map:contact(),transparent:true,opacity:.76,depthWrite:false})
  const lcd=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map:signs(),toneMapped:false})
  const light=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false})
  const glassBatch=new Batch()
  glazing(glassBatch,true)
  const range=band(386,455)
  for(const m of [opaque,windows,lcd,light])fadeMaterial(m,range)
  const geometries={
    body:railMesh(),middle:profile(),glass:glassBatch.geometry(),front:cabLights(true),back:cabLights(false),
    beam:cabBeam(),inbound:board(0),outbound:board(1),west:board(4),east:board(5),
    shadow:new T.PlaneGeometry(3.92,23.5).rotateX(-Math.PI/2),
  }
  return {geometries,opaque,windows,lcd,light,shadow,beam,range}
}

function coachModel(data){
  const g=data.geometries,root=new T.Group()
  const body=new T.Mesh(g.body,data.opaque),middle=new T.Mesh(g.middle,data.opaque)
  const windows=new T.Mesh(g.glass,data.windows)
  const beam=new T.Mesh(g.beam,data.beam)
  const shade=new T.Mesh(g.shadow,data.shadow)
  shade.position.y=.056
  const doors=doorLeaves()
  const leaves=new T.Mesh(doors.geometry,data.opaque)
  const lights=new T.Mesh(g.front,data.light)
  const board=new T.Mesh(g.inbound,data.lcd)
  body.castShadow=body.receiveShadow=leaves.castShadow=true
  middle.receiveShadow=true
  root.add(body,middle,lights)
  body.add(leaves,windows,board,shade,beam)
  return {root,body,middle,doors,lights,board,beam,windows}
}

function slide(data,side,motion){
  if(data.progress===motion&&data.side===side)return
  data.progress=motion
  data.side=side
  const p=data.geometry.attributes.position
  for(const leaf of data.leaves){
    const t=leaf.side===side?motion:0
    for(let i=leaf.first;i<leaf.last;i++){
      p.setX(i,data.base[i*3]+leaf.side*Math.min(.086,t*.49))
      p.setZ(i,data.base[i*3+2]+leaf.opening*t*.641)
    }
  }
  p.needsUpdate=true
}

export class Trains {
  constructor(scene){
    this.scene=scene
    this.models=[]
    this.data=null
  }
  update(life,time,night=0,cast,game,dt=1/30){
    let used=0
    const player=life.player
    if(player)for(const train of life.trains||[]){
      if(distance2(player,train)>490**2)continue
      const data=this.data??=rollingStock()
      const g=data.geometries
      data.windows.emissive.setRGB(.044+.89*night,.029+.672*night,.017+.398*night)
      data.beam.opacity=.14+.69*night
      data.range.value.set(life.quality===0?285:386,life.quality===0?353:455)
      for(const car of train.coaches){
        let actor=this.models[used++]
        if(!actor){
          actor=coachModel(data)
          this.scene.add(actor.root)
          this.models.push(actor)
        }
        const {root,body,middle,lights,doors,board}=actor
        root.visible=true
        root.position.set(car.x,car.ground||0,car.z)
        root.rotation.set(car.pitch||0,-car.yaw,0,'YXZ')
        const reach=[73,108,151][life.quality]||108
        body.visible=distance2(player,car)<(reach+(body.visible?7:0))**2
        middle.visible=!body.visible
        actor.beam.visible=car.front
        lights.geometry=car.front?g.front:g.back
        board.visible=!(game?.inCabin&&player.rail?.coach===car)
        const positive=train.station?.index===0||train.dir===1&&train.station?.index!==train.route.stations.length-1
        board.geometry=train.route.through?(positive?g.west:g.east):train.dir===1?g.inbound:g.outbound
        if(body.visible)slide(doors,car.doorSide,car.doors)
        const close=body.visible&&distance2(player,car)<((life.quality?54:39)+(actor.saloon?.room.visible?6:0))**2
        actor.windows.visible=!close
        if(close){
          const kit=this.kit??=saloonKit(railMesh,glazing)
          const state=actor.saloon??=makeSaloon(kit,body)
          saloon(state,car,train,night,cast,game,time,dt)
        }else if(actor.saloon?.room.visible)stowSaloon(actor.saloon)
      }
    }
    for(let i=used;i<this.models.length;i++){
      const actor=this.models[i]
      if(actor.root.visible)stowSaloon(actor.saloon)
      actor.root.visible=false
    }
  }
  dispose(){
    for(const actor of this.models){
      actor.root.removeFromParent()
      actor.doors.geometry.dispose()
      stowSaloon(actor.saloon,true)
    }
    this.models.length=0
    this.kit?.dispose()
    this.kit=null
    if(this.data){
      const {geometries,lcd,opaque,windows,light,shadow,beam}=this.data
      for(const g of Object.values(geometries))g.dispose()
      for(const m of [lcd,opaque,windows,light,shadow,beam]){
        m.map?.dispose()
        m.dispose()
      }
      this.data=null
    }
  }
}
