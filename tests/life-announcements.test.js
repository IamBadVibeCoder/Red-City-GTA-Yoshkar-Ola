import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync}from 'node:fs'
import {World}from '../src/geo/index.js'
import {Run}from '../src/run.js'
import {connections}from '../src/life/connections.js'
import {publicLines}from '../src/life/transit.js'
import {stopLine,stopLines}from '../src/transit-names.js'
import {checkAnnouncement,playStop}from '../src/transit-announcements.js'
import {stopAudio}from '../tools/speech/stops.mjs'
import map from '../public/data/world.json'with{type:'json'}

test('one recording per name, including aliases and overlapping directions',()=>{
  const keys=new Set(publicLines.flatMap(l=>l.stops.map(q=>q.name)))
  assert.equal(keys.size,358)
  for(const name of keys)assert.ok(stopLine(name),name)
  const active=new Set([...keys].map(stopLine))
  assert.equal(active.size,344)
  // Keep the older recordings available when a saved ride has a former
  // stop name. The two unused files must not be reassigned to new stops.
  assert.deepEqual(stopLines.filter(s=>!active.has(s)).map(s=>s.id),['nav-stop-059','nav-stop-117'])
  assert.equal(stopLines.length,346)
  assert.equal(stopAudio.length,stopLines.length)
  assert.equal(new Set(stopLines.map(s=>s.voice)).size,stopLines.length)
  assert.equal(new Set(stopAudio.map(s=>s.text.replace(/[, .́-]/g,'').toLowerCase())).size,stopAudio.length)
  for(const s of stopLines)assert.ok(s.duration>=1&&s.duration<7,s.id)
  assert.equal(stopLine('Микрорайон Нагорный'),stopLine('микрорайон Нагорный'))
  assert.match(stopLine('Сады"Мичуринец"').text,/Сады «Мичуринец»/)
  assert.equal(stopLine('Проверка'),null)
  assert.equal(stopLine(null),null)
  const files=[]
  for(const {voice,text}of stopAudio){
    assert.ok(!/[0-9№]/.test(text))
    const data=readFileSync(new URL('../public/'+voice,import.meta.url))
    assert.ok(data.length>3000&&data.toString('utf8',0,3)==='ID3',voice)
    files.push(voice.split('/').at(-1))
  }
  assert.deepEqual(readdirSync(new URL('../public/voices/stops/',import.meta.url)).filter(s=>s.endsWith('.mp3')).sort(),files.sort())
})

test('former spellings reuse recordings while distinct platforms and branches keep their own',()=>{
  for(const [a,b] of [
    ['Поворот на Пекшиксола','Поворот на Пекшиксолу'],
    ['Семёновка (ул. Интернатская)','Семёновка (улица Интернатская)'],
    ['д. Игнатьево','Игнатьево'],
    ['улица Л. Толстого','улица Льва Толстого'],
    ['улица Строителей','Ул. Строителей'],
    ['Фестивальная','Фестивальная улица'],
    ['Медведево, Ясная Поляна','Ясная Поляна'],
    ['Детский Сад №28','Детский сад №28']
  ]){
    assert.ok(stopLine(a),a)
    assert.equal(stopLine(a),stopLine(b),b)
  }
  for(const group of [
    ['Автовокзал','Автовокзал, высадка',...[3,4,5,7,8,9].map(n=>'Автовокзал, платформа №'+n)],
    ['Нолька','Станция Нолька'],
    ['Никиткино','Улица Никиткино'],
    ['ДОЛ «Сосновая роща»','Сосновая роща'],
    ['Куяр','Куяр, школа','Куяр, центр «Авангард»'],
    ['Пемба','Пемба, улица Зелёная'],
    ['Микрорайон Фестивальный','Фестивальная'],
    ['Чигашево',...[1,2,3,4].map(n=>'Чигашево '+n)],
    ['Русский Кукмор (Школа)','Русский Кукмор (улица Октябрьская)']
  ])assert.equal(new Set(group.map(n=>stopLine(n).voice)).size,group.length,group.join(' / '))
})

