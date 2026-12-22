import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {Vector3} from 'three'
import {Cast} from '../src/render/people.js'
import {placeSeated} from '../src/render/seated.js'
import {busLayout,busPeople} from '../src/vehicles/bus-people.js'
import {makeCar,disposeCar} from '../src/vehicles/index.js'

const raw=readFileSync(new URL('../public/actors-v6.json',import.meta.url))
const library=JSON.parse(raw)
const cast=new Cast(library)
const origin={x:0,z:0,yaw:0,speed:0,hp:100}
const position=(bone,x=0,y=0,z=0)=>bone.localToWorld(new Vector3(x,y,z))

test('The packed cast uses lossless index differences and valid absolute restarts',t=>{
  for(const piece of library.parts){
    const count=Buffer.from(piece.v,'base64').length/12
    const f=Buffer.from(piece.f,'base64')
    let value=0,n=0
    for(let i=0;i<f.length;){
      const code=f[i++]
      if(code===255){value=f.readUInt16LE(i);i+=2}
      else value+=code-127
      assert.ok(value>=0&&value<count)
      n++
    }
    assert.equal(piece.n,n)
    assert.equal(n%3,0)
  }
  const bytes=gzipSync(raw,{level:9}).length
  assert.ok(raw.byteLength<6400000&&bytes<1900000)
  t.diagnostic('Несжатый JSON '+raw.byteLength+' Б, gzip '+bytes+' Б')
})

test('Six new faces, eight older riders and both autumn uniforms keep one skinned draw per person',t=>{
  const silhouettes=new Set(),riders=new Set(),uniforms=new Set()
  const high=[0,0,0]
  for(const i of [24,25,26,27,28,29,30,31,6,7,14,15,22,23]){
    const pilot=i<24
    const n={...origin,seated:.47,seatLOD:0,variant:i,motorist:pilot,transportDriver:pilot}
    const group=cast.create(n),data=group.userData,skel=data.rig.skeleton
    data.seed=.617
    silhouettes.add(data.skin)
    assert.equal(['pilotF','editor','knitter'].includes(data.skin),i%2===1)
    if(pilot)assert.equal(data.skin,i%2?'pilotF':'pilot')
    else assert.equal(data.skin,['commuter','editor','retired','knitter'][(i>=28?2:0)+i%2])
    for(const level of [0,1,2,1,0]){
      n.seatLOD=level
      cast.pose(group,n,1.12,.016)
      group.updateMatrixWorld(true)
      assert.equal(data.lod,level)
      assert.equal(skel,data.rig.skeleton)
      assert.equal(data.grip,pilot?'wheel':false)
      assert.equal(group.children.filter(obj=>obj.isMesh).length,1)
      const g=data.rig.geometry
      if(level===0)(pilot?uniforms:riders).add(g)
      const count=g.index.count/3
      high[level]=Math.max(high[level],count)
      assert.ok(count<[36000,3600,1500][level])
      assert.ok(g.attributes.color.array.every(Number.isFinite))
      const face=position(data.bones.gazeL)
      assert.ok(face.y>1.16&&face.y<1.43)
      for(const b of skel.bones)assert.ok(b.matrixWorld.elements.every(Number.isFinite))
    }
    cast.dispose(group)
  }
  assert.equal(silhouettes.size,6)
  assert.equal(riders.size,8)
  assert.equal(uniforms.size,6)
  t.diagnostic('Максимум у нового экипажа по уровням детализации '+high.join(' / '))
})

function bus(key){
  return {...origin,variant:4,transit:true,bus:key!=='trolley',shortBus:key==='vector'||key==='vega',
    routeNumber:key==='trolley'?'М11':key==='vector'?'3-П':'24-П',riders:[]}
}

test('Both hands follow the rotating steering rim with limited wrist flexion',t=>{
  let gap=0,straight=0,turning=0
  for(const key of ['vector','vega','nefaz','trolley']){
    const layout=busLayout(bus(key))
    for(const variant of [6,7,14,15,22,23]){
      const n={...origin,seated:.47,seatLOD:1,variant,motorist:true,transportDriver:true}
      const actor=cast.create(n)
      const bones=actor.userData.bones
      for(const turn of [-.53,-.25,0,.25,.53]){
        const wheel=layout.wheel.slice()
        wheel[5]=turn
        const seat={...layout.pilot,wheel}
        const [x,y,z,r,tilt]=wheel
        for(const seed of [0,.9,2.1,3.8]){
          actor.userData.seed=seed
          cast.pose(actor,n,1.27,.016)
          placeSeated(actor,seat)
          actor.updateMatrixWorld(true)
          for(const sign of [-1,1]){
            const side=sign<0?'L':'R'
            const angle=turn+(sign>0?.286:Math.PI-.286)
            const rim=new Vector3(x+r*Math.cos(angle),y+r*Math.sin(angle)*Math.cos(tilt),z+r*Math.sin(angle)*Math.sin(tilt))
            const wrist=bones['hand'+side]
            const at=position(wrist)
            const palm=position(wrist,0,-.071,-.011)
            gap=Math.max(gap,palm.distanceTo(rim))
            const bend=at.clone().sub(position(bones['fore'+side])).angleTo(palm.sub(at))*180/Math.PI
            if(turn)turning=Math.max(turning,bend)
            else straight=Math.max(straight,bend)
          }
        }
      }
      cast.dispose(actor)
    }
  }
  assert.ok(gap<.012,'Расстояние от ладони до обода '+gap)
  assert.ok(straight<31&&turning<52,'Сгибание запястья '+straight+' / '+turning)
  t.diagnostic('Расстояние до обода '+(gap*1000).toFixed(2)+' мм, сгибание запястья в прямом положении до '+straight.toFixed(1)+'°, в повороте до '+turning.toFixed(1)+'°')
})

test('The player holds a vertical rail while older riders remain seated across every transit profile',t=>{
  let gap=0
  for(const key of ['vector','vega','nefaz','trolley']){
    const car=bus(key)
    car.riders=Array.from({length:8},(_,i)=>({variant:24+i,hp:100}))
    const g=makeCar(car)
    const player={...origin,role:'Даня',passenger:car,outfit:{coat:3}}
    for(const time of [0,.12,.54,1.06,2.84]){
      const state=busPeople(g,car,cast,time,.03,null,1,player)
      const a=state.crew.get(player).actor
      assert.equal(a.userData.grip,'rail')
      assert.equal(a.userData.skin,'hero')
      assert.equal(a.userData.coat,3)
      const palm=g.userData.vehicle.body.worldToLocal(position(a.userData.bones.handL,0,-.071,-.011))
      const rail=state.layout.hero.rail
      gap=Math.max(gap,Math.hypot(palm.x-rail.x,palm.z-rail.z))
      for(const n of car.riders){
        const {actor}=state.crew.get(n)
        assert.equal(actor.userData.variant,n.variant)
        assert.equal(actor.userData.seated,true)
      }
    }
    disposeCar(g)
  }
  assert.ok(gap<.03,'Отклонение ладони от поручня '+gap)
  t.diagnostic('Расстояние ладони до оси поручня '+(gap*1000).toFixed(2)+' мм')
})
