import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import {platforms} from '../src/geo/rail-map.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {nearby,filters} from '../src/geo/outings.js'
import {atPlatform,entryAt} from '../src/life/rail-platform.js'
import {restoreTrain} from '../src/life/trains.js'
import {nearest,linkAt,railPoint} from '../src/life/railway.js'
import {throughRoute} from '../src/life/railway-line.js'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data),entries=directory(w)

test('Обе платформы Йошкар-Олы и шесть других остановок доступны в категории, на карте и в поиске',()=>{
  const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:{}})
  const choice=filters.findIndex(r=>r[1]==='rail')
  const listing=nearby(w,entries,choice,g.player)
  assert.equal(listing.length,8)
  const ids=new Set(listing.map(r=>r.platform))
  assert.equal(ids.size,8)
  for(const query of ['поезд','электричка','перрон','железнодорожная платформа']){
    assert.deepEqual(new Set(search(entries,query,g.player).filter(v=>v.type==='platform').map(t=>t.platform)),ids,query)
  }
  assert.equal(search(entries,'вокзал Йошкар-Ола путь 2',g.player)[0].platform,325744374)
  for(const row of platforms(w)){
    const dest=targetFor(w,row,g.player)
    assert.equal(dest.platform,row.platform)
    assert.ok(g.travel(dest))
    g.step(1/30,{})
    const spot=atPlatform(g)
    assert.equal(spot?.station.id,row.platform,row.label)
    assert.ok(dist(g.player,row.point)<.1)
    assert.ok(!spot.edge)
    const {station:s,train:t}=spot
    assert.ok(restoreTrain(t,{at:s.at,stage:s.index,dir:1,speed:0,hold:21,pause:25,doors:1}))
    assert.equal(entryAt(g,false)?.station.id,s.id,row.label)
  }
})

test('Окно торможения и полная проверка пути совпадают у каждой кривой в обоих направлениях',()=>{
  const r=throughRoute(w)
  for(let at=r.east;at<r.west;at+=33.7){
    for(const dir of [1,-1]){
      const lo=linkAt(r,at+(dir>0?-30:-404)),hi=linkAt(r,at+(dir>0?404:30))
      for(const d of [23,73,136,278,327]){
        const sample=railPoint(r,at+d*dir)
        sample.x+=Math.cos(at)*4;sample.z+=Math.sin(at)*6
        const local={},full={}
        const a=nearest(r,sample,full),b=nearest(r,sample,local,lo,hi)
        assert.equal(a,b)
        assert.equal(local.side,full.side)
      }
    }
  }
})
