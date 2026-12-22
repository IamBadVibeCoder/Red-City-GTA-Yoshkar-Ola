import {lessons} from '../src/story/instructor.js'
import {directions} from '../src/story/directions.js'
import { meterLines } from '../src/story/meter.js'
import { alarmLine, alarmLines } from '../src/story/alarm.js'
import { radioLines } from '../src/story/radio.js'
import { indoorLines } from '../src/indoors/lines.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { Campaign, driverChapters, driverBeats, phones, opening } from '../src/story/driver.js'
import { chapters } from '../src/story/script.js'
import { streetLines } from '../src/story/street.js'
import { makeClue } from '../src/indoors/clues.js'
import { dist, World } from '../src/geo/index.js'
import { Box3 } from 'three'

const world = new World(JSON.parse(readFileSync(new URL('../public/data/world.json', import.meta.url))))
const binary = driverBeats.filter(step=>step.options?.length===2).map(step=>step.choice)
const branch = (mask,key) => key==='final'?mask%3:(mask>>binary.indexOf(key))&1

test('The boulevard, the four phones, the taxi and the three opening shots agree', () => {
  const c = new Campaign()
  assert.deepEqual(c.start, opening.start)
  for(const p of Object.values(opening)){
    assert.equal(world.location(p.x,p.z).street,'бульвар Ураева')
    assert.ok(!world.blocked(p.x,p.z,1))
  }
  assert.ok(world.nearest(opening.car.x,opening.car.z).d<7)
  assert.ok(dist(c.start,opening.phones)<8)
  assert.equal(phones.length,5)
  assert.equal(new Set(phones.map(p=>p.color)).size,5)
  assert.equal(c.dialogue.shot,'arrival')
  c.next()
  assert.equal(c.dialogue.shot,'phones')
  c.next()
  assert.equal(c.goal.id,'phones')
  c.complete()
  for(const text of ['Ты водила?','Да. Вас сколько?','Пока человек тридцать восемь. Ещё с Ремзика подтянутся.']){
    assert.equal(c.dialogue.text,text)
    assert.equal(c.dialogue.shot,'answer')
    c.next()
  }
})

test('All 768 combinations reach 60 missions and three endings with resumable decisions', t=>{
  assert.equal(binary.length,8)
  const visited = new Set(), endings = new Set()
  const counts=[],cash=[]
  const total=2**binary.length
  for(let mask=0;mask<total;mask++){
    for(let final=0;final<3;final++){
      const c=new Campaign()
      assert.equal(c.total,12)
      let steps=0,goals=0,earnings=0,passengers=0
      const missions=new Set(),guns=[],solved=new Set()
      while(!c.done){
        assert.ok(++steps<=driverBeats.length)
        const step=c.dialogue||c.goal
        assert.ok(step)
        assert.equal(c.missions,5)
        assert.equal(c.thread,phones[c.phone].title)
        const first=!visited.has(step.id)
        visited.add(step.id)
        const saved=first||step.choice?c.snapshot():null
        if(step.kind){
          goals++
          solved.add(c.missionTitle)
          if(step.passengers!=null){
            assert.equal(step.kind,'stop')
            assert.equal(passengers>0,step.passengers===0)
            passengers=step.passengers
          }
        }
        let answer
        if(step.choice){
          assert.equal(c.next(),null)
          answer=step.choice==='final'?final:branch(mask,step.choice)
        }
        const event=c.dialogue?c.next(answer):c.complete()
        if(step.choice)assert.equal(c.dialogue.text,step.options[answer])
        if(event.unlock)guns.push(event.unlock)
        if(event.finishedMission){
          assert.ok(!missions.has(event.finishedMission))
          assert.ok(event.reward>0)
          missions.add(event.finishedMission)
          assert.equal(event.finishedChapter,missions.size%5===0)
          earnings+=event.reward
        }
        if(event.wanted)assert.equal(c.goal.wanted,event.wanted)
        if(saved){
          const resumed=new Campaign(JSON.parse(JSON.stringify(saved)))
          assert.deepEqual(resumed.snapshot(),saved)
          assert.deepEqual(resumed.dialogue?resumed.next(answer):resumed.complete(),event)
          assert.deepEqual(resumed.snapshot(),c.snapshot())
        }
      }
      assert.equal(passengers,0)
      assert.equal(missions.size,60)
      assert.equal(solved.size,60)
      assert.deepEqual(guns,[1,2,3])
      assert.ok(c.ending)
      assert.equal(new Campaign(c.snapshot()).ending,c.ending)
      assert.equal(c.complete(),null)
      endings.add(c.ending)
      counts.push(goals)
      cash.push(earnings)
    }
  }
  assert.equal(visited.size,driverBeats.length)
  assert.equal(endings.size,3)
  t.diagnostic('За прохождение '+Math.min(...counts)+'–'+Math.max(...counts)+' целей и '+Math.min(...cash)+'–'+Math.max(...cash)+' ₽')
})

