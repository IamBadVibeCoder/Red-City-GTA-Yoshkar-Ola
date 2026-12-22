import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sector} from '../src/geo/sector.js'
import {sightRange,sees,active} from '../src/life/perception.js'
const unit=()=>({x:0,z:0,yaw:0,ground:0,police:true,hp:100})
const row=(f={})=>({h:5,doors:[],p:[-20,-8,20,-8,20,-9,-20,-9],...f})
function display(walls=[]){
  const world={
    layers:{buildings:true,fixed:true},near:(x,z,r,key)=>key==='buildings'?walls:[],
    blocked(){throw Error('map visibility should never issue a walking test')}
  }
  return {world,people:[],cars:[],wanted:5,time:0,player:{x:12,z:12,car:{}}}
}
test('Патрульная машина и карта используют один радиус в дождь при разном розыске',()=>{
  const life=display(),p={...unit(),siren:true,range:58}
  life.world={solid:()=>false}
  for(const stars of [1,3,5])for(const rain of [0,.5,1]){
    life.wanted=stars;life.rain=rain
    const radius=sightRange(life,p,life.player)
    const points=sector(life,p,radius,.9)
    assert.equal(points.length,25)
    for(const pt of points)assert.ok(Math.abs(Math.hypot(pt.x,pt.z)-radius)<1e-6)
    assert.ok(sees(life,p,{x:0,z:-radius+.15,car:{}}))
    assert.ok(!sees(life,p,{x:0,z:-radius-.15,car:{}}))
  }
  p.borrowed=true
  assert.ok(!active(p))
})
test('Сектор прерывается по стене, при повороте и подъёме пересчитывается',()=>{
  const life=display([row()]),p=unit()
  const ray=()=>sector(life,p,46,.7)
  const first=ray()
  assert.equal(first[8].z,-8)
  assert.equal(ray(),first)
  p.ground=6
  assert.equal(ray()[8].z,-46)
  p.ground=0;p.yaw=Math.PI/2
  assert.equal(ray()[8].x,46)
  p.yaw=0;p.x=26
  assert.equal(ray()[8].z,-46)
})
test('Проезд во двор и укрытие за автобусом меняют сектор, вода и машина игрока его не закрывают',()=>{
  const life=display([row({p:[-9,9,9,9,9,-9,-9,-9],holes:[[-4,4,4,4,4,-4,-4,-4]]})])
  const p=unit(),ray=()=>sector(life,p,43,.9)[8]
  assert.equal(ray().z,-4)
  life.world=display().world
  const bus={x:0,z:-15,yaw:1.55,transit:true,variant:4,ground:0}
  life.cars=[bus]
  assert.ok(ray().z< -12&&ray().z> -15)
  life.player.car=bus;life.time+=.4
  assert.equal(ray().z,-43)
  life.player.car=null;life.time+=.4
  bus.x=28
  assert.equal(ray().z,-43)
})
