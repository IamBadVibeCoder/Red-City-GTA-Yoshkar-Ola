import {edge} from '../src/geo/blocks.js'
import {cappedHeight} from '../src/geo/foundation49.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {applyHomes41} from '../src/geo/homes41.js'
import {approachPath,clearPath} from '../src/geo/walk.js'
import {residence} from '../src/indoors/landing.js'
import {styleFor} from '../src/render/district.js'
import {District,building} from '../src/render/buildings.js'
import data from '../public/data/world.json' with {type:'json'}
import survey from '../src/geo/homes41.json' with {type:'json'}

const w=new World(data)
const protectedIds=new Set([1349,448,463,465,466,29756,29757,29758])

test('Housing facts stay on the original footprints and preserve manual courtyards',()=>{
  assert.equal(survey.source,data.sourceSha256)
  let previous=-1,counts=0
  for(const [id,address,original,levels,structure,porches,year] of survey.homes){
    const b=w.buildings[id],raw=data.buildings[id]
    assert.ok(id>previous&&!protectedIds.has(id),address)
    previous=id
    assert.equal(b.id,id)
    assert.equal(b.addr,address)
    assert.equal(raw.addr,address)
    assert.equal(b.levels,levels)
    if(id===520){
      // A boundary inside a joined block moved to the first stair bay.
      assert.deepEqual([...b.p.slice(0,16),...b.p.slice(22)],raw.p)
      assert.deepEqual(w.buildings[519].p.slice(4),[...b.p.slice(18,20),...b.p.slice(16,18)])
      assert.deepEqual(b.p.slice(20,22),data.buildings[519].p.slice(4,6))
    }else if(id===519)assert.deepEqual(b.p.slice(0,4),raw.p.slice(0,4))
    else if(id===635){
      assert.deepEqual(b.p,[-72.55,939,...raw.p.slice(2,6),-140.85,842.3])
      for(const i of [0,6])assert.ok(Math.hypot(b.p[i]-raw.p[i],b.p[i+1]-raw.p[i+1])<1.91)
    }else if(id===499){
      // The centre stair on Bitvy 24 is set on a five-metre chamfer.
      assert.equal(address,'улица Героев Сталинградской Битвы, 24')
      assert.deepEqual(raw.p.slice(6,8),[3449.1,754.7])
      assert.deepEqual(b.p,[...raw.p.slice(0,6),3449.718482062029,749.7383994579423,
        3444.137738082927,754.0868469470283,...raw.p.slice(8)],address)
    }else if(id===7870){
      // Lebedeva 43. The two inner returns face the diagonal stairwells.
      assert.equal(address,'улица Лебедева, 43')
      assert.deepEqual(raw.p.slice(2,6),[3538,1300,3587.2,1306.5])
      assert.deepEqual(b.p,[...raw.p.slice(0,2),3544.2159875494103,1300.8212178673002,
        3580.022368443743,1305.5517356683806,...raw.p.slice(6)],address)
    }else if(id===299){
      // Uraeva 9A. Only the two vertices of the loggia line move.
      assert.equal(address,'бульвар Ураева, 9А')
      assert.deepEqual(raw.p.slice(2,6),[2235,-525.1,2267.6,-513])
      assert.deepEqual(b.p.slice(0,2),raw.p.slice(0,2))
      assert.deepEqual(b.p.slice(6),raw.p.slice(6))
      const dx=raw.p[4]-raw.p[2],dz=raw.p[5]-raw.p[3],length=Math.hypot(dx,dz)
      for(const i of [2,4]){
        assert.ok(Math.abs(b.p[i]-raw.p[i]+4.4*dz/length)<1e-6)
        assert.ok(Math.abs(b.p[i+1]-raw.p[i+1]-4.4*dx/length)<1e-6)
      }
    }else if(id===970||id===973){
      // Kyrli 28 and 24 retain the five-storey slab. Only the single-storey
      // street galleries and the rear studio lobbies add ground area.
      const [main,...wings]=b.volumes
      assert.equal(address,'улица Йывана Кырли, '+(id===970?28:24))
      assert.deepEqual(main.p,raw.p)
      assert.deepEqual([b.levels,b.h,main.levels,main.h],[5,16.1,5,16.1])
      const front=edge(raw.p,2),yard=edge(raw.p,0)
      const additions=id===970?[
        [yard,4.31,6.85,1.842,2.926],
        [yard,71.21,73.89,4.914,2.962],
        [front,1.125,front.length-1.11,7.872,4.039]
      ]:[[front,3.11,66.8,3.126,3.895]]
      assert.equal(wings.length,additions.length)
      assert.equal(b.p.length,raw.p.length+8*wings.length)
      const area=p=>{
        let total=0
        for(let i=0;i<p.length;i+=2){
          const j=(i+2)%p.length
          total+=(p[i]-p[0])*(p[j+1]-p[1])-(p[i+1]-p[1])*(p[j]-p[0])
        }
        return Math.abs(total)*.5
      }
      let footprint=area(raw.p)
      for(const [index,[wall,a,end,depth,height]] of additions.entries()){
        const wing=wings[index],size=(end-a)*depth
        const rect=[wall.point(a),wall.point(a,depth),wall.point(end,depth),wall.point(end)]
        assert.deepEqual(wing.p,rect.flatMap(q=>[q.x,q.z]))
        const start=b.p.findIndex((v,i)=>i%2===0&&v===wing.p[0]&&b.p[i+1]===wing.p[1])
        assert.ok(start>=0)
        assert.deepEqual(b.p.slice(start,start+8),wing.p)
        assert.deepEqual([wing.levels,wing.h],[1,height])
        assert.ok(Math.abs(area(wing.p)-size)<1e-6)
        const {x,z}=wall.point((a+end)*.5,depth*.5)
        assert.equal(w.solid(x,height-.08,z),true,address)
        assert.equal(w.solid(x,height+.23,z),false,address)
        footprint+=size
      }
      assert.ok(Math.abs(area(b.p)-footprint)<1e-6,address)
    }else assert.deepEqual(b.p,raw.p,address)
    if(year)assert.equal(b.year,year)
    if(porches){
      counts++
      assert.equal(b.surveyedPorches,porches,address)
      assert.ok(Number.isInteger(porches)&&porches>=1&&porches<=18)
    }
    if(structure){
      assert.ok(!raw.material&&!raw.structure)
      assert.equal(b.structure,structure,address)
      const style=styleFor(b)
      assert.ok(style.housing&&!style.home,address)
      if(structure==='brick')assert.ok(style.tile===0||style.tile===1,address)
      if(structure==='panel')assert.equal(style.tile,2,address)
      if(structure==='concrete')assert.equal(style.tile,6,address)
      if(structure==='wood'){
        assert.ok(style.timber)
        assert.equal(style.tile,4)
        assert.equal(style.far,70)
      }
    }
    if(original!==levels){
      assert.equal(raw.h,(original*31+6)/10)
      assert.equal(b.h,(levels*31+6)/10)
      if(id===1148){
        // The middle of 4Б's bounding rectangle lies in its open courtyard.
        // Test the actual roof plane over each wing on this sloping lot.
        assert.equal(address,'улица Яна Крастыня, 4Б')
        assert.deepEqual([b.levels,b.h,b.structure],[5,16.1,'brick'])
        assert.equal(w.solid(b.x,b.h-.1,b.z),false)
        for(const [x,z]of [[-3892,116],[-3875,148],[-3864,182],[-3890,196]]){
          const h=cappedHeight(b,x,z)
          assert.ok(Math.abs(h-b.h)<.45)
          assert.ok(w.solid(x,h-.1,z),address)
          assert.ok(!w.solid(x,h+.1,z),address)
        }
      }else{
        assert.ok(w.solid(b.x,b.h-.1,b.z),address)
        assert.ok(!w.solid(b.x,b.h+.1,b.z),address)
      }
      for(const d of b.doors)if(d.theme==='residential')assert.equal(residence(d).levels,levels)
    }
  }
  assert.ok(counts>=1000)
  for(const id of protectedIds)assert.equal(w.buildings[id].surveyedPorches,undefined)
})