test('Bad checkpoints and saves for the other story never grant progress',()=>{
  const wedding=new Campaign(undefined,{wedding:true})
  const main=new Campaign()
  for(const candidate of [wedding.snapshot(),{id:'finished',version:2,choices:{}},
    {id:'d12-g1',version:2,choices:{witness:0,bargain:-1}}]){
    assert.deepEqual(new Campaign(candidate).snapshot(),main.snapshot())
  }
  assert.equal(wedding.thread,'Горько!')
  assert.equal(wedding.total,9)
  assert.deepEqual(new Campaign(main.snapshot(),{wedding:true}).snapshot(),wedding.snapshot())
})

test('Every objective has map clearance, the correct entrance and a matching interactable',()=>{
  assert.equal(new Set(driverBeats.map(b=>b.id)).size,driverBeats.length)
  for(const g of driverBeats){
    if(!g.kind||g.kind==='escape')continue
    assert.ok(Number.isFinite(g.x)&&Number.isFinite(g.z),g.id)
    assert.ok(g.label&&g.action&&g.radius>0)
    if(g.kind==='photo'){
      assert.ok(g.target&&g.y>0)
      assert.ok(Array.from({length:16},(_,i)=>i*Math.PI/8).some(angle=>
        !world.blocked(g.x+Math.sin(angle)*30,g.z+Math.cos(angle)*30,1)))
      continue
    }
    const car=g.kind==='stop'||g.kind==='drive'
    assert.ok(!world.blocked(g.x,g.z,car?2.1:g.kind==='fight'?7:.8,world.floor(g.x,g.z),car),g.id)
    if(car) assert.ok(world.nearest(g.x,g.z,3),g.id)
    if(g.kind==='enter'){
      assert.ok(world.doors.some(d=>dist(d,g)<3&&d.tenants.some(t=>t.name===g.venue)),g.id)
      assert.ok(['search','buy'].includes(g.interaction))
    }
    if(g.kind==='inspect'){
      const model=makeClue(g)
      const box=new Box3().setFromObject(model)
      assert.ok(!box.isEmpty()&&box.max.y>.035&&box.min.y>=-.01,g.id)
      model.userData.dispose()
      assert.equal(model.children.length,0)
    }
  }
})

test('A full 80 cm of level standing room surrounds the parcel shop entrance on the upper landing',()=>{
  const g=driverBeats.find(g=>g.id==='d39-g2')
  const stairs=world.steps(g.x,g.z)
  assert.ok(stairs?.height>0)
  assert.equal(world.blocked(g.x,g.z,.8,stairs.height),false)
  assert.equal(world.blocked(g.x,g.z,.8,stairs.height,true),true)
  for(let i=0;i<16;i++){
    const angle=Math.PI*i/8
    assert.equal(world.floor(g.x+.8*Math.cos(angle),g.z+.8*Math.sin(angle)),stairs.height)
  }
})

