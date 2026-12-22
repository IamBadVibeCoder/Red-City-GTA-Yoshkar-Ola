import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/data/world.json' with {type:'json'}
import survey from '../src/geo/semyonovka42.json' with {type:'json'}
import {World,along,dist} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {directory,search} from '../src/geo/places.js'
import {Run} from '../src/run.js'
import {Fixtures} from '../src/destruction.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'
import {semyonovkaFronts} from '../src/render/semyonovka42.js'
import {warmRooms} from '../src/venue-loader.js'

const w=new World(data),fixtures=new Fixtures(w)
const doors=w.doors.filter(d=>d.b.suburbHome==='semyonovka'&&d.theme==='residential')
const avatar={world:w,fixtures,life:{cars:[]},player:{ground:0}}
const ready=p=>{fixtures.refresh(p);trackWood(w,p)}

test('Семёновка · номера по двум корпусам, этажность, поиск и старые сохранения',()=>{
  let next=survey.first
  const places=directory(w),seen=new Set()
  for(const [id,address,levels,count,rows,first=1] of survey.profiles){
    const b=w.buildings[id]
    assert.equal(b.suburbHome,'semyonovka',address)
    assert.equal(b.addr,address)
    assert.equal(b.levels,[29677,30190].includes(id)?9:levels,address)
    assert.equal(b.h,(31*b.levels+6)/10)
    assert.deepEqual(b.p,data.buildings[id].p)
    assert.equal(b.porches.length,rows.length,address)
    for(const [j,[side,u,key,steps=count]] of rows.entries()){
      const d=w.doors[key??next++],label=address+' подъезд '+(j+first)
      assert.ok(d.b===b&&!seen.has(d),label)
      seen.add(d)
      assert.deepEqual([d.porch.i,d.porch.u,d.porch.stairNo],[side,u,j+first],label)
      assert.equal(search(places,label,d)[0]?.door?.id,d.id,label)
      if(steps)assert.equal(w.steps(d.x,d.z)?.count,steps,label)
      assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1)
      if(key!=null){
        const old=d.previousPorch
        const save={cash:5567,location:{...old},interior:{type:'residential',id:key,...old}}
        const moved=updatedEntrance(w,save)
        assert.equal(moved.cash,5567)
        assert.ok(dist(moved.interior,d)<2,label)
        if(dist(old,d)>=2)assert.ok(dist(moved.location,d)<1.17,label)
        const street={...save,interior:null}
        assert.equal(updatedEntrance(w,street),street)
      }
    }
  }
  assert.equal(doors.filter(d=>seen.has(d)).length,38)
  assert.equal(next,7880)
})

test('Семёновка · крыши, витражи и таблички у входов',()=>{
  for(const [id] of survey.profiles){
    const b=w.buildings[id]
    if(!b.internat)assert.equal(styleFor(b).med,semyonovkaFronts[id])
    for(const detail of [true,false]){
      const g=new District(w)
      building(g,b,detail)
      for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite),b.addr)
      if(detail)for(const p of b.porches){
        assert.ok(g.signs.some(a=>a[0]===(b.internat?'№ ':'ПОДЪЕЗД ')+p.stairNo),b.addr+' № '+p.stairNo)
      }
    }
  }
})

test('Через крыльцо и двор можно пройти в обе стороны до оси улицы',()=>{
  for(const d of doors){
    const tag=d.id+' '+d.b.addr
    const stair=w.steps(d.x,d.z),q=approachPath(w,d)
    assert.ok((stair||d.b.internat)&&q?.road&&!q.road.indoor,tag)
    if(stair)for(const side of [-1,1]){
      const corner=stair.at(stair.half*side,stair.depth)
      const r=w.nearest(corner.x,corner.z,15,t=>t.r.drive&&!t.r.bridge)
      if(r)assert.ok(r.d>=r.s.r.width*.5+.35,tag)
    }
    const s=q.road,end=q.path.at(-1),u=Math.max(0,Math.min(s.len,(end.x-s.a.x)*s.dx+(end.z-s.a.z)*s.dz))
    const path=[d,...q.path,along(s,u)]
    for(let i=0;i<2;i++){
      avatar.player.ground=w.floor(path[0].x,path[0].z)
      for(let j=1;j<path.length;j++){
        const a=path[j-1],b=path[j],n=Math.max(1,Math.ceil(dist(a,b)/.14))
        ready(a)
        for(let k=0;k<=n;k++){
          const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n
          assert.ok(Run.prototype.open.call(avatar,x,z),tag)
          const h=w.floor(x,z,avatar.player.ground)
          assert.ok(w.clearance(x,z,.28,h)-h>1.85,tag)
          avatar.player.ground=h
        }
      }
      path.reverse()
    }
  }
})

test('Все жилые входы открываются и выпускают игрока на улицу',async()=>{
  await warmRooms()
  const games=[false,true].map(mobile=>{
    const game=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    game.load(true)
    return game
  })
  for(const d of doors){
    const g=games[d.id%2],tag=d.id+' '+d.b.addr
    trackWood(w,d)
    assert.ok(g.travel({x:d.x,z:d.z}),tag)
    assert.equal(g.interaction?.[2]?.id,d.id,tag)
    g.action()
    assert.equal(g.door?.id,d.id,tag)
    assert.equal(g.room.home.levels,d.b.levels,tag)
    g.leave()
    assert.ok(dist(g.player,d)<2.13,tag)
  }
})
