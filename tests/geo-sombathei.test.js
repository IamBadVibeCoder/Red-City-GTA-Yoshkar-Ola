import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,along,dist} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {District,building} from '../src/render/buildings.js'
import {silhouette} from '../src/render/visibility.js'
import {HorizonBatch} from '../src/render/horizon-roofs.js'
import {Run} from '../src/run.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Сомбатхей. Входы новых секций и магазин в пристрое доступны из города',()=>{
  const game=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  game.load(true)
  const d=w.doors[1819]
  assert.equal(d.b.addr,'Ленинский проспект, 16А')
  const shop=d.tenants.find(t=>t.name==='Шокта')
  assert.equal(shop.type,'dairy')
  const entries=w.doors.slice(7584,7604)
  assert.equal(entries.length,20)
  for(const door of [...entries,d]){
    const home=door!==d
    if(home){
      assert.ok(door.porch.estimated)
      assert.equal(door.theme,'residential')
      assert.equal(door.b.type,'apartments')
    }
    game.ui={directory(entry){assert.equal(entry,door);game.enter(entry,shop)}}
    const x=door.x+.96*door.nx,z=door.z+.96*door.nz
    assert.ok(!w.blocked(x,z,.49))
    game.life.reset()
    Object.assign(game.player,{x,z,car:null,speed:0,ground:w.floor(x,z)})
    game.fixtures.refresh(game.player)
    assert.equal(game.interaction?.[2]?.id,door.id)
    game.action()
    assert.equal(game.door?.id,door.id)
    if(home)assert.equal(game.room.home.level,1)
    else assert.equal(game.tenant,shop)
    game.leave()
    assert.ok(!game.room)
    assert.ok(dist(door,game.player)<4)
    assert.ok(!w.blocked(game.player.x,game.player.z,.33))
  }
})

test('Улица Кирова. В трёх арках свободны проход и обзор на высоте человека',()=>{
  for(const id of [51793,51796,76138]){
    const s=w.segments[id]
    assert.equal(s.r.type,'footway')
    const m=along(s,s.len/2)
    assert.equal(w.clearance(m.x,m.z,.2),3.8)
    assert.ok(w.solid(m.x,4.2,m.z))
    for(let d=0;d<s.len;d+=.13){
      const p=along(s,d)
      assert.ok(!w.blocked(p.x,p.z,.49),id+' / '+d)
      assert.ok(!w.solid(p.x,1.9,p.z),id+' / '+d)
    }
  }
})
test('Ленинский, 16. Колонны останавливают транспорт, на уровне двора открыты промежутки, наверху жилая часть',()=>{
  const b=w.buildings[6265]
  assert.equal(b.arcPiers.length,4)
  for(const p of b.arcPiers)assert.ok(w.blocked(p.x,p.z,.34,0,true))
  for(let i=14;i<19;i++){
    const e=edge(b.p,i),q=e.point(e.length/2,-3.18)
    assert.ok(!w.blocked(q.x,q.z,1.51,0,true))
    assert.ok(!w.solid(q.x,1.3,q.z))
    assert.ok(w.solid(q.x,5,q.z))
    assert.equal(w.clearance(q.x,q.z,.2),4.71)
  }
})
test('Коробка между домами на Кирова. Калитки и проходы совпадают с проёмами в ограждении',()=>{
  const pitch=w.sites.recreation.find(p=>p.area===1736)
  assert.equal(w.sites.rinkTrees.length,3)
  assert.equal(pitch.redBoards.length,14)
  assert.equal(pitch.walks.length,4)
  for(const {start:a,end:b} of pitch.redBoards)assert.ok(w.blocked((a.x+b.x)/2,(a.z+b.z)/2,.33))
  for(const {a,b} of pitch.walks){
    for(let i=0;i<=100;i++){
      const x=a.x+(b.x-a.x)*i*.01,z=a.z+(b.z-a.z)*i*.01
      assert.ok(!w.blocked(x,z,.48),x+' '+z)
    }
  }
})
test('Силуэты, подъезды, дворы и вывески 17 домов сохраняют конечные координаты и бюджеты геометрии',()=>{
  const blocks=w.buildings.filter(b=>b.sombathei)
  assert.equal(blocks.length,17)
  const count=[0,0,0]
  for(const b of blocks){
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,b,detail)
      for(const [,batch] of g.batches){
        assert.ok(batch.pos.every(Number.isFinite)&&batch.tex.every(Number.isFinite))
        count[+detail]+=batch.idx.length/3
      }
      for(const [name,x,y,z,nx,nz,W,H,bg] of g.signs){
        assert.ok(name?.trim()&&[x,y,z,nx,nz,W,H].every(Number.isFinite)&&W>0&&H>0&&bg)
      }
    }
    const distant=new HorizonBatch
    silhouette(distant,b)
    assert.ok(distant.pos.every(Number.isFinite)&&distant.tex.every(Number.isFinite))
    count[2]+=distant.idx.length/3
  }
  console.log({sombathei:count})
  assert.ok(count[2]>500&&count[2]<15000&&count[0]<65000&&count[1]<180000)
})
