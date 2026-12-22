import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {berth,outings,nearby,filters} from '../src/geo/outings.js'
import {stage,stageLocal} from '../src/geo/landing-stage.js'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
const entries=directory(world)
function make(driving=false){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:{driving}})
  return g
}
test('У досуга проверены имена, типы и входы, у категорий ближайшие места, у проката работает поиск',()=>{
  const g=make()
  const rows=nearby(world,entries,0,g.player)
  const expected=[
    ['Прокат катамаранов','pier','pedal'],['Колесо обозрения','wheel','wheel'],
    ['Смотровые в «Башне»','gallery',1907],['Спектакль «По счётчику»','theatre',479],
    ['Кинотеатр «Кинокомпас»','cinema',2166],['Кинотеатр «Октябрь»','cinema',64],
    ['Республиканский театр кукол','theatre',2100],['Театр драмы им. М. Шкетана','theatre',3],
    ['Музей истории и археологии','museum',1558],['Музей сыра','museum',1844],
    ['Седьмое небо','events_venue',7536],['Национальный музей им. Т. Е. Евсеева','museum',445],
    ['Историко-художественный музей в Медведеве','museum',1478],
    ['Катя у мольберта','station',196],['Палыч с термосом','bus_station',2054],
    ['Выставка «Два вокзала»','bus_station',306],
    ['Боулинг в «Мюллер Холл»','bar',2027],['Танцы «На Луне»','bar',1839],['Танцпол Stone club','nightclub',0],
    ['Квест «Дом с тремя голосами»','escape_game',2286],['Турник в Семёновке','workout','workout'],
    ['Пляж на Кокшаге','beach',null]
  ]
  assert.equal(new Set(rows.map(r=>r.label)).size,rows.length)
  for(const [label,type,action] of expected){
    const row=rows.find(t=>t.label===label)
    assert.equal(row?.type,type,label)
    if(typeof action==='number')assert.equal(row.door.id,action)
    const at=targetFor(world,row,g.player)
    assert.ok(g.travel(at))
    assert.ok(!world.wet(g.player.x,g.player.z))
    g.step(1/30,{})
    const t=g.interaction
    if(row.type==='beach'){
      for(let n=0;n<145;n++)g.step(1/30,{forward:1,sprint:true})
      assert.ok(g.player.swimming)
    }else assert.equal(t?.[1]==='door'?t[2].id:t?.[1],action,label)
  }
  for(const q of ['семь буев','катамаран','понтон Патриаршая']){
    const rows=search(entries,q,g.player)
    assert.ok(rows.some(t=>t.type==='pier'),q)
  }
  for(let i=1;i<filters.length;i++){
    const list=nearby(world,entries,i,berth)
    assert.ok(list.length)
    for(let n=1;n<list.length;n++)assert.ok(dist(berth,list[n-1].point)<=dist(berth,list[n].point))
  }
})
test('Маршрут к понтону спускается по правому трапу в обоих направлениях',()=>{
  for(const inbound of [false,true]){
    const p={x:-58,z:-209}
    const path=inbound?world.path(p,berth):world.path(berth,p).reverse()
    const pts=path.slice(-4)
    for(const a of pts.slice(0,3))assert.ok(Math.abs(stageLocal(a.x,a.z).u-stage.spans[1])<.001)
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i]
      for(let j=0;j<=90;j++){
        const x=a.x+(b.x-a.x)*j/90,z=a.z+(b.z-a.z)*j/90
        const y=world.floor(x,z,0)
        assert.ok(!world.blocked(x,z,.325,y))
        assert.ok(!world.wet(x,z))
      }
    }
  }
})
test('Прибытие пешком ко входу со ступенями всегда ведёт на саму площадку',()=>{
  const g=make()
  const steps=world.doors.filter(d=>d.stairs)
  assert.ok(steps.length>=22)
  for(const d of steps){
    const row={point:d,door:d,label:d.label}
    g.travel(targetFor(world,row,g.player))
    g.step(1/30,{})
    assert.ok(Math.abs(g.player.ground-d.stairs.height)<.02,'Высота у '+d.id)
    assert.equal(g.interaction?.[2]?.id,d.id)
  }
})
test('Быстрый переезд на машине оставляет пешую цель, транспорт стоит на дороге',()=>{
  const g=make(true)
  for(const row of outings(world)){
    const target=targetFor(world,row,g.player)
    assert.ok(g.travel(target))
    assert.ok(g.player.car&&!world.wet(g.player.x,g.player.z))
    assert.equal(dist(g.player,g.player.car),0)
    if(dist(g.player,target)>7)assert.ok(g.pin&&dist(g.pin,target)<.001)
  }
})
