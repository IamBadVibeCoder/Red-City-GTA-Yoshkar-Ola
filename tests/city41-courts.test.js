import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {trackWood,forestTile} from '../src/geo/wood.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {directory,search} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {District,building} from '../src/render/buildings.js'
import {Run} from '../src/run.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const blocks=[448,463,466,465,29756,29757,29758,458,459,460,461,518,674,462,13138].map(i=>w.buildings[i])
const all=blocks.flatMap(b=>b.doors.filter(d=>d.porch))
const old=[3564,3565,3566,3605,3606,3607,3612,3613,3614,3615,3616,3617,3618,3619,2868,2869,2870,2871,2872,2873,
  3590,3591,3592,3593,3594,3595,3596,3597,3598,3599,3600,3601,3602,3603,3604,3702,3703,3704,3943,3944,3945,6137,6138,6139]

test('The twelve panel blocks and seven phases of Mirny have unique, searchable entrance numbers',()=>{
  const places=directory(w)
  assert.equal(w.doors[7623].tenants[0].source,'restobarmost')
  assert.equal(all.length,83)
  for(const [i,count] of [5,5,6,6,27,5,5,5,5,4,4,3,3].entries()){
    const b=blocks[i>4?i+2:i],doors=all.filter(d=>d.b.addr===b.addr)
    assert.equal(doors.length,count)
    for(let n=1;n<=count;n++){
      const d=doors.find(d=>d.porch.stairNo===n)
      assert.ok(d,b.addr+' № '+n)
      assert.equal(d.label,'Подъезд № '+n)
      const found=search(places,b.addr+' подъезд '+n,b)
      assert.equal(found[0]?.door?.id,d.id,b.addr+' № '+n)
      assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1)
    }
  }
})

test('All new steps are indexed, rise smoothly and stay off driveways and outside traffic',()=>{
  for(const s of w.sites.courtyardSteps){
    const p=s.at(0,s.depth*.5)
    assert.ok(w.steps(p.x,p.z)===s,'No active steps at '+p.x+', '+p.z)
  }
  for(const d of all){
    trackWood(w,d)
    const p=d.porch,s=w.steps(p.x+p.nx*.8,p.z+p.nz*.8)
    assert.ok(s&&s.porch===p)
    assert.ok(approachPath(w,d)?.road)
    if(d.b.panelCourt){
      for(const side of [-1,0,1]){
        const v=s.at(side*s.half,s.depth),r=w.nearest(v.x,v.z,18)
        assert.ok(r.d-r.s.r.width*.5>1,'Road encroaches on '+d.b.addr+' '+d.id)
      }
    }
    let h=0
    for(let i=0;i<=28;i++){
      const t=(s.depth+.4)*(1-i/28)+.375*i/28
      const a=s.at(0,t),height=w.floor(a.x,a.z,h)
      assert.ok(height>=h-.001&&height-h<.135,d.b.addr+' '+d.id)
      assert.ok(!w.blocked(a.x,a.z,.369,height))
      h=height
    }
    assert.ok(Math.abs(h-s.height)<.001)
  }
})

test('Updated lobbies follow saved indoor visits and preserve exterior, vehicle and other snapshots',()=>{
  assert.equal(all.filter(d=>d.previousPorch).length,old.length)
  for(const id of old){
    const d=w.doors[id],prior=d.previousPorch
    assert.ok(prior)
    const saved={cash:12997,location:{...prior},interior:{id,...prior,name:'Подъезд',type:'residential'}}
    const result=updatedEntrance(w,saved)
    assert.equal(result.cash,saved.cash)
    assert.ok(dist(result.interior,d)<2)
    if(dist(prior,d)>=2){
      assert.ok(dist(result.location,d)<1.17)
      assert.ok(!w.blocked(result.location.x,result.location.z,.36))
    }
    for(const delta of [{driving:{}},{transit:{}},{rail:{}},{interior:null},
      {interior:{...saved.interior,type:'cafe'}},{location:{x:9901,z:0}}]){
      const other={...saved,...delta}
      assert.ok(updatedEntrance(w,other)===other)
    }
    assert.equal(dist(saved.interior,prior),0)
  }
})