test('All legacy entrances still lead to an accessible footpath and retain the saved door ID',()=>{
  let checked=0
  for(const [id,address] of survey.homes){
    const b=w.buildings[id]
    for(const d of b.doors){
      checked++
      assert.equal(d.b,b)
      assert.equal(w.doors[d.id],d)
      const at=w.layers.doors.at(d.x,d.z)
      if(d.savedAlias){
        const target=w.doors[d.previousLobby]
        assert.ok(!at.includes(d)&&at.includes(target))
        assert.ok(target.b===b&&target.porch&&!target.savedAlias)
        assert.deepEqual([d.x,d.z],[target.x,target.z])
      }else assert.ok(at.includes(d))
      const approach=approachPath(w,d)
      assert.ok(approach&&approach.path.length>=2,address+' #'+d.id)
      const clear=approach.path.every((p,i,path)=>!i||clearPath(w,path[i-1],p,.369))
      assert.ok(clear,address+' #'+d.id)
    }
  }
  assert.ok(checked>=2600)
  // Both courtyard wings now have individually located entrances.
  // Keep the previous IDs, including the library at Павленко, 58.
  for(const [id,keys,sides] of [
    [385,[3448,3449,3450,3451,8181,8182,8183,8184],[2,2,3,3,3,3,3,3]],
    [387,[3454,3455,3456,7477,8185,8186,8187,8188,8189],[1,1,1,1,1,2,2,2]]
  ]){
    const b=w.buildings[id]
    assert.equal(b.surveyedPorches,8)
    assert.deepEqual(b.doors.map(d=>d.id),keys)
    const numbered=b.porches.toSorted((a,b)=>a.stairNo-b.stairNo)
    assert.deepEqual(numbered.map(p=>p.stairNo),[1,2,3,4,5,6,7,8])
    assert.deepEqual(numbered.map(p=>p.i),sides)
  }
})

