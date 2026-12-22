import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {courtSets,playPad} from '../src/geo/courts42.js'
import {gamePoint,recreationClearance} from '../src/geo/recreation.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import survey from '../src/geo/suburb-courts43.json' with {type:'json'}
import sem from '../src/geo/sem-courts43.json' with {type:'json'}
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const items=w.sites.recreation.filter(q=>q.court)
const at=p=>(p.kind??'место')+' '+[p.x,p.z].join(' ')
const pitches=items.filter(p=>p.enclosure)

test('Оборудование Ясной Поляны идёт после Семёновки, без сдвига прежних мест',()=>{
  const i=courtSets.indexOf(survey)
  assert.equal(courtSets[i-1],sem)
  const offset=courtSets.slice(0,i).reduce((n,s)=>n+s.rows.length,0)
  assert.equal(survey.rows.length,33)
  assert.equal(survey.benches.length,14)
  assert.equal(survey.rails.length,11)
  for(const [j,row] of survey.rows.entries()){
    const p=items[offset+j]
    assert.deepEqual([p.kind,p.x,p.z],row.slice(0,3))
    assert.ok(!w.parkingLane(p.x,p.z,1.3)&&!w.steps(p.x,p.z),at(p))
  }
})

test('У ворот двух футбольных полей и баскетбольного корта сетка обрывается напротив проходов',()=>{
  assert.equal(pitches.length,3)
  for(const p of pitches){
    assert.equal(p.enclosure.length,6)
    for(const [x,z,u,v] of p.enclosure){
      const q=gamePoint(p,(x+u)*.5,(z+v)*.5)
      assert.ok(w.blocked(q.x,q.z,.23),at(q))
      assert.ok(w.solid(q.x,2.64,q.z),at(q))
      assert.ok(!w.solid(q.x,2.85,q.z),at(q))
    }
    for(const k of [-1,1]){
      const [, ,left,d]=p.enclosure[k<0?1:4],right=p.enclosure[k<0?2:5][0]
      assert.ok(right-left>2.56)
      for(let v=-1.24;v<1.24;v+=.123){
        const q=gamePoint(p,(left+right)*.5,d+v)
        assert.ok(!w.blocked(q.x,q.z,.67),at(q))
        assert.ok(!w.parkingLane(q.x,q.z,.67),at(q))
      }
    }
  }
})

test('На турниках можно пройти под перекладиной, стойки задерживают игрока на видимой высоте',()=>{
  const rows=[...sem.rows,...survey.rows]
  const bars=items.filter(p=>p.kind==='workout'&&rows.some(r=>r[1]===p.x&&r[2]===p.z))
  assert.equal(bars.length,6)
  for(const p of bars){
    for(const x of [-1.57,0,1.57]){
      const q=gamePoint(p,x,0)
      assert.ok(w.blocked(q.x,q.z,.24),at(q))
      assert.equal(w.solid(q.x,2.25,q.z),x<=0,at(q))
      assert.ok(!w.solid(q.x,2.54,q.z),at(q))
    }
    for(const x of [-.79,.79]){
      const q=gamePoint(p,x,0)
      assert.ok(!w.blocked(q.x,q.z,.47),at(q))
    }
  }
})

test('Песок, отсев и резиновая крошка задают шаги и сцепление шин, без деревьев на площадках',()=>{
  for(const [x,z,ang,width,depth,style] of [...survey.surfaces,...sem.surfaces]){
    const p=playPad(w,x,z)
    assert.ok(p&&!p.pitch)
    assert.equal(p.style,style)
    assert.equal(shoeSurface({world:w},{},x,z),style===1?'sand':style===2?'grit':'tar')
    assert.equal(tyreSurface(w,x,z),style===1?'sand':style===2?'gravel':'paved')
    for(const s of [-1,1])for(const t of [-1,1]){
      const q=gamePoint(p,s*(width*.5-.013),t*(depth*.5-.013))
      assert.ok(recreationClearance(w,q.x,q.z))
      assert.equal(playPad(w,q.x,q.z),p)
    }
  }
})

test('У Молодёжной, 14В плитка идёт вдоль поля, песчаный прямоугольник остаётся свободным',()=>{
  const fields=items.filter(p=>p.area===-3)
  assert.equal(fields.length,3)
  const pitch=fields.find(p=>!p.enclosure)
  for(const p of fields){
    assert.equal(shoeSurface({world:w},{},p.x,p.z),'sand')
    assert.equal(tyreSurface(w,p.x,p.z),'sand')
  }
  for(let u=-pitch.width*.5;u<=pitch.width*.5;u+=.3){
    for(const k of [-1,1]){
      const q=gamePoint(pitch,u,k*(pitch.depth*.5+.52))
      assert.equal(w.courtSurface(q.x,q.z),null,at(q))
      assert.equal(shoeSurface({world:w},{},q.x,q.z),'sand')
    }
    const a=gamePoint(pitch,u,7.53)
    assert.equal(w.courtSurface(a.x,a.z),'stone',at(a))
  }
})