for(const ref of ['136-П','108-П','139-П'])test(ref+' announces every stop in both directions',()=>{
  const line=publicLines.find(l=>l.ref===ref)
  const bus={line,hp:100,speed:5}
  const clips=[]
  const game={player:{passenger:bus},settings:{audio:true,voice:true},t:0,
    sound:{speak(clip,valid){assert.ok(valid());clips.push(clip)}}}
  const life={speakAt:0,time:0,hooks:{announce:(c,next)=>playStop(game,c,next)}}
  for(const stop of line.stops){
    bus.next=stop
    bus.at=(stop.at+line.length-86)%line.length
    game.t=life.time+=10
    game.subtitle=null
    checkAnnouncement(life,bus)
    assert.equal(game.subtitle.voice,stopLine(stop.name).voice)
    assert.equal(game.subtitle.end,game.t+stopLine(stop.name).duration)
    game.t=life.time+=10
    game.subtitle=null
    checkAnnouncement(life,bus)
  }
  assert.deepEqual(clips,line.stops.map(s=>stopLine(s.name)))
})

test('intercom waits for dialogue and the train of passenger remarks before taking the channel',()=>{
  const line=publicLines[5],stop=line.stops[22]
  const bus={line,hp:100,speed:5,next:stop,at:stop.at-100}
  let count=0,current
  const g={player:{passenger:bus},settings:{audio:true,voice:true},t:0,
    sound:{speak(clip,valid){count++;current={clip,valid}},speaking:true}}
  const life={speakAt:0,time:0,hooks:{announce:(c,next)=>playStop(g,c,next)}}
  const tick=()=>{g.t=life.time+=.45;checkAnnouncement(life,bus)}
  tick()
  g.sound.speaking=false
  g.dialogue={}
  tick()
  g.dialogue=null
  g.subtitle={text:'Продолжение разговора'}
  tick()
  assert.equal(count,0)
  g.subtitle=null
  bus.doorsOpen=true
  tick()
  bus.doorsOpen=false
  bus.speed=0
  tick()
  assert.equal(count,0)
  bus.speed=2
  tick()
  assert.equal(count,1)
  assert.equal(current.clip,stopLine(stop.name))
  assert.ok(current.valid())
  assert.ok(g.subtitle.intercom)
  assert.ok(life.speakAt>g.subtitle.end)
  g.dialogue={}
  assert.equal(current.valid(),false)
  for(let i=0;i<60;i++)tick()
  assert.equal(count,1)
  g.dialogue=g.subtitle=null
  const next=bus.next=line.stops[23]
  bus.at=next.at-5
  tick()
  assert.equal(count,1,'no stale announcement at the kerb')
  g.settings.navigator=false
  bus.next=line.stops[24]
  bus.at=bus.next.at-142
  tick()
  assert.equal(count,1)
})

test('moving service announces the exact upcoming stop once through Run and honours a reload',()=>{
  const world=new World(map),speech=[]
  const sound={fx(){},speak(line){if(line.speaker==='Информатор')speech.push(line)},stopVoice(){}}
  const create=()=>new Run({world,mobile:true,settings:{quality:0,auto:false,voice:true,audio:true,navigator:true},hint(){},sound})
  let g=create()
  const e=connections(g.life).entries.find(({line,i,stop})=>
    line.ref==='М8'&&stop.name==='Почта'&&line.stops[i+1]?.name==='Медведево')
  assert.ok(e)
  g.load(true,{explore:{location:{...e.wait,yaw:0}}})
  g.life.requestService(e.platform,e.key)
  for(let i=0;i<30*105&&!g.life.nearTransit(g.player);i++)g.step(1/30,{})
  assert.equal(speech.length,0)
  assert.ok(g.life.nearTransit(g.player))
  g.bus()
  assert.ok(g.player.passenger)
  for(let i=0;i<30*25&&!speech.length;i++)g.step(1/30,{})
  assert.equal(speech.length,1)
  assert.equal(speech[0].name,'Медведево')
  const money=g.money
  g.save()
  const saved=structuredClone(g.runs)
  g=create()
  g.load(true,saved)
  assert.equal(g.money,money)
  const c=g.player.passenger
  assert.ok(c&&c.announced===c.next)
  for(let i=0;i<30*12&&!c.doorsOpen;i++)g.step(1/30,{})
  assert.equal(speech.length,1)
})
