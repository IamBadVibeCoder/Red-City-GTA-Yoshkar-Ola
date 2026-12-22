import {lermontovaBend77} from '../src/geo/pushkina77.js'
import {boulevardLanes77} from '../src/geo/chavayna77.js'
import {eshkininaWalk77} from '../src/geo/eshkinina77.js'
import {nolkaBends76} from '../src/geo/nolka-west76.js'
import {yolaBends74} from '../src/geo/forest-tale74.js'
import {shumelyovaEntries73} from '../src/geo/shumelyova73.js'
import {kyrliOutline72,narodnyOutline72} from '../src/geo/kyrli72.js'
import {sosnyBends} from '../src/geo/sosny72.js'
import {vasilyevaEntries71} from '../src/geo/vasilyeva71.js'
import {lesnayaTurn71} from '../src/geo/lesnaya71.js'
import {onarLane} from '../src/geo/onar70.js'
import {lesnayaEntries70} from '../src/geo/lesnaya70.js'
import {eastBends} from '../src/geo/lesnaya70.js'
import {schoolLane} from '../src/geo/school70.js'
import {festivalFormer,festivalHomes,festivalAliases} from '../src/geo/festival69.js'
import {stroiteleyEntries69} from '../src/geo/stroiteley69.js'
import {victoryStairs} from '../src/geo/pobedy67.js'
import {gardenJunctions,yards67} from '../src/geo/medical67.js'
import {remLanes65} from '../src/geo/remzavod65.js'
import {medicalPorches} from '../src/geo/medical65.js'
import {stroiteleyLanes68,stroiteleyWalk68} from '../src/geo/stroiteley-lanes68.js'
import {nagornyLanes67,nagornyWalk67} from '../src/geo/nagorny-lanes67.js'
import {pavlenkoBends66,walkBends66} from '../src/geo/pavlenko-lanes66.js'
import {suburbBends64,walkBends64} from '../src/geo/suburban-access64.js'
import {cherryLane64} from '../src/geo/chernyakova64.js'
import {kyrliLane} from '../src/geo/kyrli63.js'
import {baumanaPorches} from '../src/geo/pivteka63.js'
import {machineBends} from '../src/geo/engineering63.js'
import {krastynyaEntries} from '../src/geo/krastynya63.js'
import {druzhbyLanes,druzhbyEntries} from '../src/geo/druzhby62.js'
import {pressDrives,pressProfiles} from '../src/geo/press62.js'
import {boulevardEntries,boulevardLanes61} from '../src/geo/chavayna61.js'
import {eshpayaDrives} from '../src/geo/eshpaya61.js'
import {eshpayaProfiles} from '../src/geo/eshpaya61.js'
import {leninEntrances60} from '../src/geo/lenin-homes60.js'
import {volkovaEntries} from '../src/geo/volkova60.js'
import {chekhovaProfiles} from '../src/geo/chekhova60.js'
import {academyHomes} from '../src/geo/academy59.js'
import {parkEntries} from '../src/geo/park-homes59.js'
import {redArmyEntries} from '../src/geo/red-army58.js'
import {orayaProfiles} from '../src/geo/oraya58.js'
import {pervomayskayaProfiles} from '../src/geo/pervomayskaya57.js'
import {konakovaProfiles} from '../src/geo/konakova56.js'
import {voskresenskyProfiles} from '../src/geo/voskresensky56.js'
import {eastHomes55} from '../src/geo/telmana55.js'
import {sportHomes} from '../src/geo/sportivny54.js'
import {roseBends} from '../src/geo/telmana54.js'
import {zoyaHomes,zoyaDrives} from '../src/geo/zoya54.js'
import {uraevaHomes as uraeva53Homes} from '../src/geo/uraeva53.js'
import {foldHomes} from '../src/geo/folds53.js'
import {miraHomes} from '../src/geo/mira51.js'
import miraDrives from '../src/geo/mira-courts51.json' with {type:'json'}
import {bitvyHomes} from '../src/geo/bitvy50.js'
import {earlierLobbies50} from '../src/geo/kirova50.js'
import kirovaHomes from '../src/geo/kirova50.json' with {type:'json'}
import razinaDrives from '../src/geo/razina-courts49.json' with {type:'json'}
import shiryaykovoHomes from '../src/geo/shiryaykovo49.json' with {type:'json'}
import {hillsideEntries} from '../src/geo/hillside49.js'
import {uraevaEntries,formerUraevaLobby} from '../src/geo/uraeva48.js'
import municipalHomes from '../src/geo/municipality48.json' with {type:'json'}
import earlierDrives from '../src/geo/court-drives48.json' with {type:'json'}
import {earlierLobbies47} from '../src/geo/addresses47.js'
import homes47 from '../src/geo/addresses47.json' with {type:'json'}
import {wingAddresses,previousWings} from '../src/geo/wing-entries46.js'
import homes46 from '../src/geo/addresses46.json' with {type:'json'}
import laterHomes from '../src/geo/extra45.json' with {type:'json'}
import proposed from '../src/geo/sample45.json' with {type:'json'}
import liebknecht from '../src/geo/liebknecht44.json' with {type:'json'}
import michurina from '../src/geo/michurina44.json' with {type:'json'}
import {yasnayaHomes} from '../src/geo/yasnaya-homes44.js'
import {cityEntries,moreEntries,passageEntries} from '../src/geo/addresses44.js'
import petrova from '../src/geo/petrova44.json' with {type:'json'}
import stadiumHomes from '../src/geo/stadium-blocks45.json' with {type:'json'}
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,along,inside} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {fetchFrontier} from '../src/geo/frontier42.js'
import {Fixtures} from '../src/destruction.js'
import {testDrive} from '../tools/vehicles-drive.mjs'
import {sweep} from '../tools/city41/access-transit.mjs'
import {approaches,approach} from '../tools/city41/access-kuyar.mjs'
import {publicLines} from '../src/life/transit.js'
import data from '../public/data/world.json' with {type:'json'}
import sheet from '../public/data/frontier42.json' with {type:'json'}
import south from '../src/geo/aprons48.json' with {type:'json'}
import north from '../src/geo/aprons46.json' with {type:'json'}
import aprons from '../src/geo/aprons42.json' with {type:'json'}
import edgeHomes from '../src/geo/edge-homes43.json' with {type:'json'}
import medvedevo from '../src/geo/medvedevo42.json' with {type:'json'}
import semyonovka from '../src/geo/semyonovka43.json' with {type:'json'}

const w=new World(data)
const {firstNode,firstRoad,firstSegment,firstDoor,firstBuilding}=w.sites.frontier42