test('The 56 panel lobbies open at their numbered doorstep, including on touch',()=>{
  for(const d of all.filter(d=>d.b.panelCourt)){
    trackWood(w,d)
    const g=new Run({world:w,mobile:!!(d.id%2),settings:{quality:0,aim:true,auto:false},
      hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true)
    Object.assign(g.player,{x:d.x,z:d.z,speed:0,ground:w.floor(d.x,d.z)})
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.action()
    assert.equal(g.door?.id,d.id)
    assert.equal(g.room.home.levels,d.b.levels)
    assert.equal(g.room.home.hasLift,d.b.levels>=6)
    g.leave()
    assert.ok(dist(g.player,d)<2.13)
  }
})

test('Pavlenko and Lebedeva retain balconies, stair signs, end plates and greenery without displacing foundations',()=>{
  let trees=0,shrubs=0
  for(let i=24;i<=26;i++)for(let j=2;j<=3;j++){
    const tile=forestTile(w,i,j)
    trees+=tile.plants.filter(p=>p.site==='courtyard').length
    shrubs+=tile.gardens.length
  }
  assert.ok(trees>10&&shrubs>50,trees+' / '+shrubs)
  for(const b of blocks.filter(b=>b.panelCourt)){
    assert.deepEqual(b.p,data.buildings[b.id].p)
    for(const near of [false,true]){
      const g=new District(w)
      building(g,b,near)
      assert.ok(g.batches.get('district').pos.length)
      for(const {pos} of g.batches.values())assert.ok(pos.every(Number.isFinite))
      if(near){
        assert.equal(g.signs.filter(a=>a[0].startsWith('№ ')).length,b.doors.length)
        assert.equal(g.signs.filter(a=>a[0].startsWith(b.panelCourt.nagorny?'Лебедева':'Павленко')).length,2)
      }
    }
  }
})

import {vergeAt,vergeMesh} from '../src/geo/nagorny-bank.js'
import {matchDeck} from '../src/vehicles/deck.js'
import {vehicleEntry} from '../src/garage.js'

test('Полоса у 47А поднимается от улицы, не пересекая тротуар, ступени или проезд',()=>{
  const edge=w.sites.hillBank
  const p=edge.point(59,-5)
  trackWood(w,p)
  const height=w.floor(p.x,p.z)
  assert.ok(height>1.17&&height<1.3)
  assert.ok(w.solid(p.x,height-.1,p.z))
  assert.ok(!w.solid(p.x,height+.1,p.z))
  for(let u=0;u<=72;u+=.16)for(const d of [2.83,3.8,5.04,6.6,8.52]){
    const q=edge.point(u,d)
    assert.equal(w.floor(q.x,q.z),0)
  }
  for(const d of [-4.25,-6,-9]){
    let last=0
    for(let u=73;u>=58.46;u-=.088){
      const q=edge.point(u,d),y=w.floor(q.x,q.z,last)
      assert.ok(Math.abs(last-y)<.035)
      assert.ok(!w.blocked(q.x,q.z,.369,y),'Занят проход по откосу '+u+' '+d)
      last=y
    }
    assert.ok(last>1)
  }
  const car={...vehicleEntry('retro').shape,...edge.point(63,-6),yaw:Math.atan2(-edge.nz,-edge.nx)}
  matchDeck(w,car)
  assert.ok(car.ground>.35&&car.ground<.97&&Math.abs(car.grade)>.1)
  for(const detail of [true,false]){
    const g=new District(w)
    vergeMesh(g,detail)
    const v=g.use('lawn').pos
    assert.ok(v.length>500)
    for(let j=0;j<v.length;j+=3)assert.ok(Math.abs(vergeAt(w,v[j],v[j+2])-v[j+1]-.019)<.00001)
  }
})
