import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains} from '../src/geo/index.js'
import {climbGeometry} from '../src/geo/climb-geometry.js'
import {stage,stageAt,landingLevel} from '../src/geo/landing-stage.js'
import {arcRail,railSpans,lamps} from '../src/geo/quay.js'
import {quayLevel} from '../src/geo/quay-surface.js'
import {square} from '../src/render/patriarch-paving.js'
import banks from '../src/geo/banks.json' with {type:'json'}
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const {high,foot,half,right}=stage
const rails=({x,z},r=1.14)=>climbGeometry({world},x,z,r).filter(s=>s.embankment)
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' / '+b)

test('Ограда перед катамаранами совпадает с видимым каменным основанием и верхним поручнем с обеих сторон',()=>{
  const boxes=[]
  square({box(...args){boxes.push(args)},quad(){}},
    {sites:{square:true,fences:world.sites.fences,lamps:[],planters:[]}})
  for(const u of [-12.55,13]){
    const center=stageAt(u,high+.35)
    const [panel]=rails(center)
    assert.equal(panel.kind,'fence')
    assert.equal(panel.fixture,undefined)
    const faces=boxes.filter(([,x,y,z,w,h,depth,a])=>{
      const dx=center.x-x,dz=center.z-z
      return Math.abs(dx*Math.cos(a)+dz*Math.sin(a))<w/2&&Math.abs(dz*Math.cos(a)-dx*Math.sin(a))<depth/2
    })
    const width=Math.max(...faces.map(f=>f[6]))
    near(width,.46)
    // Measure the continuous top bar, not a decorative cap on a post.
    near(panel.top,Math.max(...faces.filter(f=>f[4]>1).map(f=>f[2]+f[5]/2)))
    for(const direction of [-1,1]){
      const point=stageAt(u,high+.35+direction*.446)
      const e=panel.edge(point.x,point.z)
      near(e.d,.446-width/2)
      near(e.nx,direction*stage.s)
      near(e.nz,-direction*stage.c)
      assert.deepEqual(rails(point,e.d-.001),[])
      assert.equal(rails(point,e.d+.001)[0],panel)
    }
  }
  assert.deepEqual(rails(stageAt(0,high)),[])
  assert.deepEqual(rails(stageAt(0,stage.back)),[])
  assert.deepEqual(rails(arcRail[10]),[])
})

test('Два боковых поручня следуют уклону лестницы. Запрос новой высоты не меняет начатый прыжок',()=>{
  for(const side of [-1,1]){
    const checks=[]
    for(const d of [foot+.58,9.3,12.65,high-1.6])for(const offset of [-.68,.68]){
      const point=stageAt(side*half+offset,d)
      const [panel]=rails(point)
      const base=landingLevel(point.x,point.z)
      near(panel.edge(point.x,point.z).d,.68-.027)
      checks.push({panel,base})
    }
    for(const {panel,base} of checks){
      near(panel.base,base)
      near(panel.top,base+.986)
    }
  }
})

test('Угловая секция площади стыкуется с правой плитой без щели, второй стены и наложения берегов',()=>{
  const tile=banks.ground['1:-1']
  const plaza=banks.trim[world.sites.square.p.slice(0,4).join('/')]
  // This strip used to intersect the original slanted rim at two different levels.
  for(let d=5.8;d<high+.66;d+=.14)for(let u=22.21;u<26.2;u+=.08){
    const {x,z}=stageAt(u,d)
    const deck=landingLevel(x,z),bank=quayLevel(x,z)
    const dry=tile.some(p=>contains(x,z,p))
    assert.equal(dry,plaza.some(p=>contains(x,z,p)))
    const water=world.wet(x,z,0)
    assert.equal(Number(dry)+Number(deck!=null)+Number(bank!=null)+Number(water),1,'u='+u+' d='+d)
    if(u<right-.53&&d<high-.26){
      assert.equal(world.blocked(x,z,.33,deck),false)
      near(world.floor(x,z),deck)
    }
  }
})

test('Литая ограда Брюгге заканчивается у моста, фонарные столбы не считаются свободными пролётами',()=>{
  for(const [index,s] of railSpans.entries()){
    const mid={x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2}
    const panel=rails(mid).find(q=>q.id==='embank_bruges_'+index)
    near(panel.top,1.154+.071/2)
    near(panel.edge(mid.x-s.dz*.51,mid.z+s.dx*.51).d,.51-.245)
  }
  const last=railSpans.at(-1)
  assert.deepEqual(rails({x:last.b.x+last.dx*1.7,z:last.b.z+last.dz*1.7}),[])
  for(const q of lamps)assert.deepEqual(rails(q),[])
})
