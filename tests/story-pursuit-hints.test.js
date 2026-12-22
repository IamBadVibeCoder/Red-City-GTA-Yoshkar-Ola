import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {escapeHint,shopHint} from '../src/story/pursuit-hints.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
test('При розыске надпись у реальной двери, цель и само действие совпадают',()=>{
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(text){this.message=text},
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(false,{story:{campaign:{version:2,id:'d03-g2',choices:{witness:0}}}})
  const {goal:q,player:p,life}=g
  g.ui={directory(d){g.enter(d,d.tenants.find(t=>t.name===q.venue))}}
  assert.equal(q.kind,'enter')
  life.people.length=life.cars.length=0
  Object.assign(p,{x:q.x,z:q.z,ground:world.floor(q.x,q.z,0)})
  assert.equal(g.interaction[1],'door')
  const original=g.interaction[0]
  for(const [pending,wanted,search,seen,prompt] of [
    [{stars:1},0,0,false,'Свидетели вызывают полицию'],
    [null,2,0,true,'Сначала скройтесь из виду'],
    [null,4,8,false,'Полиция перекрыла входы'],
  ]){
    Object.assign(life,{pending,wanted,search,seen})
    assert.equal(g.interaction[0],prompt)
    assert.equal(shopHint(g,7),prompt)
    assert.equal(shopHint(g,120),'')
    g.action()
    assert.equal(g.message,prompt)
    assert.equal(g.room,null)
  }
  life.wanted=2
  p.car=g.car
  assert.equal(shopHint(g,14),'Остановитесь и идите к двери')
  p.car=null
  assert.equal(g.interaction[0],original)
  assert.equal(shopHint(g,3),'')
  g.action()
  assert.ok(g.atMissionShop)
  g.room.dispose()
})

test('Уход от погони. Подсказка реагирует на зрительный контакт, поиск и риск ареста',()=>{
  const q={label:'Оторвитесь от патруля'},p={},life={canHide:()=>true}
  const g={life,player:p}
  assert.equal(escapeHint(g,q),q.label)
  life.seen=true
  assert.equal(escapeHint(g,q),'Скройтесь за углом')
  p.car={}
  assert.equal(escapeHint(g,q),'Сверните с прямой улицы')
  life.arrest=.3
  assert.equal(escapeHint(g,q),'Не стойте у патруля')
  life.seen=false;life.arrest=0;life.search=7
  assert.equal(escapeHint(g,q),'Не попадайтесь на глаза')
  p.car=null
  assert.equal(escapeHint(g,q),'Можно укрыться в здании')
  life.canHide=()=>false
  assert.equal(escapeHint(g,q),'Не попадайтесь на глаза')
})

test('У Чигашева подсказка о дворах относится только к подходу со стороны проезда пешком',()=>{
  const q={id:'d24-g4',x:-524.8,z:3350.3}
  const life={wanted:1,seen:true},player={x:-523.9,z:3334.6},g={life,player}
  assert.equal(escapeHint(g,q),'Попробуйте уйти во дворы')
  life.arrest=.25
  assert.equal(escapeHint(g,q),'Отойдите от патруля')
  life.arrest=0
  player.car={}
  assert.equal(escapeHint(g,q),'Сверните с прямой улицы')
  player.car=null
  player.x=-609
  assert.equal(escapeHint(g,q),'Скройтесь за углом')
})
