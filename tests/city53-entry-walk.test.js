import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {w} from '../tools/city41/access-core.mjs'
import {surveyWalks} from '../tools/city53/entry-index.mjs'
import index from '../src/geo/entry-index53.json' with {type:'json'}
import {entryWalk,nearbyWalks,overWalk} from '../src/render/entry-walk45.js'
import {pavedApproach} from '../src/geo/entry-walk53.js'
import {approachPath} from '../src/geo/walk.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {BootTrails} from '../src/render/boot-trails.js'

test('Пешеходное покрытие совпадает с полосами, отрисованными на каждом жилом и торговом входе',()=>{
  let checked=0,drawn=0
  const ends=new Set(),points=[]
  const actual=surveyWalks(w,(d,source)=>{
    const g={world:w,use:()=>({strip(_c,x,z,X,Z,width,_y,_uv,overlap){
      const L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
      const tag=d.id+' '+d.b.id
      for(const u of [-overlap+.002,L*.5,L+overlap-.002]){
        const v=width*.5-.006
        for(const offset of [-v,v]){
          const p=x+a*u-b*offset,q=z+b*u+a*offset
          if(!pavedApproach(w,p,q))assert.fail(tag+' '+p+' '+q)
          checked++
        }
      }
      points.push([(x+X)*.5,(z+Z)*.5])
      ends.add(d.id)
      drawn++
    }})}
    entryWalk(g,source,d.b,source!==d)
  })
  assert.deepEqual(actual,index,'node tools/city53/entry-index.mjs --write')
  console.log({doors:ends.size,drawn,checked})
  assert.ok(ends.size>=8500&&drawn>13000&&checked>78000)
  for(const [x,z] of points.reverse())assert.ok(pavedApproach(w,x,z))
})

test('Ураева, 3. Слышны шаги по плитке и мокрые следы обрываются на газоне у пункта выдачи',()=>{
  const trail=new BootTrails(new Scene())
  const audio={settings:{audio:true},ctx:{state:'running',currentTime:3,
    createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),
    createGain:()=>({gain:{},connect(){}}),
    createBufferSource:()=>({playbackRate:{},connect(){},start(){}})}}
  const p={speed:1.93,yaw:.25}
  const game={world:w,player:p,weather:{wet:1},t:.4,sound:audio}
  for(let id=2108;id<=2113;id++){
    const d=w.doors[id],[a,b]=approachPath(w,d).path
    const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5
    assert.equal(shoeSurface(game,p,x,z),'stone',d.tenants[0].name)
    if(id!==2112)continue
    const rows=nearbyWalks(w,x,z,6)
    Object.assign(p,{x,z})
    trail.update(game)
    trail.contact(game,p,x,z,1,0,true)
    assert.equal(trail.count,1)
    assert.deepEqual([...audio.steps.keys()].map(k=>Math.floor(k/6)),[1,10])
    const L=Math.hypot(b.x-a.x,b.z-a.z)
    const X=x+(a.z-b.z)*1.1/L,Z=z+(b.x-a.x)*1.1/L
    assert.ok(overWalk(rows,X,Z)) // clipped grass extends past the paving
    assert.ok(!pavedApproach(w,X,Z))
    assert.equal(shoeSurface(game,p,X,Z),'grass')
    audio.ctx.currentTime+=.5
    game.t+=.5
    trail.contact(game,p,X,Z,-1,0,true)
    assert.ok([...audio.steps.keys()].some(k=>Math.floor(k/6)===5))
    assert.equal(trail.count,1)
  }
})

test('Дальние просёлочные подходы остаются немощёными, кэш разделён по мирам и тайлам',()=>{
  const d=w.doors[926],[a,b]=approachPath(w,d).path
  assert.ok(Math.hypot(b.x-a.x,b.z-a.z)>81)
  assert.ok(!pavedApproach(w,(a.x+b.x)*.5,(a.z+b.z)*.5))
  let calls=0
  const door={id:100000,b:{id:100000},x:-3,z:-1,measuredWalk:{path:[{x:2,z:-1}]}}
  const mock={layers:{doors:{}},near(){calls++;return [door]}}
  for(let j=0;j<20;j++)assert.ok(pavedApproach(mock,-1,-1))
  assert.equal(calls,1)
  assert.ok(pavedApproach(mock,2.238,-1))
  assert.ok(!pavedApproach(mock,2.24,-1))
  assert.ok(pavedApproach(mock,1,-1.9424))
  assert.ok(!pavedApproach(mock,1,-1.9426))
  assert.equal(calls,2)
  assert.ok(!pavedApproach({...mock,near:()=>[]},1,-1))
})