test('No journey between subsequent objectives exceeds 3 km on the current street graph',t=>{
  const cache=new Map(),lengths=[],chapters=driverChapters.map(()=>[])
  let longest=0
  for(let mask=0;mask<2**binary.length;mask++){
    const c=new Campaign(), byChapter=chapters.map(()=>0)
    let from=c.start
    while(!c.done){
      if(c.dialogue){
        c.next(c.dialogue.options?branch(mask,c.dialogue.choice):undefined)
        continue
      }
      const g=c.goal
      c.complete()
      const direct=dist(from,g)
      if(g.kind==='escape'||g.kind==='photo'&&direct<g.radius)continue
      const key=(from.id??'start')+' / '+g.id
      if(!cache.has(key)){
        let length=direct
        if(direct>145){
          const path=world.path(from,g)
          assert.ok(path.length>1,key)
          length=path.slice(1).reduce((sum,p,i)=>sum+dist(p,path[i]),0)
        }
        cache.set(key,length)
      }
      const d=cache.get(key)
      assert.ok(d<3000,key+' · '+d)
      if(g.deadline)assert.ok(g.deadline>20+d/16,key+' · '+d+' за '+g.deadline+' с')
      byChapter[g.number-1]+=d
      longest=Math.max(longest,d)
      from=g
    }
    lengths.push(byChapter.reduce((a,b)=>a+b,0))
    byChapter.forEach((v,i)=>chapters[i].push(v))
  }
  const span=a=>Math.round(Math.min(...a))+'–'+Math.round(Math.max(...a))
  assert.ok(Math.max(...lengths)-Math.min(...lengths)<5000)
  t.diagnostic(chapters.map((a,i)=>i+1+' · '+span(a)+' м').join(', '))
  t.diagnostic('Маршруты '+span(lengths)+' м, максимум между целями '+Math.round(longest)+' м')
})

test('Guards, staff and witnesses respond to individual moments of a raid',()=>{
  assert.equal(alarmLines.length,20)
  assert.equal(new Set(alarmLines.map(l=>l.text)).size,20)
  for(const event of ['warn','halt','hit','escape','comply','freeze','witness','pawn','jewel','bank']){
    const m=alarmLine(event,0),f=alarmLine(event,1)
    assert.equal(m.event,event)
    assert.equal(m.gender,'m')
    assert.equal(f.gender,m.speaker==='Охранник'?'m':'f')
    assert.equal(alarmLine(event,-1),f)
    assert.equal(alarmLine(event,2),m)
    assert.notEqual(m.voice,f.voice)
  }
  assert.equal(alarmLine('unknown'),null)
})

test('Complete local speech set has a unique file for every main, wedding, indoor, radio, alarm, street, driving lesson and navigation line',()=>{
  const lines=[...driverBeats,...chapters.flatMap(c=>c.beats),...streetLines,...indoorLines,...lessons,...radioLines,...alarmLines,...meterLines,...Object.values(directions)].filter(b=>b.speaker)
  const expected=lines.map(b=>b.voice.slice('voices/'.length)).sort()
  assert.equal(new Set(expected).size,lines.length)
  for(const voice of expected){
    const data=readFileSync(new URL('../public/voices/'+voice,import.meta.url))
    assert.ok(data.length>2000&&data.toString('utf8',0,3)==='ID3',voice)
  }
  assert.deepEqual(readdirSync(new URL('../public/voices/',import.meta.url)).filter(s=>s.endsWith('.mp3')).sort(),expected)
})

test('Radio stations provide independent rain, daylight, night and all-hours continuity',()=>{
  const texts = new Set()
  for(const station of [1,2]){
    const lines=radioLines.filter(l=>l.station===station)
    assert.ok(lines.length>=12)
    for(const period of ['day','night','rain','any'])assert.ok(lines.some(l=>l.when===period))
    for(const line of lines){
      assert.ok(!texts.has(line.text)&&line.speaker&&line.voice)
      texts.add(line.text)
    }
  }
  assert.equal(texts.size,radioLines.length)
})
