import {test} from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { World,dist } from '../src/geo/index.js'
import { directory, search, targetFor } from '../src/geo/places.js'

const w = new World(JSON.parse(readFileSync(new URL('../public/data/world.json', import.meta.url))))
const rows = directory(w)
const player = {x:1064,z:-302}
const query = text => search(rows,text,player)[0]

test('Map search prefers settlements over bus stops and recognises address variants',()=>{
  assert.equal(query('Руэм').type,'village')
  assert.equal(query('Йошкар-Ола').type,'city')
  assert.equal(query('Семеновка').label,'Семёновка')
  assert.equal(query('Царьградский пр-т 35').type,'building')
  assert.equal(query('ул. Советская, д. 153').label,'Советская улица, 153')
  assert.equal(query('Театр кукол').type,'theatre')
  assert.equal(query('Мир свадьбы').label,'Мир свадьбы')
})

test('Map routes lead to entrances, not to the centre of a building',()=>{
  const selected=targetFor(w,query('Республиканский театр кукол'),player)
  assert.ok(dist(selected,{x:1123,z:-302})<2)
  assert.equal(w.blocked(selected.x,selected.z,.55),false)
  const route=w.path(player,selected)
  assert.equal(route.length,2)
  const kiosk=targetFor(w,query('Пачемыш Оса'),player)
  assert.ok(w.path(player,kiosk).length>0)
})

test('GPS walks around the block when the nearest driveway is behind a wall',()=>{
  const origin={x:-1071,z:-751}
  const target={x:-3109,z:3}
  const route=w.path(origin,target)
  assert.ok(route.length>2)
  for(let i=1;i<route.length;i++) {
    const a=route[i-1], b=route[i]
    const n=Math.ceil(dist(a,b))
    for(let j=0;j<=n;j++)
      assert.equal(w.blocked(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n,.32),false)
  }
  const p={...origin}
  w.path(p,target)
  p.x+=23
  assert.deepEqual(w.path(origin,target)[0],origin)
})

test('Девять точек сети в границах города даже у Медведева, Шоядура и Знаменского',()=>{
  const results=search(rows,'Пивпункт',player).filter(q=>q.key==='пивпункт')
  assert.equal(results.length,9)
  assert.equal(new Set(results.map(q=>q.detail)).size,9)
  assert.ok(results.some(q=>q.detail==='улица Карла Либкнехта, 63Б'))
  for(const {point,where} of results){
    assert.equal(where,'Йошкар-Ола')
    assert.equal(w.location(point.x,point.z).city,where)
  }
  for(const name of ['Семёновка','Медведево','Руэм','Знаменский','Шоядур','Краснооктябрьский']){
    const p=w.places.find(p=>p.name===name)
    assert.equal(w.location(p.x,p.z).city,name)
  }
})
