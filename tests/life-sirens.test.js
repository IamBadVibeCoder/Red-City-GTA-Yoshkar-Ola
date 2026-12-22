import test from 'node:test'
import assert from 'node:assert/strict'
import {arrange,approach,cases} from '../tools/vehicles-priority.mjs'
import {passing} from '../src/life/passing.js'

test('Две полосы навстречу, четыре попутных. Водители освобождают коридор до проезда второго экипажа',()=>{
  let clear=0,pinch=0
  for(const item of cases()){
    const output=approach(item)
    const note=JSON.stringify(output)
    assert.equal(output.hop+output.contacts+output.off,0,note)
    assert.equal(output.changed,2,note)
    assert.equal(output.shown,2,note)
    if(item.van&&item.width===3.15&&(item.lanes===1||item.lanes===item.count-1)){
      // 6.30 m minus three 1.95 m vans leaves 45 cm total. The pilot
      // requires .18 m on each side and drivers preserve .14 at a kerb.
      assert.equal(output.passed,false,note)
      pinch++
      continue
    }
    assert.ok(output.passed&&output.clearance>.18,note)
    assert.equal(output.recovered,output.actors,note)
    if(item.units===2)assert.equal(output.kept,2,note)
    clear++
  }
  assert.deepEqual([clear,pinch],[72,12])
})

test('Три движущихся ряда уступают двум патрулям, сбоку пешеход вызовет отказ от манёвра',()=>{
  for(const [oneway,count]of [[true,4],[false,2]]){
    const q=approach({oneway,count,units:2,queue:3,van:true,width:3.35})
    const note=JSON.stringify(q)
    assert.ok(q.passed&&q.recovered===q.actors,note)
    assert.equal(q.changed,6,note)
    assert.equal(q.kept,6,note)
    assert.equal(q.contacts+q.hop+q.off,0,note)
  }
  const {life,rows:[c]}=arrange()
  life.people.push({x:-2.93,z:-3,hp:100})
  assert.equal(passing(life,c,{x:c.x,z:-100},life.player),undefined)
})

test('Уступивший водитель продолжает путь при остановке, уходе за поворот и снятии сирены',()=>{
  for(const finish of ['disabled','park','turn','silence','stream']){
    const {life,rows:[c],fleet:[b]}=arrange()
    const goal={x:c.x,z:-100}
    life.time=1
    assert.equal(passing(life,c,goal,life.player).exit,Infinity)
    if(finish==='disabled')b.hp=0
    if(finish==='park')b.speed=0
    if(finish==='turn')b.yaw=1.2
    if(finish==='silence')b.siren=false
    if(finish==='stream')life.cars=life.cars.filter(n=>n!==b)
    if(finish==='park'){
      assert.equal(passing(life,c,goal,life.player).exit,Infinity)
      life.time+=4
    }
    assert.ok(Number.isFinite(passing(life,c,goal,life.player).exit),finish)
  }
})
