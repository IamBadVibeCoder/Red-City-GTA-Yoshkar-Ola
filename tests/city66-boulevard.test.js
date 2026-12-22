import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist,contains} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {closedAt} from '../src/geo/opening-hours.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {Fixtures} from '../src/destruction.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),[smena,sangrita,stoika]=w.sites.bar66.doors

test('Чавайна, 33 и 36. Поиск ведёт к двери каждого бара, в том числе по вариантам без знаков препинания',()=>{
  const listing=directory(w)
  for(const [d,terms] of [[smena,['Смена','бар Смена']],[sangrita,['Сангрита','Sangrita']],[stoika,['На, стой-ка!','настойка','на стой ка']]]){
    assert.equal(d.tenants[0].type,'bar')
    assert.ok(contains(d.tenants[0].x,d.tenants[0].z,d.b))
    for(const text of terms){
      const first=search(listing,text,smena)[0]
      assert.equal(first?.door?.id,d.id,text)
    }
  }
  assert.equal(search(listing,'Бульдог',stoika)[0].door.id,481)
  assert.ok(dist(stoika,w.doors[481])>35)
  assert.ok(Math.abs(dist(smena,sangrita)-12.084)<.001)
  assert.ok(smena.nz>.92&&sangrita.nz>.92&&stoika.nz<-.92)
  assert.equal(stoika.id,9336)
})

test('Уличные столы, стены веранды и скамья оставляют подход и выход по тротуару',()=>{
  const f=new Fixtures(w)
  for(const d of [smena,sangrita,stoika]){
    assert.ok(approachPath(w,d)?.road,d.id)
    f.refresh(d)
    for(let i=0;i<27;i++)for(const u of [-.35,0,.35]){
      const v=.65+.11*i,x=d.x+d.nx*v+d.nz*u,z=d.z+d.nz*v-d.nx*u
      assert.ok(!w.blocked(x,z,.38,w.floor(x,z)),[d.id,u,v])
      assert.ok(!f.at(x,z,.38),[d.id,u,v])
    }
  }
  assert.equal(stoika.stairs.count,2)
  const front=edge(stoika.b.p,9),arcade=edge(smena.b.p,11)
  for(const [side,u,v] of [[front,27.47,0],[front,21.13,1.15],[arcade,49.94,.691]]){
    const p=side.point(u,v)
    assert.ok(w.blocked(p.x,p.z,.33))
  }
  for(const [side,l,r,v] of [[front,18.19,29.272,3.073],[arcade,40.595,56.32,1.774]]){
    f.refresh(side.point(l,v))
    for(let u=l;u<r;u+=.137){
      const p=side.point(u,v)
      assert.ok(!w.blocked(p.x,p.z,.372)&&!f.at(p.x,p.z,.372),[u,v])
    }
  }
})

test('У трёх баров разные часы работы, включая продолжение пятничной смены за полночь',()=>{
  const open=(d,day,h,m=0)=>!closedAt({day,minutes:60*h+m},d,d.tenants[0])
  assert.ok(!open(smena,0,15,59)&&open(smena,0,16)&&open(smena,1,4,59)&&!open(smena,1,5))
  assert.ok(open(sangrita,1,1,59)&&!open(sangrita,1,2)&&!open(sangrita,3,11,59)&&open(sangrita,3,12))
  assert.ok(open(stoika,1,2,59)&&!open(stoika,1,3)&&!open(stoika,4,1)&&open(stoika,4,11))
})

test('Бульвар. На ближнем фасаде по одной вывеске, на обоих расстояниях геометрия без разрывов координат',()=>{
  for(const detail of [false,true])for(const b of [smena.b,stoika.b]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    const batches=[...g.batches.values()]
    assert.ok(batches.some(q=>q.pos.length>180))
    for(const q of batches)for(const v of [q.pos,q.rgb,q.tex])assert.ok(v.every(Number.isFinite))
    if(detail){
      const words=g.signs.map(v=>v[0].toLowerCase().replace(/\s/g,''))
      for(const key of b===smena.b?['смена','сангрита']:['на,стой-ка!','паббульдог'])
        assert.equal(words.filter(v=>v===key).length,1,key)
      assert.ok(!words.includes('тортуга'))
    }
  }
})
