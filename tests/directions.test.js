import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {watchRoute,ahead,guidance} from '../src/directions.js'
import {directions} from '../src/story/directions.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const streets=count=>Array.from({length:count},()=>({r:{drive:true}}))
const three={links:streets(3),id:5}
const two={links:streets(2),id:7}
const origin={x:0,z:58},center={x:0,z:0},right={x:30,z:0},left={x:-30,z:0}
const plan=(end,node=three,onRoad=()=>true)=>watchRoute([origin,center,end],()=>node,onRoad)

test('Only a drivable junction gives a turn. Doorstep connectors, smooth bends and footpaths give no spoken turn',()=>{
  assert.equal(plan(right,two).marks.length,0)
  assert.equal(plan(right,three,p=>p!==right).marks.length,0)
  assert.equal(plan(left,three,p=>p!==origin).marks.length,0)
  assert.equal(plan({x:4,z:-22}).marks.length,0)
  for(const [end,key] of [[right,'right'],[left,'left'],[{x:28,z:-31},'rightSlight'],[{x:-28,z:-31},'leftSlight'],[{x:4,z:27},'around']]){
    const path=plan(end)
    const mark=ahead(path,{x:2,z:33},0)
    assert.equal(mark.key,key)
    assert.equal(mark.meters,33)
    assert.equal(ahead(path,{x:0,z:28},Math.PI),null)
    assert.equal(ahead(path,{x:20,z:32},0),null)
    assert.equal(ahead(path,{x:0,z:1.6},0),null)
  }
  assert.equal(ahead(plan(right),{x:6,z:0},Math.PI/2),null)
})

function journey(){
  const target=w.doors[445],lines=[],guards=[]
  const a=w.nodes[44082],b=w.nodes[44084]
  const yaw=Math.atan2(a.x-1110.5,281-a.z)
  const car={variant:0,x:0,z:0,yaw,hp:100,speed:8}
  const g={target,player:{car},t:4,settings:{navigator:true,voice:true,audio:true},life:{},
    sound:{speak(l,guard){lines.push(l.id);guards.push(guard)}}}
  function place(m,plan=false){
    car.x=a.x-Math.sin(yaw)*m;car.z=a.z+Math.cos(yaw)*m
    Object.assign(g.player,{x:car.x,z:car.z,yaw})
    if(plan)g.route=w.path(car,target)
  }
  place(51,true)
  return {a,b,g,place,car,lines,guards}
}
test('Два перекрёстка в центре. Одно предупреждение на участок, без повтора при перестроении GPS',()=>{
  const {g,place,car,a,b,lines,guards}=journey()
  for(let i=0;i<6;i++)assert.equal(guidance(g).id,a.id)
  assert.deepEqual(lines,['nav-left50'])
  assert.ok(guards[0]())
  place(38,true);g.t+=1.75
  assert.ok(Math.abs(guidance(g).meters-38)<1)
  assert.deepEqual(lines,['nav-left50'])
  place(13,true);g.t+=4.5
  assert.equal(guidance(g).id,a.id)
  assert.deepEqual(lines,['nav-left50','nav-left'])
  const yaw=Math.atan2(b.x-a.x,a.z-b.z)
  car.yaw=yaw
  car.x=a.x+Math.sin(yaw)*4;car.z=a.z-Math.cos(yaw)*4
  Object.assign(g.player,{x:car.x,z:car.z,yaw})
  g.t+=1
  assert.equal(guidance(g).id,b.id)
  assert.equal(guidance(g).key,'right')
  assert.equal(guards[1](),false)
})
test('Voice gives way to dialogue, settings, pursuits and manual overrides, even while the clip is loading',()=>{
  for(const [key,value] of [['paused',true],['chase',{}],['raid',{}],['room',{}],['dialogue',{}],['photo',true]]){
    const {g,lines}=journey()
    g[key]=value
    assert.equal(guidance(g),null)
    assert.equal(lines.length,0)
  }
  for(const option of ['audio','voice','navigator']){
    const {g,lines,guards}=journey()
    g.settings[option]=false
    assert.equal(guidance(g).key,'left')
    assert.equal(lines.length,0)
    g.settings[option]=true
    guidance(g)
    g.subtitle={text:'Сюжетная реплика'}
    assert.equal(guards[0](),false)
  }
  const {g,lines}=journey()
  g.life.wanted=2;guidance(g)
  g.life.wanted=0;g.sound.speaking=true;guidance(g)
  assert.equal(lines.length,0)
})
test('Every Russian navigation cue ships with recorded audio',()=>{
  assert.equal(Object.keys(directions).length,10)
  for(const cue of Object.values(directions))assert.ok(readFileSync('public/'+cue.voice).length>4200)
})
