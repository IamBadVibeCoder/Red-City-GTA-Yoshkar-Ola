import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {practiceEntry} from '../src/geo/training.js'
import {practicePilot,digitalPilot,stages} from './course-driver.js'
import assert from 'node:assert/strict'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data)
for(const arg of process.argv.slice(2)){
  const [variant,hz,minutes]=arg.split('/').map(Number)
  const digital=process.env.INPUT
  const check=[],hints=[],voice=[]
  const g=new Run({world:w,mobile:hz<60,settings:{quality:0,auto:false,aim:true},hint:t=>hints.push(t),sound:{fx(){},speak(a){voice.push(a.id)},stopVoice(){}}})
  g.load(true,{explore:{minutes,car:{variant}}})
  assert.ok(g.travel({...practiceEntry.point,yaw:practiceEntry.yaw}))
  for(let i=0;i<hz;i++)g.step(1/hz,{})
  assert.equal(g.interaction?.[1],'autodrome')
  assert.ok(g.action())
  const state={stage:0,i:0}
  let station,keys
  for(let i=0;g.practice&&i<hz*165;i++){
    const c=g.player.car
    if(station!==g.practice.index){
      station=g.practice.index
      check.push([station,+(i/hz).toFixed(2),+c.speed.toFixed(2)])
    }
    if(!digital)keys=practicePilot(c,state)
    else if(i%Math.max(1,Math.round(hz/+(process.env.CADENCE||15)))===0)keys=digitalPilot(c,state,digital==='stick')
    g.step(1/hz,keys)
  }
  const score=g.practiceBest
  console.log({variant,hz,minutes,score,check,voice,hints,stage:state.stage})
  assert.ok(score&&check.length===14)
  assert.ok(!g.practice&&state.stage>=stages.length-1)
  assert.ok(g.player.hp===100&&g.player.car.hp===100&&!g.life.wanted)
  assert.ok(hints.at(-1).includes('чисто'))
}