test('Листы Пембы и Шеклянура загружаются в той же версии, что и город',async()=>{
  assert.equal(sheet.source,data.sourceSha256)
  const got=await fetchFrontier('/data/','?v=42',async url=>{
    assert.equal(url,'/data/frontier42.json?v=42')
    return {ok:true,json:async()=>sheet}
  })
  assert.equal(got,sheet)
  await assert.rejects(fetchFrontier('/data/','',async()=>({ok:false,status:404})),/окрестности/)
  await assert.rejects(fetchFrontier('/data/','',async()=>({ok:true,json:async()=>({})})),/Повреждены/)
  assert.equal(w.rails.length,217)
  assert.deepEqual(w.rails[164].slice(-2),w.rails[197].slice(0,2))
  assert.equal(w.sites.sredina43.id-firstSegment,2535)
  assert.equal(sheet.buildings.length,613)
  assert.equal(sheet.buildings.filter(b=>b.addr).length,428)
  for(const [i,b] of sheet.buildings.entries()){
    const current=w.buildings[firstBuilding+i]
    assert.equal(current.id,firstBuilding+i)
    if(b.addr)assert.ok(current.addr)
  }
  assert.deepEqual(sheet.places.map(p=>p.name),['Пемба','Верхнее Азяково','Шеклянур','Песчаный'])
  for(const p of sheet.places){
    assert.ok(inside(p.x,p.z,w.bounds))
    assert.ok(w.near(p.x,p.z,1,'places').some(q=>q.name===p.name))
    assert.ok(w.near(p.x,p.z,330,'buildings').length)
  }
})

