import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {approachPath,clearPath} from '../src/geo/walk.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {makeRoom} from '../src/indoors/index.js'
import {District,building} from '../src/render/buildings.js'
import {campusClock} from '../src/render/academy.js'
import {campusAt,campusRails,rail} from '../src/geo/east-rim.js'
import {shoreExit} from '../src/swimming.js'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data),entries=directory(w)

test('Academic buildings, offices and shops have unique occupants, visitor entrances and route targets',()=>{
  const keys=[7530,7531,7532,7533,7530,7534,7535]
  const added=[...w.academy,...w.decor]
  assert.equal(added.length,keys.length)
  for(const [j,t] of added.entries()){
    const d=w.doors[keys[j]]
    assert.ok(contains(t.x,t.z,d.b)&&d.tenants.includes(t))
    assert.ok(w.near(d.x,d.z,.2,'doors').includes(d))
    const entry=search(entries,t.name,d).find(a=>a.door===d)
    assert.ok(entry,t.name)
    const p=targetFor(w,entry,d)
    assert.ok(dist(d,p)<2.79&&!w.blocked(p.x,p.z,.47))
    const room=makeRoom(d,t)
    if(t.type==='university')assert.equal(room.shop.category,'education')
    assert.ok(!room.blocked(room.start.x,room.start.z,.36))
    room.dispose()
  }
  assert.equal(w.doors[7534].tenants[0].level,2)
  assert.equal(w.doors[7530].b.addr,'улица Эшкинина, 8А')
  assert.equal(w.doors[7531].b.addr,'улица Эшкинина, 8Б')
})
test('Covered paths by the MFC retain the OSM centre, with matching curved headroom above',()=>{
  const b=w.buildings[13204]
  for(const [index,s] of b.spans.entries()){
    const {r,sill,depth,frame}=s.gateway
    const path=w.segments[index?49951:71131]
    for(let i=0;i<=20;i++){
      const x=path.a.x+(path.b.x-path.a.x)*i/20,z=path.a.z+(path.b.z-path.a.z)*i/20
      assert.ok(!w.blocked(x,z,.81))
    }
    for(const k of [-.79,0,.79]){
      const u=r*k,peak=sill+Math.sqrt(r*r-u*u)
      for(let i=.728;i<depth-.61;i+=1.38){
        const p=frame.at(u,-i)
        assert.ok(!w.blocked(p.x,p.z,.342))
        assert.ok(!w.solid(p.x,2.14,p.z))
        assert.ok(w.solid(p.x,peak+.116,p.z))
        assert.ok(Math.abs(w.clearance(p.x,p.z,0)-peak)<.001)
      }
    }
  }
})
test('MFC and school stairs prevent cars but allow uninterrupted approaches on foot',()=>{
  for(const id of [1561,1848,7530,7533]){
    const d=w.doors[id],s=d.stairs,{path}=approachPath(w,d)
    assert.ok(path.every((q,i)=>!i||clearPath(w,path[i-1],q,.369)))
    for(let j=.84;j<s.depth+.3;j+=.136){
      const p=s.at(0,j),h=w.floor(p.x,p.z)
      assert.ok(!w.blocked(p.x,p.z,.55,h))
      assert.ok(!w.solid(p.x,1.416+h,p.z))
      if(j<1.755){
        assert.equal(h,s.height)
        assert.ok(w.blocked(p.x,p.z,.61,h,true))
      }
    }
  }
})
test('The campus bank and its return routes remain safe near the corner',()=>{
  for(const [a,b] of campusRails)for(let u=a+.242;u<b;u+=.698){
    const p=campusAt(u,rail),q=campusAt(u,rail+2.01)
    assert.ok(w.blocked(p.x,p.z,.31))
    assert.ok(!w.blocked(q.x,q.z,.39))
  }
  for(const d of [-1.4,-5.7,-13.7,-26.4])for(let u=.482;u<174;u+=2.21){
    const p=campusAt(u,d)
    if(!w.wet(p.x,p.z,.12))continue
    assert.ok(shoreExit(w,{...p,swimming:true,ground:-4.1}))
  }
})
test('Glass atrium clock is fixed to the entrance and ten civic volumes have finite bounded geometry',()=>{
  const [v,u,h,d,r]=campusClock(null,w,null,faces=>faces[0])
  const p=v.point(u,h,d)
  assert.ok(Math.abs(dist(w.doors[7530],{x:p[0],z:p[2]})-d)<.002&&h>17&&r>1)
  const rows=w.buildings.filter(b=>b.academy||b.id===20392)
  assert.equal(rows.length,10)
  for(const detail of [false,true]){
    let total=0
    for(const b of rows){
      const g=new District(w)
      building(g,b,detail)
      assert.ok(g.signs.every(([t,...pos])=>typeof t==='string'&&t.trim()&&pos.slice(0,7).every(Number.isFinite)))
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite)&&batch.tex.every(Number.isFinite))
        total+=batch.idx.length/3
      }
    }
    assert.ok(total>0&&total<(detail?53100:17900))
  }
})