test('Changed roof heights and all new wall materials build finite near and distant meshes',()=>{
  const surfaces=new Set()
  for(const [id,address,original,levels,structure] of survey.homes){
    if(!structure&&levels===original)continue
    if(structure)surfaces.add(structure)
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,w.buildings[id],detail)
      assert.ok(g.batches.get('district')?.pos.length,address)
      for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite),address)
    }
  }
  assert.deepEqual(surfaces,new Set(['brick','panel','wood','concrete']))
})

test('Another map, changed address, surveyed height and manual geometry take precedence',()=>{
  const [id,addr,levels]=survey.homes.find(r=>r[2]!==r[3]&&r[4])
  const sample={id,addr,levels,h:(levels*31+6)/10}
  function apply(change,sourceSha256=survey.source){
    const b={...sample,...change}
    applyHomes41({sourceSha256,buildings:{[id]:b}})
    return b
  }
  assert.deepEqual(apply({},'other'),sample)
  for(const patch of [{id:id+1},{addr:'Другой дом'},{levels:17},{groundWings:[{}]},
    {parts:[{}]},{panelCourt:{}},{spans:[{}]},{shopWalks:[]}])
    assert.deepEqual(apply(patch),{...sample,...patch})
  const protectedHouse=apply({h:15.5,year:1937,material:'glass'})
  assert.equal(protectedHouse.h,15.5)
  assert.equal(protectedHouse.levels,levels)
  assert.equal(protectedHouse.year,1937)
  assert.equal(protectedHouse.structure,undefined)
})
