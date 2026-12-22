import test from 'node:test'
import assert from 'node:assert/strict'
import {along,World} from '../src/geo/index.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {stageAt} from '../src/geo/landing-stage.js'
import {coffeeSteps,ladder} from '../src/geo/coffee-pier.js'
import {tower,towerAt} from '../src/geo/beach.js'
import {overpasses} from '../src/geo/rail-heights.js'
import {trackPose} from '../src/geo/training.js'
import {plan} from '../src/indoors/plan.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const game={world}
const at=({x,z},previous=0)=>shoeSurface(game,{ground:world.floor(x,z,previous)},x,z)

test('Ленинский проспект · асфальт, тротуар и газон остаются разными при близкой пешеходной линии',()=>{
  const avenue=world.segments[6528],half=avenue.r.width*.5
  assert.equal(avenue.r.name,'Ленинский проспект')
  const point=offset=>along(avenue,avenue.len*.5,half+offset)
  const p=point(-.1)
  assert.equal(world.nearest(p.x,p.z,10,()=>true).s.r.type,'footway')
  assert.equal(at(p),'tar')
  assert.equal(at(point(.7)),'stone')
  assert.equal(at(point(2)),'grass')
  assert.equal(at(trackPose(91,37)),'tar')
})

test('Открытая местность · грунт, щебень, пляжи, мощение, стоянка и газон',()=>{
  for(const [x,z,material] of [
    [449.4,171.1,'earth'],[-1089.55,441.15,'grit'], // улица Лобачевского
    [615.45,889.65,'sand'],[1126.7,1623.15,'sand'], // Центральный и Южный пляжи
    [-195.15,266.1,'tile'],[1126.8,-310.2,'tile'], // Оболенского-Ноготкова и Патриаршая
    [1213,-14.5,'stone'],[830.2,41.1,'stone'], // Брюгге и основание фонтана
    [-95.55,71.55,'tar'],[-12.15,-244.1,'grass'],
  ])assert.equal(at({x,z}),material,x+','+z)
})

test('Газон на территории завода и проезд у магазина сохраняют фактическое покрытие',()=>{
  assert.equal(at({x:-593.95,z:2628.3}),'grass')
  assert.equal(at({x:-8096.8,z:358.15}),'tar') // улица Победы, Руэм
  assert.equal(at(world.doors[670].fuelPump),'tar')
})

test('Все восемь мостов через Кокшагу · различаются ходовые части и тротуары',()=>{
  for(const b of world.sites.riverBridges){
    assert.equal(at(b.at(b.length*.5)),b.walk&&b.id!==4557?'stone':'tar',b.name)
    if(b.outer)for(const edge of [b.left+1,b.right-1])
      assert.equal(at(b.at(b.length*.5,edge)),'stone',b.name)
  }
  const park=world.sites.localSpans[138],pontoon=world.sites.localSpans[12085]
  assert.equal(at(park.at(park.length*.5)),'stone')
  assert.equal(at(pontoon.at(13)),'wood')
  assert.equal(at(pontoon.at(25)),'metal')
})

test('Одинаковые XZ · путепровод, переход и вышка не меняют звук под ними',()=>{
  const bridge=overpasses[0],p=bridge.at(0,bridge.offset(0))
  assert.equal(at(p,bridge.top),'tar')
  assert.equal(at(p),'grit')
  const station={x:-666.9,z:1348.5}
  assert.equal(at(station,7.28),'stone')
  assert.equal(at(station),'grit')
  assert.equal(at(tower,tower.top),'metal')
  assert.equal(at(towerAt(.5),1),'metal')
  assert.equal(at(tower),'sand')
})

test('Лестница, дерево и металл причала не получают материал воды или площади',()=>{
  assert.equal(at(stageAt(0,9)),'stone')
  assert.equal(at(stageAt(0,0)),'wood')
  assert.equal(at(stageAt(0,-8)),'wood')
  const {landing,width,stairs}=coffeeSteps
  assert.equal(at(stairs.at(3,0)),'stone')
  assert.equal(at(landing.at(3,-1.7)),'wood')
  assert.equal(at(landing.at(ladder.u,-width-.5)),'metal')
})

test('Конкретный план заведения важнее категории, покрытие меняется у кровати',()=>{
  for(const [id,name,kind] of [
    [421,'Шерлок Холмс','carpet'],[1466,'Лента','tile'],[1723,'ReLab','tile'],
    [214,'Восток','wood'],[599,'Никитин','tile'],
  ]){
    const door=world.doors[id],tenant=door.tenants[0]
    assert.equal(tenant.name,name)
    assert.equal(shoeSurface({room:plan(door,tenant),tenant},{},0,0),kind,name)
  }
  const room={suite:{},width:5.2}
  assert.equal(shoeSurface({room},{},-.08,.27),'carpet')
  assert.equal(shoeSurface({room},{},1,.27),'wood')
  assert.equal(shoeSurface({room:{home:{}}},{},0,0),'wood')
  assert.equal(shoeSurface({room:{home:{levels:9}}},{},0,0),'tile')
})
