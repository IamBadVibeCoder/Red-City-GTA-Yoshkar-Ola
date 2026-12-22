import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {coffeeSteps,ladder,coffeeLevel} from '../src/geo/coffee-pier.js'
import {shoreExit} from '../src/swimming.js'
import {navigable} from '../src/geo/water.js'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data)
const {stairs,landing,start,end,bottom,width,half,n}=coffeeSteps
const origin=stairs.at(-1,0)

test('Бетонная лестница, поручни и мостик у Сернурского тракта остаются проходимы',()=>{
  assert.ok(w.sites.coffeePier&&w.sites.pier)
  assert.ok(w.roads[13731].coffeePier&&w.roads[13732].coffeePier)
  for(const d of [-.54,0,.54]){
    let last=0
    for(let i=0;i<224;i++){
      const u=-1+i*.047,{x,z}=stairs.at(u,d),h=w.floor(x,z)
      assert.ok(!w.blocked(x,z,.37,h))
      assert.ok(Math.abs(last-h)<.023)
      if(u>start){
        assert.ok(Math.abs(coffeeLevel(x,z,true)-h)<.083)
        assert.ok(w.blocked(x,z,.91,h,true))
      }
      last=h
    }
    assert.equal(last,bottom)
  }
  for(const k of [-1,1])for(let i=0;i<n;i++){
    const u=start+(end-start)*(i+.5)/n
    const {x,z}=stairs.at(u,k*half)
    assert.ok(w.blocked(x,z,.37,w.floor(x,z)))
    assert.ok(w.solid(x,.5,z))
    assert.ok(!w.solid(x,1.31,z))
  }
  for(const d of [-.67,-1.575,-2.36])for(let i=0;i<110;i++){
    const {x,z}=landing.at(.69+i*.05,d)
    assert.equal(w.floor(x,z),bottom)
    assert.ok(!w.wet(x,z)&&!w.blocked(x,z,.37,bottom)&&!navigable(w,x,z))
  }
})

function begin(saved){
  const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved||{explore:{location:{...origin,yaw:0},view:0}})
  return g
}
test('Переход с суши на пирс, плавание у лестницы, загрузка, возвращение на тот же берег',()=>{
  for(const side of [0,.16,-.16]){
    let g=begin(),p=g.player
    function go(q){
      g.cameraYaw=p.yaw=Math.atan2(q.x-p.x,p.z-q.z)
      for(let j=0;j<154&&dist(q,p)>.133;j++){
        const y=p.ground
        g.step(1/30,{forward:1})
        assert.ok(Math.abs(y-p.ground)<.17)
      }
      assert.ok(dist(q,p)<.134)
    }
    const path=[stairs.at(9.18,0),landing.at(2,-1.59),landing.at(ladder.u+side,-1.693)]
    path.forEach(go)
    go(landing.at(ladder.u+side,-width-5.7))
    assert.ok(p.swimming)
    const hint=shoreExit(w,p)
    assert.ok(hint&&hint.next)
    assert.ok(dist(hint.next,landing.at(ladder.u,-width))<.61)
    g.save()
    g=begin(structuredClone(g.runs))
    p=g.player
    assert.ok(p.swimming)
    path.reverse().forEach(go)
    go(origin)
    assert.ok(!p.swimming&&!p.ground&&!p.shoreHint)
  }
})
