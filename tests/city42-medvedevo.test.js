import test from 'node:test'
import assert from 'node:assert/strict'
import {w,open,stream,walkers,dist} from '../tools/city41/access-core.mjs'
import {directory,search} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'
import survey from '../src/geo/medvedevo42.json' with {type:'json'}

const local=w.doors.filter(d=>d.porch?.suburb==='medvedevo')
test('Кварталы Медведева · старые двери возвращают игрока к новому крыльцу с тем же ID',()=>{
  let next=survey.first,moved=0
  assert.equal(next,7895)
  assert.equal(local.length,113)
  const places=directory(w)
  for(const [id,address,levels,count,rows] of survey.profiles){
    const b=w.buildings[id]
    assert.equal(b.addr,address)
    if(id===13156){
      assert.equal(levels,5)
      assert.equal(b.levels,8)
      assert.deepEqual(b.volumes.map(v=>v.levels),[8,5])
    }else assert.equal(b.levels,levels)
    assert.equal(b.suburbHome,'medvedevo')
    assert.equal(b.porches.length,rows.length,address)
    for(const [i,[side,u,key]] of rows.entries()){
      const d=w.doors[key??next++]
      const label=address+' подъезд '+(i+1)
      assert.ok(d.b===b&&d.theme==='residential',label)
      assert.equal(d.porch.stairNo,i+1)
      assert.equal(d.porch.i,side)
      assert.equal(d.porch.u,u)
      assert.equal(w.steps(d.x,d.z).count,count)
      assert.equal(search(places,label,d)[0]?.door?.id,d.id,label)
      assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1)
      if(key===null)continue
      const old=d.previousPorch
      assert.ok(old,label)
      if(dist(d,old)<2)continue
      const interior={id:key,...old,type:'residential'}
      const now=updatedEntrance(w,{location:old,interior})
      assert.equal(now.interior.id,key)
      assert.ok(dist(now.interior,d)<.002&&!w.blocked(now.location.x,now.location.z,.47),label)
      moved++
    }
  }
  assert.equal(next,7945)
  assert.equal(moved,53)
  for(const [id,faces] of [[13260,[1,1,2,2,2,2,3,3]],[23167,[2,2,2,2]]]){
    const doors=local.filter(d=>d.b.id===id).sort((a,b)=>a.porch.stairNo-b.porch.stairNo)
    assert.deepEqual(doors.map(d=>d.porch.i),faces)
  }
  assert.equal(w.buildings[13260].surveyedPorches,6)
})

test('Все уточнённые пороги и подходы доступны, лестницы не пересекают проезды',async()=>{
  await walkers()
  for(const d of local){
    const label=d.b.addr+' · '+d.id
    stream(d)
    const s=w.steps(d.x,d.z)
    assert.ok(s&&s.porch===d.porch,label)
    for(const side of [-1,1]){
      const p=s.at(side*s.half,s.depth)
      const r=w.nearest(p.x,p.z,16,t=>t.r.drive&&!t.r.bridge)
      if(r)assert.ok(r.d>=r.s.r.width*.5+.35,label)
    }
    const route=approachPath(w,d)
    assert.ok(route?.road,label)
    let ground=w.floor(d.x,d.z)
    for(let i=1;i<route.path.length;i++){
      const a=route.path[i-1],b=route.path[i],n=Math.max(1,Math.ceil(dist(a,b)/.115))
      for(let j=0;j<=n;j++){
        const point={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
        stream(point)
        assert.ok(open(point,ground),label)
        ground=w.floor(point.x,point.z,ground)
      }
    }
  }
})

test('Дополнительные дворовые фасады Медведева · отрисовка всех видимых дверей и дальних планов',()=>{
  for(const [id,address] of survey.profiles){
    const b=w.buildings[id]
    assert.ok(styleFor(b).med,address)
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,b,detail)
      if(detail)assert.equal(g.signs.filter(a=>a[0].startsWith('ПОДЪЕЗД ')).length,b.porches.length,address)
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite)&&batch.rgb.every(Number.isFinite),address)
        assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length),address)
      }
    }
  }
})
