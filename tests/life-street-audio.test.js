import {test} from 'node:test'
import assert from 'node:assert/strict'
import {StreetCues,obstructed} from '../src/life/street-audio.js'
import {Soundscape} from '../src/sound.js'

function scene(){
  const nodes=[],starts=[]
  const param=()=>({value:0,setValueAtTime(v,t){assert.ok(Number.isFinite(t));this.value=v},
    exponentialRampToValueAtTime(v,t){assert.ok(Number.isFinite(t)&&v>0);this.value=v}})
  const node=type=>{
    const n={type,pan:param(),gain:param(),frequency:param(),Q:param(),
      connect(to){this.target=to;return to},disconnect(){this.target=null},
      start(t){this.startTime=t;starts.push(this)},stop(t){this.stopTime=t??0}}
    nodes.push(n)
    return n
  }
  const sound=new Soundscape({audio:true})
  sound.ctx={createOscillator:()=>node('horn'),createBufferSource:()=>node('air'),
    createGain:()=>node('gain'),createBiquadFilter:()=>node('filter'),createStereoPanner:()=>node('pan'),
    suspend(){this.suspended=true;return Promise.resolve()}}
  sound.noise={};sound.master={};sound.music={pause(){}}
  const cues=new StreetCues(sound)
  sound.street={cues}
  const road={lights:[],crossings:[]}
  const c={x:0,z:5,yaw:0,variant:0,hp:100,speed:0,route:{},wait:2}
  const p={x:0,z:0,speed:0}
  const life={world:{near:(x,z,r,key)=>road[key]},time:0,cars:[c],hooks:{}}
  const game={life,player:p,cameraYaw:Math.PI*.5}
  return {sound,nodes,starts,cues,c,p,road,life,game,mix:(now=0,inside=false)=>cues.mix(game,now,inside)}
}

test('Водитель не сигналит идущему, на переходе, красном свете, в бою и сюжетной сцене',()=>{
  const {mix,road,game,life,c,p,starts}=scene()
  assert.ok(obstructed(life,c,p))
  for(const overrides of [{speed:.9},{x:1.6},{ground:1.2},{z:4},{z:-6},{ride:{}},{passenger:c},{swimming:true}]){
    assert.equal(obstructed(life,c,{...p,...overrides}),false)
  }
  for(const overrides of [{wait:0},{transit:true},{police:true},{chase:true},{speed:1},{hazard:1},{hp:0}]){
    assert.equal(obstructed(life,{...c,...overrides},p),false)
  }
  road.lights.push({x:0,z:-2})
  assert.ok(obstructed(life,c,p))
  life.time=17
  assert.equal(obstructed(life,c,p),false)
  life.time=0
  road.crossings.push({x:0,z:-3})
  assert.equal(obstructed(life,c,p),false)
  road.crossings.length=0
  life.hooks.busy=()=>true
  mix(0);mix(3)
  life.hooks.busy=()=>false
  life.wanted=2;mix(4);mix(7)
  life.wanted=0;game.subtitle='Говорит диспетчер';mix(8);mix(11)
  assert.equal(starts.length,0)
})

test('Один гудок после устойчивой помехи и пауза до следующего водителя',()=>{
  const {nodes,starts,cues,mix,life,c,p}=scene()
  mix(0);mix(1)
  p.speed=1;mix(1.1);p.speed=0
  mix(2);mix(3)
  assert.equal(starts.length,0)
  mix(4)
  assert.equal(starts.length,2)
  assert.equal(life.wanted,undefined)
  assert.ok(nodes.find(v=>v.type==='pan').pan.value>0)
  assert.ok(starts.every(n=>n.stopTime-n.startTime<.5))
  for(const n of starts)n.onended()
  assert.equal(cues.sounding.size,0)
  assert.ok(nodes.every(n=>!n.target))
  life.cars.push({...c})
  mix(5);mix(16);mix(17)
  assert.equal(starts.length,2)
  mix(19);mix(25);mix(51)
  assert.equal(starts.length,4)
})

test('Двери шипят при движении на остановке, первое появление, пауза и повторный показ тихие',()=>{
  const {mix,c,sound,nodes,starts,cues}=scene()
  Object.assign(c,{transit:true,bus:true,doorsOpen:true,lastPlatform:{}})
  mix(0);mix(1)
  assert.equal(starts.length,0)
  c.doorsOpen=false;mix(2)
  assert.equal(starts.length,2)
  assert.ok(starts[1].startTime>starts[0].startTime)
  sound.visibility(true)
  assert.equal(sound.ctx.suspended,true)
  assert.ok(starts.every(n=>n.stopTime===0))
  assert.ok(nodes.every(n=>!n.target))
  assert.equal(cues.sounding.size,0)
  c.doorsOpen=true;mix(3)
  assert.equal(starts.length,2)
  c.doorsOpen=false;mix(4);mix(4.01,true)
  assert.equal(starts.length,4)
  assert.equal(cues.sounding.size,0)
  c.doorsOpen=true;mix(5)
  delete c.lastPlatform
  c.doorsOpen=false;mix(6)
  assert.equal(starts.length,4)
  c.lastPlatform={};c.z=36;mix(7)
  c.z=5;c.doorsOpen=true;mix(8)
  assert.equal(starts.length,4)
})