test('Ни один старый номер перекрёстка, участка, дома, входа или остановки не занят новыми объектами',()=>{
  const base=new World(data,{frontier:null})
  assert.equal(base.areaKm2,770.98675)
  assert.equal(base.sites.exits.length,101)
  assert.equal(base.nodes.length,firstNode)
  assert.equal(base.roads.length,firstRoad)
  assert.equal(base.segments.length,firstSegment)
  // Later survey batches can add doors in the old city after this sheet.
  assert.equal(firstBuilding,30930)
  assert.equal(firstDoor,7880)
  assert.ok(base.buildings.length>=firstBuilding&&base.doors.length>=firstDoor)
  // Three interior bends on a single service loop. Their IDs and
  // neighbours survive the adjustment to stairs 5 and garage 46.
  const courtDrives=[...earlierDrives,...razinaDrives,...miraDrives,...zoyaDrives,...roseBends,...eshpayaDrives,...pressDrives,...kyrliLane,...cherryLane64,...schoolLane,...eastBends,...onarLane,...remLanes65,...boulevardLanes61,...druzhbyLanes,...machineBends,...suburbBends64,...pavlenkoBends66,...nagornyLanes67,...stroiteleyLanes68,...sosnyBends,...nolkaBends76,...lermontovaBend77]
  const bends=new Map([
    [base.segments[6385].b.id,[-89,-1425.8,-85.12,-1424.53]],
    [base.segments[6386].b.id,[-76.2,-1457,-73.75,-1456.16]],
    [base.segments[6387].b.id,[-61.4,-1461.2,-60.31,-1464.33]]
  ])
  bends.set(base.segments[24525].b.id,[553.2,-113.6,553.38,-114.07])
  bends.set(base.segments[24526].b.id,[523.3,-125.1,522.23,-125.98])
  assert.equal(bends.size,5)
  for(const [,x,z,u,v]of courtDrives){
    const original=base.nodes.find(n=>n.x===x&&n.z===z)
    assert.ok(original)
    assert.ok(Math.hypot(u-x,v-z)<3.6)
    bends.set(original.id,[x,z,u,v])
  }
  // At Lesnaya 11 the lane lay on the pavement and lawn, well inside
  // the measured bend. Preserve all three nodes and their neighbours.
  assert.deepEqual(lesnayaTurn71.map(r=>r.slice(1)),[
    [-8596.9,352.3,-8599.81,366.94],[-8563.5,355,-8570.74,368.96],
    [-8560.9,357.8,-8568.41,371.54]
  ])
  for(const [i,[,x,z,u,v]]of lesnayaTurn71.entries()){
    const n=base.nodes[38299+i]
    assert.deepEqual([n.x,n.z],[x,z])
    assert.deepEqual(n.links.map(s=>s.id),[[40001,69525],[40001,40002],[40002,40003]][i])
    bends.set(n.id,[x,z,u,v])
  }
  // At the shop near Pobedy, the vehicle entrance is east of the
  // building. The west door keeps a separate pedestrian route.
  assert.deepEqual(yolaBends74.map(r=>r.slice(1)),[
    [-8084.4,477.1,-8060.36,478.69],[-8082.2,444.2,-8056.793,423.81],
    [-8077.4,439,-8074.38,420.32]
  ])
  for(const [i,[,x,z,u,v]]of yolaBends74.entries()){
    const n=base.nodes[23269+i]
    assert.deepEqual([n.x,n.z],[x,z])
    assert.deepEqual(n.links.map(s=>s.id),[[23732,68931,68932],[23732,23733],[23733,23734]][i])
    bends.set(n.id,[x,z,u,v])
  }
  // At Chavayna 27 the western spur originally cropped the corner.
  // Both ends keep their original network ID, degree and connections.
  assert.deepEqual(boulevardLanes77.map(r=>r.slice(1)),[
    [1201.7,217.2,1197.657,214.416],[1164.2,270.4,1162.713,269.344]
  ])
  for(const [i,[,x,z,u,v]]of boulevardLanes77.entries()){
    const n=i?base.segments[92773].b:base.segments[92773].a
    assert.deepEqual([n.x,n.z],[x,z])
    assert.deepEqual(n.links.map(s=>s.id),i?[92773]:[53720,53721,92773])
    bends.set(n.id,[x,z,u,v])
  }
  // These two junctions move outside the sand surface instead of
  // shaving a corner. Their segment identities and adjacency stay intact.
  assert.deepEqual(gardenJunctions.map(r=>r.slice(1)),[
    [4614.8,-776.2,4614.8,-788.34],[4588.5,-753.8,4589.8,-789.34]
  ])
  for(const [,x,z,u,v]of gardenJunctions){
    const original=base.nodes.find(n=>n.x===x&&n.z===z)
    assert.ok(original)
    assert.deepEqual(original.links.map(s=>s.id),original.id===31119?[32358,32359]:[32359,42119,42120])
    bends.set(original.id,[x,z,u,v])
  }
  // Shabdara and the inner turn before the south wing of No. 40.
  assert.deepEqual(base.nodes[1363].links.map(s=>s.id),[1252,1253,1584,6385])
  assert.deepEqual(base.nodes[1727].links.map(s=>s.id),[1583,1584])
  bends.set(1363,[-32,-1404.3,-30.944,-1407.29])
  bends.set(1727,[18.6,-1386,19.28,-1388.04])
  assert.equal(bends.size,7+courtDrives.length+gardenJunctions.length+lesnayaTurn71.length+yolaBends74.length+boulevardLanes77.length)
  for(const p of base.nodes){
    const q=w.nodes[p.id]
    assert.equal(q.id,p.id)
    if(bends.has(p.id)){
      assert.deepEqual([p.x,p.z,q.x,q.z],bends.get(p.id))
      if(![...courtDrives,...gardenJunctions,...yolaBends74,...boulevardLanes77].some(([,x,z])=>p.x===x&&p.z===z))assert.equal(p.links.length,p.id===1363?4:p===base.segments[24525].b||p===base.segments[24526].b?3:2)
      const links=p.links.map(s=>s.id)
      if(p===base.segments[90425].b){
        assert.deepEqual(links,[90425,90447])
        links[0]=w.sites.kirpichnaya67.tail.id
      }
      if(p.id===31119)links.push(w.sites.medicalLane.lanes[0].id)
      if(p===base.segments[39970].b)links.push(w.sites.eastAisle70.id)
      if(p===base.segments[40008].b)links.push(w.sites.mosolova71.firstSegment)
      assert.deepEqual(q.links.map(s=>s.id),links)
    }else assert.ok(p.x===q.x&&p.z===q.z)
  }
  for(const s of base.segments){
    const t=w.segments[s.id]
    if(s.id===73377||s.id===73386){
      assert.ok(Math.abs(s.len-t.len-.625)<.001)
      assert.equal(s.id===73377?t.b.id:t.a.id,s.id===73377?s.b.id:s.a.id)
      assert.equal((s.id===73377?t.a:t.b).links.length,1)
    }else if(walkBends64[s.id]||walkBends66[s.id]||nagornyWalk67[s.id]||stroiteleyWalk68[s.id]||eshkininaWalk77[s.id]||w.sites.suburb64[s.id]){
      assert.equal(t.id,s.id)
      assert.equal(t.a.id,s.a.id)
      const last=w.sites.suburb64[s.id]||w.segments.find(v=>v.walkOrigin===s.id&&v.b.id===s.b.id)
      assert.equal(last.b.id,s.b.id)
      assert.ok(!t.r.drive&&!last.r.drive)
    }else if(s.id===90905||s.id===46986||s.id===70021){
      assert.equal(t.id,s.id)
      assert.equal(t.a.id,s.a.id)
      const last=s.id===70021?w.sites.arbatApproach.west:w.segments.find(v=>v.walkOrigin===s.id&&v.b.id===s.b.id)
      assert.equal(last.b.id,s.b.id)
      assert.ok(!t.r.drive&&!last.r.drive)
    }else if(s.id===60684){
      const {main,lanes}=w.sites.nolka75
      assert.equal(t,main[1])
      assert.equal(main[0].a.id,s.a.id)
      assert.equal(main[3].b.id,s.b.id)
      for(let i=0;i<3;i++){
        assert.equal(main[i].b,main[i+1].a)
        assert.equal(main[i].b,lanes[i].a)
        assert.equal(lanes[i].b.links.length,1)
        assert.deepEqual(main[i].b.links.map(q=>q.id),[main[i].id,main[i+1].id,lanes[i].id])
      }
      assert.ok(main.every(q=>q.r===t.r&&Math.abs(q.dx-s.dx)<1e-8&&Math.abs(q.dz-s.dz)<1e-8))
      assert.ok(Math.abs(main.reduce((sum,q)=>sum+q.len,0)-s.len)<.00001)
    }else if(s.id===23720){
      const {head,tail,aisle}=w.sites.shumelyova73
      assert.equal(t,tail)
      assert.equal(head.a.id,s.a.id)
      assert.equal(t.a,head.b)
      assert.equal(t.b.id,s.b.id)
      assert.deepEqual(t.a.links.map(l=>l.id),[t.id,head.id,aisle.id])
      assert.ok(Math.abs(head.len+tail.len-s.len)<.00001)
    }else if(s.id===90425){
      const {tail,aisle}=w.sites.kirpichnaya67
      assert.equal(t.a.id,s.a.id)
      assert.equal(t.b,tail.a)
      assert.equal(tail.b.id,s.b.id)
      assert.equal(t.b.links.length,3)
      assert.ok(t.b.links.includes(aisle))
      assert.ok(Math.abs(t.len+tail.len-Math.hypot(t.a.x-tail.b.x,t.a.z-tail.b.z))<.00001)
    }else if(s.id===47326){
      const {tail,lanes}=w.sites.medicalLane
      assert.equal(t.a.id,s.a.id)
      assert.equal(t.b,tail.a)
      assert.equal(tail.b.id,s.b.id)
      assert.equal(lanes.at(-1).b,t.b)
      assert.equal(t.b.links.length,3)
      assert.ok(Math.abs(t.len+tail.len-s.len)<.00001)
    }else if(s.id===11923){
      const {lane,bend}=w.sites.kursantovDrive
      assert.equal(t.id,s.id)
      assert.equal(t.a.id,s.a.id)
      assert.equal(t.b,bend.a)
      assert.equal(bend.b,lane.a)
      assert.equal(lane.b.id,s.b.id)
      assert.ok(t.r.drive&&lane.r===t.r&&bend.r===t.r)
      assert.ok(Math.abs(t.len+lane.len+bend.len-s.len)<.9)
    }else if(s.id===87469){
      // A parking aisle now covers the east end of this old footpath.
      const west=w.sites.semLots.west
      assert.equal(t.id,s.id)
      assert.equal(west.a.id,s.a.id)
      assert.equal(west.b,t.a)
      assert.equal(t.b.id,s.b.id)
      assert.ok(west.r.drive&&!t.r.drive&&Math.abs(west.len+t.len-s.len)<.6)
    }else assert.ok(t.id===s.id&&t.a.id===s.a.id&&t.b.id===s.b.id)
  }
  for(const b of base.buildings.slice(0,firstBuilding)){
    if(b.id===299){
      const e=edge(b.p,1),a=e.point(0,4.4),c=e.point(e.length,4.4)
      assert.deepEqual(w.buildings[b.id].p,[...b.p.slice(0,2),a.x,a.z,c.x,c.z,...b.p.slice(6)])
    }else if(b.id===311){
      assert.deepEqual(b.p.slice(0,4),[-1156.6,-1908.9,-1154.4,-1994.6])
      assert.deepEqual(w.buildings[b.id].p,[-1159.6,-1908.97,-1157.4,-1994.67,...b.p.slice(4)])
    }else if(b.id===603){
      const hall=w.buildings[b.id],link=w.sites.university49.gallery
      assert.deepEqual(b.p.slice(-4),[-327.8,1357.3,-324.8,1361.1])
      assert.deepEqual(hall.p,b.p.slice(0,-4))
      assert.equal(hall.spans[0],link)
      assert.deepEqual(link.p,base.buildings[604].parts[0].p)
      assert.deepEqual([link.base,link.h],[3.1,6.94])
      assert.deepEqual(hall.spans.slice(1),b.spans.slice(1))
    }else if(b.id===604){
      const canteen=w.buildings[b.id]
      assert.deepEqual(b.p.slice(4,8),[-327.2,1362.9,-330.2,1359.1])
      assert.deepEqual(canteen.p,[...b.p.slice(0,4),...b.p.slice(8)])
      assert.deepEqual([canteen.levels,canteen.h],[2,7.484])
    }else if(b.id===499){
      const e=edge(b.p,2),a=e.point(e.length-5),c=edge(b.p,3).point(5)
      assert.deepEqual(w.buildings[b.id].p,[...b.p.slice(0,6),a.x,a.z,c.x,c.z,...b.p.slice(8)])
    }else if(b.id===7870){
      const e=edge(b.p,1),a=e.point(6.27),c=e.point(e.length-7.24)
      assert.deepEqual(w.buildings[b.id].p,[...b.p.slice(0,2),a.x,a.z,c.x,c.z,...b.p.slice(6)])
    }else if(b.id===16927){
      assert.deepEqual(b.p,[-8304.3,489.7,-8304.1,484.7,-8305.2,483.3,-8308,483,-8309.6,484.2,-8310,489.5])
      const front=edge(b.p,4).point(1.927)
      assert.deepEqual(w.buildings[b.id].p,b.p.map((v,i)=>v-(i%2?front.z-482.59:front.x+8312.65)))
    }else if(b.id===29947){
      const e=edge(b.p,3),v=(u,h=0)=>{const p=e.point(u,h);return [p.x,p.z]}
      const portal=[...v(30.92),...v(30.92,-3.27),...v(38.16,-3.27),...v(38.16)]
      assert.deepEqual(w.buildings[b.id].p,[...b.p,...portal])
      assert.deepEqual(w.buildings[b.id].spans[0].p,portal)
    }else if(b.id===29712||b.id===30825){
      const e=edge(b.p,1)
      const [x,y,t]=b.id===29712?[1.6,63.95,15.97]:[0,e.length,22.735]
      const points=[e.point(x,-t),e.point(x),e.point(y),e.point(y,-t)]
      assert.deepEqual(w.buildings[b.id].p,points.flatMap(({x,z})=>[x,z]))
    }else if(b.id===29728||b.id===29729){
      const insert=b.id===29728?[-1592.745,-206.839,-1590.351,-206.36]:[-1592.87,-198.79]
      assert.deepEqual(w.buildings[b.id].p,[...b.p.slice(0,4),...insert,...b.p.slice(6)])
      if(b.id===29728)assert.equal(w.buildings[b.id].spans[0].base,3.8)
    }else if(b.id===29885){
      assert.deepEqual(w.buildings[b.id].p,[...b.p.slice(0,-4),206.2,-1456.4,(206.2+212)/2,(-1456.4-1454.2)/2])
    }else if(b.id===29886){
      assert.deepEqual(w.buildings[b.id].p,[210,-1448.8,(210+204.3)/2,(-1448.8-1451)/2,...b.p.slice(4)])
    }else if(b.id===21043){
      const l=edge(b.p,0),a=l.point(l.length+6.1),c=edge(b.p,2).point(-6.1)
      assert.deepEqual(w.buildings[b.id].p,[...b.p.slice(0,2),a.x,a.z,c.x,c.z,...b.p.slice(6)])
    }else if(b.id===20427){
      assert.deepEqual(w.buildings[b.id].p,[...b.p.slice(0,4),-7929.22,291.84,-7931.92,332.04])
    }else if(b.id===10378){
      assert.deepEqual(w.buildings[b.id].p,[...b.p.slice(0,4),-7931.92,332.04,-7932.93,349.83])
    }else if(b.id===23088){
      const a=edge(b.p,2).point(15.06),c=edge(b.p,3).point(4.47)
      assert.deepEqual(w.buildings[b.id].p,[...b.p.slice(0,6),a.x,a.z,c.x,c.z])
    }else if(b.id===23208||b.id===29918){
      const north=b.id===23208
      assert.deepEqual(b.p,north?[-8474,721.1,-8453.7,714,-8476.3,649.3,-8496.6,656.3]:
        [-8483.3,896.3,-8467.6,890.6,-8493.9,818.9,-8509.5,824.5])
      const front=edge(b.p,1),back=edge(b.p,3),cut=north?0:15.23,depth=north?4.15:1.76
      const a=back.point(back.length-cut),c=front.point(cut,-depth),f=front.point(front.length,-depth)
      assert.deepEqual(w.buildings[b.id].p,[a.x,a.z,c.x,c.z,f.x,f.z,...b.p.slice(6)])
    }else if(b.id===10412){
      const a=edge(b.p,3).point(2.81)
      assert.deepEqual(b.p,[-8048.1,251.3,-8047.3,235.5,-8057.2,235,-8058,250.8])
      assert.deepEqual(w.buildings[b.id].p,b.p.map((q,i)=>q+(i%2?245.1-a.z:-8059.51-a.x)))
    }else if(b.id===13272){
      const p=edge(b.p,3).point(25.98)
      assert.deepEqual(b.p,[-8077.9,305.3,-8076.7,287.3,-8048.8,289.3,-8048.3,281.9,-8081.7,279.6,-8083.5,304.9])
      assert.deepEqual(w.buildings[b.id].p,[-8063.11,305.27,-8062.06,289.48,-8048.8,290.37,...b.p.slice(6,8),p.x,p.z,-8075.93,304.39])
    }else if(b.id===166){
      const wall=edge(b.p,4),west=edge(b.p,6)
      const points=[wall.point(22.48),wall.point(22.48,-2.98),wall.point(29.59,-2.98),
        wall.point(29.59),wall.point(50.61),west.point(14.55)]
      assert.deepEqual(w.buildings[b.id].p,[...b.p.slice(0,10),...points.flatMap(({x,z})=>[x,z]),...b.p.slice(-2)])
    }else if(b.id===29919){
      assert.deepEqual(w.buildings[b.id].p,b.p.map((q,i)=>q+(i%2?-8.82:.84)))
    }else if(b.id===29652){
      assert.deepEqual(b.p,[4646.1,-674.8,4647.9,-699.5,4630.8,-700.7,4629,-676.1])
      assert.deepEqual(w.buildings[b.id].p,b.p.map((q,i)=>q+(i%2?4.26:-.43)))
    }else if(b.id===635){
      assert.deepEqual(w.buildings[b.id].p,[-72.55,939,...b.p.slice(2,6),-140.85,842.3])
    }else if(b.id===973)assert.deepEqual(w.buildings[b.id].p,narodnyOutline72(b.p))
    else if(b.id===970)assert.deepEqual(w.buildings[b.id].p,kyrliOutline72(b.p))
    else if(b.id===13157){
      assert.deepEqual(b.p,[-5529.1,-258.9,-5513.8,-260.6,-5519.1,-309,-5534.3,-307.4])
      assert.deepEqual(w.buildings[b.id].p,[-5543.688,-258.877,-5528.359,-260.472,-5533.424,-308.911,-5548.741,-307.329])
    }else if(b.id===21050){
      assert.deepEqual(b.p,[-5529.9,-245.6,-5508.5,-248,-5510.6,-267.2,-5514.5,-266.8,-5513.8,-260.6,-5531.3,-258.7])
      const p=w.buildings[13157].p,e=edge(p,0)
      const a=e.point(-1.707,13.246),c=e.point(25.269,13.246),f=e.point(25.269,-6.471)
      const r=edge(p,1).point(6.471),l=e.point(-1.707)
      assert.deepEqual(w.buildings[b.id].p,[a.x,a.z,c.x,c.z,f.x,f.z,r.x,r.z,p[2],p[3],l.x,l.z])
    }else assert.deepEqual(w.buildings[b.id].p,b.p)
  }
  // The disabled sheet also disables later survey batches to avoid
  // assigning their new IDs to unoccupied slots. Verify both positions
  // for every existing entrance moved by a later survey.
  const moved=new Map()
  for(const [id,,,,rows] of [...medvedevo.profiles,...semyonovka.profiles,...edgeHomes.profiles,...edgeHomes.polevaya.profiles,...petrova.profiles,...yasnayaHomes.profiles]){
    for(const [i,t,key] of rows)if(key!==null)
      moved.set(key,edge(base.buildings[id].p,i).point(t,.956))
  }
  assert.equal(moved.size,205)
  const priorCount=moved.size
  for(const [id,,,,rows] of [...liebknecht.profiles,...michurina.profiles]){
    for(const [i,t,key] of rows)if(key!==null)
      moved.set(key,edge(base.buildings[id].p,i).point(t,.956))
  }
  assert.equal(moved.size-priorCount,109)
  const beforeAddresses=moved.size
  for(const [id,,,,rows] of cityEntries.profiles){
    for(const [i,t,key] of rows)if(key!==null)
      moved.set(key,edge(base.buildings[id].p,i).point(t,.956))
  }
  assert.equal(moved.size-beforeAddresses,16)
  const beforeNext=moved.size
  for(const [id,,,,rows] of [...moreEntries.profiles,...passageEntries.profiles]){
    for(const [i,t,key] of rows)if(key!==null)
      moved.set(key,edge(base.buildings[id].p,i).point(t,.956))
  }
  assert.equal(moved.size-beforeNext,38)
  for(const [id,i,first,positions] of [
    [402,5,3479,[13.07]],[402,6,3480,[15.65,41.29,66.43,91.74,116.7]],
    [519,3,3705,[21,43,66.04,87.85,109.85].map(u=>u-9.62)],[520,7,3710,[5.67]],
    [557,2,3775,[9.43,35.44,61.44,86.22,111]]
  ])for(const [j,u] of positions.entries())moved.set(first+j,edge(w.buildings[id].p,i).point(u,.956))
  // Two shops mapped on the residential entrance wall are now located
  // in the attached single-storey building across the pedestrian arch.
  const previousCount=moved.size
  for(const [id,,,,rows]of proposed.profiles)for(const[i,t,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(t,.956))
  assert.equal(moved.size-previousCount,196)
  const beforeStadium=moved.size
  for(const [id,,,,rows] of stadiumHomes.profiles)for(const [i,t,key] of rows)
    if(key!==null)moved.set(key,edge(base.buildings[id].p,i).point(t,.956))
  assert.equal(moved.size-beforeStadium,67)
  const beforeLater=moved.size
  for(const [id,,,,rows]of laterHomes.profiles)for(const[i,t,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(t,.956))
  assert.equal(moved.size-beforeLater,27)
  const beforeHouses46=moved.size
  for(const [id,,,,rows]of homes46.profiles)for(const[i,t,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(t,.956))
  assert.equal(moved.size-beforeHouses46,160)
  const beforeWings=moved.size
  for(const [id,,,,rows]of wingAddresses)for(const[i,t,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(t,.956))
  assert.equal(moved.size-beforeWings,23)
  const beforeHomes47=moved.size
  for(const [id,,,,rows]of homes47.profiles)for(const[i,t,key,,origin]of rows)
    if(key!==null&&origin!=='osm')moved.set(key,edge(w.buildings[id].p,i).point(t,.956))
  assert.equal(moved.size-beforeHomes47,47)
  const beforeMunicipal=moved.size
  for(const [id,,,,rows]of municipalHomes.profiles)for(const[i,t,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(t,.956))
  assert.equal(moved.size-beforeMunicipal,116)
  const oldLobby=new Map([...previousWings,...earlierLobbies47,...earlierLobbies50].map(row=>[row[0],row]))
  for(const [id,i,u] of [[7413,7,5.13],[7414,3,36.08],[7415,3,6.59]])
    moved.set(id,edge(base.buildings[30692].p,i).point(u,.956))
  const beforeUraeva=moved.size
  for(const [id,,,,rows]of uraevaEntries)for(const[i,u,key]of rows)
    moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeUraeva,14)
  oldLobby.set(formerUraevaLobby[0],formerUraevaLobby)
  const beforeHillside=moved.size
  for(const [id,,,,rows]of hillsideEntries)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeHillside,6)
  const beforeRazina=moved.size
  for(const [id,,,,rows]of shiryaykovoHomes.profiles)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeRazina,32)
  const beforeKirova=moved.size
  for(const [id,,,,rows]of kirovaHomes.profiles)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeKirova,77)
  const beforeBitvy=moved.size
  for(const [id,,,,rows]of bitvyHomes)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeBitvy,51)
  moved.set(5576,edge(w.buildings[6489].p,0).point(15.57,.956))
  const beforeFolds=moved.size
  for(const [id,,,,rows]of foldHomes)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeFolds,44)
  const beforeOraya58=moved.size
  for(const [id,,,,rows]of orayaProfiles)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeOraya58,15)
  const beforeKonakova56=moved.size
  for(const [id,,,,rows]of konakovaProfiles)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeKonakova56,5)
  const beforeEast55=moved.size
  for(const [id,,,,rows]of eastHomes55)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeEast55,7)
  const beforeZoya=moved.size
  for(const [id,,,,rows]of zoyaHomes)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeZoya,17)
  const beforeMira=moved.size
  for(const [id,,,,rows]of miraHomes)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeMira,10)
  const beforeUraeva53=moved.size
  for(const [id,,,,rows]of uraeva53Homes)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeUraeva53,5)
  const beforeSport54=moved.size
  for(const [id,,,,rows]of sportHomes)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeSport54,18)
  const beforeVoskresensky=moved.size
  for(const [id,,,,rows]of voskresenskyProfiles)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeVoskresensky,9)
  const beforeFirstMay=moved.size
  for(const [id,,,,rows]of pervomayskayaProfiles)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeFirstMay,8)
  const beforeRedArmy=moved.size
  for(const [id,,,,rows]of redArmyEntries)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeRedArmy,20)
  moved.set(5715,edge(w.buildings[7908].p,0).point(4.48,.956))
  moved.set(5716,edge(w.buildings[7908].p,2).point(4.46,.956))
  const beforePark=moved.size
  for(const [id,,,,rows]of parkEntries)for(const[i,u,key]of rows)
    moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforePark,8)
  const beforeAcademy=moved.size
  for(const [id,,,,rows]of academyHomes)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeAcademy,6)
  const beforeChekhova=moved.size
  for(const [id,,,,doors]of chekhovaProfiles)for(const [i,u,key]of doors)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeChekhova,7)
  const beforeVolkova=moved.size
  for(const [id,,,,rows]of volkovaEntries)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeVolkova,13)
  const beforeLenin60=moved.size
  for(const [id,,,,rows]of leninEntrances60)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeLenin60,10)
  moved.set(2876,edge(w.buildings[14].p,23).point(9.57,.956))
  const beforeEshpaya=moved.size
  for(const [id,,,,doors]of eshpayaProfiles)for(const [i,u,key]of doors)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeEshpaya,13)
  const beforeBoulevard61=moved.size
  for(const [id,,,,rows]of boulevardEntries)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeBoulevard61,7)
  const beforePress=moved.size
  for(const [id,,,,doors]of pressProfiles)for(const [i,u,key]of doors)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforePress,11)
  const beforeDruzhby=moved.size
  for(const [id,,,,rows]of druzhbyEntries)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeDruzhby,4)
  const beforeKrastynya=moved.size
  for(const [id,,,,doors]of krastynyaEntries)if(id!==1148)for(const [i,u,key]of doors)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeKrastynya,17)
  const beforeBaumana=moved.size
  for(const [i,u,key] of baumanaPorches)
    if(key!==null)moved.set(key,edge(w.buildings[29655].p,i).point(u,.956))
  assert.equal(moved.size-beforeBaumana,4)
  moved.set(6483,edge(w.buildings[14141].p,1).point(17.79,.956))
  moved.set(6484,edge(w.buildings[14141].p,1).point(45.4,.956))
  for(const [i,u,key] of medicalPorches)moved.set(key,edge(w.buildings[29860].p,i).point(u,.956))
  for(const [j,[i,u]] of [[3,4.92],[5,10.39],[5,24.25],[5,37.66],[5,53.79],[7,6.17],[9,1.71]].entries())
    moved.set(2533+j,edge(w.buildings[27].p,i).point(u,.956))
  const beforeMedical67=moved.size
  for(const [id,,,,rows]of yards67)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeMedical67,12)
  for(const [i,u,key] of victoryStairs)if(key!==null)
    moved.set(key,edge(w.buildings[23209].p,i).point(u,.956))
  for(const key of [5082,5083])moved.set(key,edge(w.buildings[2203].p,0).point(7.47,.956))
  const beforeLesnaya=moved.size
  for(const [id,entries]of [
    [23208,[[6731,16.63],[6732,43.85],[6733,43.85]]],
    [29918,[[7148,39.08-15.23],[7149,39.08-15.23],[7150,66.63-15.23]]]
  ])for(const [key,u]of entries)moved.set(key,edge(w.buildings[id].p,1).point(u,.956))
  assert.equal(moved.size-beforeLesnaya,6)
  assert.deepEqual(w.sites.lesnaya69.aliases.map(q=>q.id),[6733,7148])
  const beforeStroiteley=moved.size
  for(const [id,,,,rows]of stroiteleyEntries69)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeStroiteley,17)
  const beforeShumelyova=moved.size
  for(const [id,,,,rows]of shumelyovaEntries73)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeShumelyova,9)
  const beforeVasil=moved.size
  for(const [id,,,,rows]of vasilyevaEntries71)for(const[i,u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  assert.equal(moved.size-beforeVasil,4)
  for(const row of festivalFormer)oldLobby.set(row[0],row)
  const beforeFestival=moved.size
  for(const [id,,,rows]of festivalHomes)for(const[i,u,key]of rows)
    if(key!=null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  for(const [alias,id]of festivalAliases)moved.set(alias,moved.get(id))
  assert.equal(moved.size-beforeFestival,20)
  for(const [id,,i,rows]of lesnayaEntries70)for(const [u,key]of rows)
    if(key!==null)moved.set(key,edge(w.buildings[id].p,i).point(u,.956))
  const beforeHomes70=moved.size
  for(const [key,u]of [[4449,18.01],[4451,45.61],[4452,74.89]])moved.set(key,edge(w.buildings[1018].p,3).point(u,.956))
  moved.set(4450,moved.get(4451))
  for(const [key,u]of [[4371,4.59],[4372,36.64],[4373,64.8]])moved.set(key,edge(w.buildings[975].p,2).point(u,.956))
  assert.equal(moved.size-beforeHomes70,7)
  for(const [key,i,u]of [[7618,18,1.743],[6987,19,7.23],[7619,23,8.32]])
    moved.set(key,edge(w.buildings[29711].p,i).point(u,.956))
  moved.set(5905,edge(w.buildings[10508].p,2).point(11.25,.956))
  moved.set(5904,edge(w.buildings[10508].p,2).point(36.35,.956))
  moved.set(4432,edge(base.buildings[1010].p,0).point(6.74,.956))
  for(const [key,u]of [[4368,7.22],[4369,26.54],[4370,67.43]])moved.set(key,edge(base.buildings[973].p,0).point(u,.956))
  for(const [key,u]of [[3179,8.08],[3178,46.18],[3177,66.05]])moved.set(key,edge(base.buildings[254].p,0).point(u,.956))
  for(const [key,u]of [[4360,12.46],[4361,32.34],[4362,67.14]])moved.set(key,edge(kyrliOutline72(base.buildings[970].p),4).point(u-6.85,.956))
  for(const [id,i,rows]of [
    [1175,3,[[4792,7.57],[4793,37.97],[4794,51.79],[4795,81.63]]],
    [1014,1,[[4438,9.45],[4439,45.94],[4440,65.19]]],
    [1110,1,[[4638,12.13],[4639,39.74],[4640,53.52],[4641,82.83]]]
  ])for(const [key,u]of rows)moved.set(key,edge(base.buildings[id].p,i).point(u,.956))
  for(const [key,id,i,u]of [[5348,5714,0,11.261],[5354,5720,0,10.26],[5355,5720,4,2.395],[4230,873,0,20.82],[4232,873,0,50.619]])
    moved.set(key,edge(base.buildings[id].p,i).point(u,.956))
  moved.set(4231,moved.get(4230))
  for(const [id,u] of [[6878,18.116],[6879,47.516]])moved.set(id,edge(base.buildings[28832].p,1).point(u,.956))
  for(const [id,i,rows]of [[23571,6,[[6771,13.65],[6772,38.95],[6773,64.23]]],[23572,5,[[6774,9.33]]]])
    for(const [key,u]of rows)moved.set(key,edge(base.buildings[id].p,i).point(u,.956))
  for(const [key,u]of [[5563,10.284],[5564,38.545]])moved.set(key,edge(base.buildings[6313].p,3).point(u,.956))
  for(const [id,u] of [[6962,9.064],[6963,28.426]])moved.set(id,edge(base.buildings[29685].p,4).point(u,.956))
  for(const [id,u] of [[6148,37.742],[6149,7.31]])moved.set(id,edge(w.buildings[13157].p,3).point(u,.956))
  for(const [id,i,rows]of [[23567,4,[[6763,9.20],[6764,28.56]]],[23577,5,[[6779,22.74]]],
    [529,2,[[3728,13.02],[3729,35.34]]],[23576,0,[[6777,14.42],[6776,37.78],[6775,60.29]]]])
    for(const [key,u]of rows)moved.set(key,edge(base.buildings[id].p,i).point(u,.956))
  moved.set(6778,moved.get(6779))
  const shops=new Map([
    [794,[3674,0,21.64]],
    [1163,[8288,2,23.573]],[1164,[8288,2,45.974]],
    [1161,[21052,0,11.771]],[1872,[21050,1,2.733]],[7523,[29685,0,8.164]],
    [1604,[13302,3,1.993]],[1605,[13302,8,2.079]],
    [2412,[30242,4,2.273]],[2413,[30242,8,2.146]],[2414,[30242,2,1.995]],
    [1955,[23574,4,35.35]],[1956,[23575,2,35.56]],[1957,[23575,2,16.64]],
    [467,[868,11,35.356]],
    [1958,[23583,4,11.04]],[1959,[23582,1,18.61]],[1960,[23582,1,6.28]],
    [52,[85,0,6.176]],[1938,[23225,3,22.657]],[1651,[13555,1,21.13]],
    [159,[252,1,5.11]],
    [1350,[10585,8,33.419]],[559,[1128,1,10.332]],
    [564,[19554,4,5.874]],
    [1321,[10507,2,19.53]],[1322,[10507,1,2.77]],
    [1324,[10512,8,24.241]],[1325,[10512,8,19.259]],[7498,[10512,8,38.797]],
    [1351,[10585,6,13.859]],[1778,[19555,6,38.671]],[1403,[11778,1,31.299]],
    [516,[973,4,48.14]],[160,[254,2,40.58]],
    [1374,[w.sites.kyrli72.flower.id,0,1.365]],
    [514,[970,12,32.815]],[7517,[970,12,35.555]],[515,[970,2,1.27]],
    [1494,[12786,1,5.726]],[1495,[12786,2,8.398]],
    [732,[3079,6,6.87]],[1124,[8016,1,5.65]],[2055,[29652,1,15.12]],
    [7488,[w.sites.ruemSchool70.wing.id,1,edge(w.sites.ruemSchool70.wing.p,1).length/2]],
    [547,[w.sites.stroiteley70.kiosk.id,0,2.95]],
    [549,[1088,3,5.225]],[7504,[1088,3,39.46]],
    [1496,[12789,3,23.036]],[1497,[12789,2,7.62]],
    [1371,[10782,0,30.98]],[1373,[10782,2,28.99]],[1915,[23154,2,64.628]],[1946,[23532,0,5.412]],
    [1752,[19326,1,7.47]],
    [2048,[29580,6,2.532]],[2049,[29580,6,8.68]],[2051,[29580,5,18.03]],
    [2393,[30184,6,43.76]],[2394,[30184,6,21.896]],[1578,[13239,2,87.46]],
    [7656,[29876,1,9.94]],
    [1293,[10412,3,2.81]],
    [617,[1281,0,67.48]],
    [878,[5710,3,61.66]],
    [7499,[13272,4,8.61]],
    [208,[359,0,18.95]],[209,[359,0,50.57]],[210,[359,3,6.52]],[1601,[13276,2,5.33]],
    [7455,[11014,10,2.12]],
    [2180,[29860,3,90.36]],[7518,[29860,3,29.738]],
    [2365,[30099,0,4.34]],[2366,[30099,0,8.98]],
    [2188,[29874,1,10.42]],[7481,[29874,2,16.58]],
    [1690,[14141,5,5.46]],[1691,[14141,5,66.2]],
    [2149,[29812,5,2.31]],[2150,[29812,0,27.51]],[2151,[29812,5,38.66]],[7525,[29812,0,38.34]],
    [1998,[26932,0,36]],[1973,[23715,3,46.02]],
    [695,[2843,1,50.7]],[697,[2843,1,56.66]],[698,[2843,1,64.3]],
    [2057,[29655,0,12.61]],[2058,[29655,7,62.22]],[2059,[29655,0,46.83]],[7515,[29655,7,44.49]],
    [980,[6237,2,116.58]],[1139,[8049,3,15.83]],[1895,[22122,0,4.71]],[1026,[6339,4,1.947]],
    [1022,[6324,8,2.978]],[1023,[6324,7,10.92]],[1024,[6324,8,37.83]],[1025,[6339,3,4.708]],
    [122,[157,1,3.8]],[98,[130,2,44.4]],[2050,[29580,5,66.31]],
    [1916,[23162,5,21.3]],[1917,[23162,5,10.49]],[1918,[23162,5,15.9]],[1919,[23162,5,33.9]],
    [1515,[12883,4,1.477]],[1519,[12883,4,6.884]],[1517,[12883,4,11.99]],[1965,[23670,7,25.555]],
    [1341,[10558,2,10.668]],[1342,[10558,2,16.371]],[1340,[10558,2,23.243]],[1343,[10558,3,9.931]],[7557,[10558,2,30.47]],
    [365,[717,3,13.1]],[366,[717,0,28.03]],[367,[717,0,56.28]],
    [1773,[19536,0,41.87]],[397,[779,3,39.69]],
    [434,[812,23,2.38]],
    [102,[136,0,40.95]],
    [907,[5833,3,7.035]],[7494,[5833,3,21.19]],
    [1103,[7948,7,13.34]],[1104,[7948,7,22.03]],[1105,[7948,8,3.41]],[1106,[7948,7,3.66]],
    [2128,[29782,7,18.67]],[2129,[29782,7,37.51]],
    [432,[810,3,19.67]],[378,[736,7,2.83]],
    [2358,[30091,2,52.75]],[2359,[30091,2,26.56]],[2360,[30091,1,10.11]],[2362,[30091,2,60.13]],
    [344,[695,6,86.48]],[345,[695,6,48.64]],[346,[695,6,67.79]],[347,[695,6,42.39]],
    [1156,[8251,2,15.12]],
    [2268,[29937,9,11.93]],
    [928,[5972,3,8.44]],[1316,[10498,6,15.93]],
    [799,[3928,3,3.84]],
    [2114,[29761,21,2.51]],[2115,[29762,24,7.77]],
    [150,[228,3,22.94]],[2395,[30188,0,23.29]],[2397,[30188,5,27]],[2398,[30188,5,9.43]],[2399,[30188,1,18.37]],
    [145,[218,3,20.49]],[7505,[218,3,31.18]],[293,[565,2,10.27]],
    [295,[578,1,25.22]],[259,[476,14,18.31]],
    [2105,[29756,7,10.64]],[2106,[29756,6,93.19]],
    [987,[6253,1,16.58]],[988,[6253,0,11.38]],[989,[6253,0,22.58]],
    [2027,[28932,2,20.64]],
    [7482,[857,3,23.62]],[7658,[857,3,12.91]],
    [323,[659,9,6.51]],[324,[659,9,31.43]],[2061,[29657,6,41.59]],
    [2062,[29657,6,52.7]],[2063,[29658,6,30.61]],
    [528,[1020,7,17.97]],[529,[1020,0,23.2]],[531,[1020,7,77.45]],
    [2319,[29993,2,7.44]],[2320,[29993,2,2.41]],[7496,[29993,0,2.12]],
    [7547,[29993,0,6.97]],[2065,[29659,2,38.17]],
    [1199,[8674,8,44.7]],[2047,[29579,1,40.92]],[2452,[30692,13,73.27]],
    [2456,[30692,13,68.79]],[7412,[30692,13,6.69]],[7416,[30692,13,96.7]],
    [35,[65,8,7.86]],[623,[1292,2,53.24]],[957,[6156,0,5.47]],[1287,[10228,8,18.55]],
    [1314,[10498,1,26.2]],[792,[3409,0,31.23]],[601,[1249,0,40.5]],
    [612,[1268,1,35.08]],[411,[19282,3,3.29]],
    [205,[354,0,21.5]],[206,[354,0,41.97]],[7451,[13115,26,22.61]],[1429,[19131,27,3.575]],[7513,[19131,25,2.053]],
    [2363,[30096,3,1.836]],
    [1419,[11967,4,3.01]],
    [128,[166,6,2.61]],[129,[166,6,5.55]],[130,[166,2,10.75]],[131,[166,8,18.86]],
    [1696,[15456,0,25.87]],[1698,[15456,0,57.51]]
  ])
  for(const d of base.doors.slice(0,firstDoor)){
    const q=w.doors[d.id]
    assert.equal(q.id,d.id)
    const shop=shops.get(d.id)
    if(d.id===3620||d.id===3622){
      assert.equal(d.b.id,467)
      assert.equal(q.b.id,468)
      assert.equal(q.previousLobby,3621)
    }else if(oldLobby.has(d.id)){
      const [,lobby,from,to]=oldLobby.get(d.id)
      assert.equal(d.b.id,from)
      assert.equal(q.b.id,to)
      assert.equal(q.previousLobby,lobby)
      assert.equal(w.doors[lobby].b.id,from)
    }else if(d.id===5922){
      assert.equal(d.b.id,10537)
      assert.equal(q.b.id,226)
      assert.equal(q.previousLobby,5921)
    }else assert.equal(q.b.id,shop?.[0]??d.b.id)
    if(d.id>=3705&&d.id<=3710){
      const front=edge(data.buildings[d.b.id].p,d.id===3710?8:3)
      const u=front.length*(d.id===3710?.5:(d.id-3704.5)/5)
      const old=front.point(u,.956)
      assert.ok(Math.hypot(q.previousPorch.x-old.x,q.previousPorch.z-old.z)<1e-8)
    }else if(moved.has(d.id))assert.deepEqual(q.previousPorch,{x:d.x,z:d.z})
    const expected=shop
      ?edge((d.id===1872||d.id===2055||d.id===547||d.id===7488||d.id===7499||d.id===1293||d.id===1374||shop[0]===973||shop[0]===970||shop[0]===166?w:base).buildings[shop[0]].p,shop[1]).point(shop[2])
      :moved.get(d.id)??d
    assert.equal(q.x,expected.x)
    assert.equal(q.z,expected.z)
  }
  for(const [i,p] of base.stops.entries()){
    const q=w.stops[i],m=[...aprons.stops,...north.stops,...south.stops].find(([x,z])=>x===p.x&&z===p.z)
    assert.deepEqual([q.x,q.z,q.name],m?m.slice(2):[p.x,p.z,p.name])
  }
})

test('Все 34 стыка общие с прежними дорогами и тропами, без старого указателя края карты',()=>{
  assert.equal(sheet.joins.length,34)
  for(const [i,j,[x,z],old] of sheet.joins){
    const r=w.roads[firstRoad+i]
    assert.deepEqual(r.p.slice(j*2,j*2+2),[x,z])
    const links=w.near(x,z,1,'segments').filter(s=>s.r===r)
    const p=links.flatMap(s=>[s.a,s.b]).find(p=>p.x===x&&p.z===z)
    assert.ok(p&&p.id<firstNode&&!p.exit,[i,j,x,z].join(' '))
    assert.ok(p.links.some(s=>s.id<firstSegment))
    assert.ok(p.links.some(s=>s.id>=firstSegment))
    for(const [id] of old)assert.ok(p.links.includes(w.segments[id]))
  }
  for(const [i] of sheet.retired)assert.equal(w.segments[i].exit,undefined)
})

test('Проезд через прежние границы, подходы к перрону и садам в обоих направлениях',()=>{
  for(const [i,j] of [[4198,94325],[31305,94325],[60592,95187],[93282,94015],[95530,94035],[94164,94035]]){
    for(const [u,v] of [[i,j],[j,i]]){
      const A=w.segments[u],B=w.segments[v]
      const a=along(A,A.len/2),b={...along(B,B.len/2),radius:5},path=w.path(a,b)
      assert.ok(path.length>2)
      const ride=testDrive(w,{a,b,path},{variant:u===i?0:2,rain:u===i?0:1,fixtures:true})
      assert.ok(ride.ok&&ride.peak===0,[u,v,ride.reason,ride.peak].join(' '))
    }
  }
})

test('Грузовой поток уходит к развороту, не заезжая в лесной тупик',()=>{
  const turn=w.segments.filter(s=>s.r.osm===184342433)
  assert.equal(turn.length,8)
  assert.ok(turn.every(s=>s.freight>=2))
  assert.ok(turn[0].a.links.some(s=>s!==turn[0]&&s.freight>=2))
  assert.ok(turn.at(-1).b.links.some(s=>s!==turn.at(-1)&&s.freight>=2))
  for(const id of [21399,21409,93957,93961]){
    assert.ok(w.segments[id].r.drive)
    assert.equal(w.segments[id].freight,0)
  }
})

test('139-П начинает перестроение до трёх сужений у Корты, Куяра и садов «Чодра»',()=>{
  const fixtures=new Fixtures(w)
  const i=publicLines.findIndex(l=>l.ref==='139-П')
  for(const [key,a,b] of [
    ['lamp_44587_24717',2792.8,2799],
    ['fence_50776_55553',6051,6059.8],
    ['fence_75818_127978',29477,29478.6]
  ]){
    const [,x,z]=key.split('_')
    fixtures.refresh({x:x/10,z:z/10})
    assert.ok(fixtures.objects.get(key)?.hp>0)
    for(const hz of [15,30,60])for(const speed of [3,11.3]){
      const report=sweep(w,[i,'139-П',key,a,b],{hz,speed,margin:.1})
      assert.ok(report.complete)
      assert.deepEqual(report.hits,[])
    }
  }
})

test('139-П дожидается освобождения переезда у Куяра обоими вагонами',()=>{
  const rows=approaches(w)
  assert.deepEqual(rows.map(p=>p.side),[1,-1])
  for(const p of rows)for(const dir of [1,-1])for(const hz of [15,60]){
    const r=approach(w,p,{dir,hz,advance:45,kmh:40,trainSpeed:21})
    assert.equal(r.collisions,0)
    assert.ok(r.passed&&r.waited>1&&r.minFront>=p.q.stop-.16)
  }
})
