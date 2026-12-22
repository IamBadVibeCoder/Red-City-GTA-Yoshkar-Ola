import {eshkininaBays77} from './eshkinina77.js'
import {chavaynaBays77,begemotBays77} from './chavayna77.js'
import {pushkinaBays77} from './pushkina77.js'
import {nolkaParking77} from './nolka-north77.js'
import {sovietBays76} from './soviet-east76.js'
import {chavaynaBays76} from './chavayna76.js'
import {nolkaParking76} from './nolka-west76.js'
import {eshkininaParking76} from './eshkinina76.js'
import {orayaParking75} from './oraya-east75.js'
import {eshkininaKerb75} from './eshkinina75.js'
import {nolkaBays75} from './nolka75.js'
import {orayaBays74} from './oraya74.js'
import {kyrliKerb74} from './kyrli74.js'
import {forestTaleBays74} from './forest-tale74.js'
import {sovietYardBays75} from './soviet-yard75.js'
import {shumelyovaBays} from './shumelyova73.js'
import {proBays72} from './proletarskaya72.js'
import {sosnyBays,sosnyTurnBays} from './sosny72.js'
import {prokhorovaParking72} from './prokhorova72.js'
import {arcadeBays71} from './arcade71.js'
import {vasilyevaLots71,stroiteleyRoadside71} from './vasilyeva71.js'
import {lesnayaParking71} from './lesnaya71.js'
import {eastBays70} from './lesnaya70.js'
import {festivalBays69} from './festival69.js'
import {stroiteleyParking69,stroiteleyKerb69} from './stroiteley69.js'
import {lesnayaParking69} from './lesnaya69.js'
import {stroiteleyBays68} from './stroiteley68.js'
import {pobedyBays67,lesnayaBays67} from './pobedy67.js'
import {kirpichnayaBays67} from './nagorny67.js'
import {ruemGround66} from './ruem-ground66.js'
import {remLots65} from './remzavod-ground65.js'
import {medicalBays} from './medical-lane65.js'
import {liebParking65} from './shawarma65.js'
import {cherryBays,cherryParallel} from './cherry-courts64.js'
import {libknekhtaBays} from './libknekhta-bays63.js'
import {druzhbyLots62} from './druzhby-lots62.js'
import {pressParking} from './press62.js'
import {westBays61} from './west-arches61.js'
import {chavaynaLots61} from './chavayna-lots61.js'
import {eshpayaParking} from './eshpaya61.js'
import {leninParking60} from './lenin-homes60.js'
import {chekhovaLots} from './chekhova60.js'
import {volkovaBays} from './komsomol59.js'
import {volkovaParking60} from './volkova-parking60.js'
import {parkParking59} from './park-parking59.js'
import {towerLots58} from './red-towers58.js'
import {redArmyParking} from './red-army-parking58.js'
import {orayaLots58} from './oraya-lots58.js'
import {firstMayParking} from './pervomayskaya-parking57.js'
import {konakovaLots57} from './konakova-lots57.js'
import {houseSquare} from './house-square56.js'
import {konakovaParking} from './konakova-parking56.js'
import {arenaParking} from './arena-stop56.js'
import {sportParking,sportGround} from './sport-courts55.js'
import {boulevardParking,boulevardKerb} from './sport-parking54.js'
import {zoyaParking} from './zoya54.js'
import {uraevaParking} from './uraeva-parking53.js'
import {miraParking} from './mira-parking51.js'
import {kirovaParking} from './kirova-parking50.js'
import {lebedevaParking} from './lebedeva-parking52.js'
import {bitvyParking} from './bitvy-parking50.js'
import {razinaParking} from './razina-parking49.js'
import {municipalParking} from './municipal-yards48.js'
import {mirnyParking,mirnyGround} from './mirny-parking48.js'
import {baumanaGround} from './baumana-court47.js'
import {stationParking,coachParking} from './station-square47.js'
import {oldYardParking,oldYardGround} from './old-yards46.js'
import {kursantovParking,kursantovCourt} from './kursantov45.js'
import {pavlenkoParking,streetSpaces} from './pavlenko44.js'
import {liebknechtParking} from './liebknecht100.js'
import {petrova12Parking} from './petrova12.js'
import {petrovaParking} from './petrova-courts44.js'
import {nurseryParking} from './yasnaya-access44.js'
import {yasnayaParking} from './yasnaya43.js'
import {semParking} from './sem-lots43.js'
import {polevayaParking,polevayaWest,shopParallel} from './polevaya43.js'
import {bayApron} from './court-aprons.js'
import {medvedevoParking} from './medvedevo-parking43.js'
import {sredinaParking} from './sredina43.js'
import {suburbParking} from './suburb-parking41.js'
import {friendshipRows} from './lenin-centre.js'
import {displayBays} from './display-bays.js'
import {tractParking} from './tract.js'
import {warehouseRows} from './grocery.js'
import {internatFrame} from "./internat.js"
import {skyWalk,skyPoint} from './sky-walk.js'
import {edge} from './blocks.js'
import bays from './parking.json' with {type:'json'}

// Paint and vehicle spawning use the same metre-scale row dimensions.
export const bayWidth=2.84,bayDepth=5.78
// At 4 Uraeva the OSM courtyard marks the aisles and play yard separately.
// The photo confirms parking, but the individual painted bays are estimated.
export const mirnyCourt={x:2631.25,z:-636.95,angle:-2.81576,id:2473}
export function courtyardAt(u,d){
  const {x,z,angle}=mirnyCourt
  const c=Math.cos(angle),s=Math.sin(angle)
  return {x:x+u*c-d*s,z:z+u*s+d*c}
}
function yardRows(world){
  const {angle,id}=mirnyCourt
  if(world.areas[id]?.p[0]!==2658.7)return []
  const list=[[-23.81,-33.5,8,0],[.62,-33.5,6,0],[25.27,-33.5,7,0],
    [44.68,6.45,5,1],[-44.65,7.94,5,-1]].map(([u,d,n,k])=>{
    const p=courtyardAt(u,d)
    return [id,p.x,p.z,angle+k*Math.PI*.5,n,true]
  })
  // Photos of the eastern courtyard show two opposing rows. The OSM
  // service centreline defines the egress. Bay positions are approximate.
  if(world.buildings[29722]?.addr==='улица Эшкинина, 2'){
    for(const [u,d,k] of [[35.8,3.36,0],[34.55,-9.85,1]]){
      const p=skyPoint(u,d)
      list.push([-29722,p.x,p.z,skyWalk.angle+k*Math.PI,6,true])
    }
  }
  // The mapped parking aisles behind Bruges 3–4 are narrow. Stagger the
  // rows around the pedestrian gates and the playground. Keep them last
  // so existing vehicle and save-game indices remain unchanged.
  if(world.buildings[23650]?.quayRow!=null){
    const a=Math.atan2(.93456,-.35582),c=Math.cos(a),s=Math.sin(a)
    for(const [u,n] of [[-5,6],[28,6],[62,6],[108,3],[155,5]]){
      const north=u<87
      const v=north?-53.589+.01435*u:-54.401+.006*u
      const yaw=a+(north?-.01435:Math.PI-.006)
      list.push([north?-23650:-23655,1308.4+c*u+s*v,-31.4+s*u-c*v,yaw,n,true])
    }
  }
  // Perpendicular bays around the lawn on Internatskaya 5A. The first
  // two banks leave a central pedestrian entrance from the stairwells.
  if(world.buildings[20248]?.waterTower){
    for(const [u,d,n,turn] of [
      [-36.791,6.246,10,0],[-13.97,6.246,5,0],
      [-54.15,21.13,5,-Math.PI/2],[-.97,21.716,7,Math.PI/2-.046]
    ]){
      const p=internatFrame.at(u,d)
      list.push([-20249,p.x,p.z,internatFrame.angle+turn,n,true])
    }
  }
  return list
}
function sixthRows(world){
  // Two short runs on the mapped asphalt lot between 118 and 118A.
  // The turning lane and the pedestrian connection bound the bay widths.
  const b=world.buildings[29836],id=1966
  if(b?.addr!=='Красноармейская улица, 118А'||world.areas[id]?.p[0]!==-2153.7)return []
  const e=edge(b.p,8),a=e.point(-27.131,4.839),c=e.point(-33.582,-5.675)
  return [[id,a.x,a.z,e.angle,3],[id,c.x,c.z,e.angle+Math.PI*.5,2]]
}
export function parkingIndex(world,Layer){
  const grid=world.layers.parking=new Layer()
  const spots=world.parking=[]
  const reserved=world.layers.parkingRows=new Layer()
  const access=world.layers.carAccess=new Layer()
  function addRows(rows){
    for(const [id,x,z,yaw,count,yard,finish,occupancy,streetBay] of rows){
      const area=world.areas[id]
      if(!yard&&(area?.type!=='parking'||x<area.left||x>area.right||z<area.top||z>area.bottom))continue
      const dx=Math.cos(yaw),dz=Math.sin(yaw)
      const row={x,z,yaw,dx,dz,count,id}
      if(yard)row.yard=true
      if(finish)row.finish=finish
      reserved.insert(row,x,z)
      if(streetBay)row.roadside=true
      const half=count*bayWidth*.5
      if(yard&&finish&&finish!=='gravel'&&bayApron(world,row,half,bayDepth*.5))row.roadside=true
      access.insert(row,x-half*dx,z-half*dz,x+half*dx,z+half*dz,12)
      for(let i=0;i<count;i++){
        const d=(i-(count-1)*.5)*bayWidth
        const spot={x:x+d*dx,z:z+d*dz,yaw}
        if(occupancy!=null)spot.occupancy=occupancy
        if(streetBay)spot.streetBay=streetBay
        grid.insert(spot,spot.x,spot.z)
        spots.push(spot)
      }
    }
  }
  addRows([...friendshipRows(world,volkovaBays(world,bays)),...yardRows(world),...displayBays(world),...tractParking(world),...warehouseRows(world),...sixthRows(world),...suburbParking(world),...sredinaParking(world),...medvedevoParking(world),...polevayaParking(world),...semParking(world),...polevayaWest(world),...yasnayaParking(world)])
  shopParallel(world)
  // Previous saves include the ten parallel spaces on Polevaya 19A.
  // Keep the new rows after those slots.
  addRows(nurseryParking(world))
  addRows(petrovaParking(world))
  addRows(petrova12Parking(world))
  addRows(liebknechtParking(world))
  addRows(pavlenkoParking(world))
  streetSpaces(world)
  addRows(kursantovParking(world))
  kursantovCourt(world)
  addRows(oldYardParking(world))
  oldYardGround(world)
  addRows(stationParking(world))
  addRows(coachParking(world))
  baumanaGround(world)
  addRows(mirnyParking(world))
  mirnyGround(world)
  addRows(municipalParking(world))
  addRows(razinaParking(world))
  bitvyParking(world)
  addRows(kirovaParking(world))
  addRows(miraParking(world))
  lebedevaParking(world)
  addRows(uraevaParking(world))
  addRows(zoyaParking(world))
  addRows(boulevardParking(world))
  boulevardKerb(world)
  addRows(sportParking(world))
  sportGround(world)
  addRows(arenaParking(world))
  konakovaParking(world)
  houseSquare(world)
  addRows(konakovaLots57(world))
  addRows(firstMayParking(world))
  addRows(orayaLots58(world))
  redArmyParking(world)
  addRows(towerLots58(world))
  addRows(parkParking59(world))
  addRows(chekhovaLots(world))
  volkovaParking60(world)
  leninParking60(world)
  eshpayaParking(world)
  addRows(chavaynaLots61(world))
  addRows(westBays61(world))
  addRows(pressParking(world))
  addRows(druzhbyLots62(world))
  libknekhtaBays(world)
  addRows(cherryBays(world))
  cherryParallel(world)
  liebParking65(world)
  addRows(medicalBays(world))
  addRows(remLots65(world))
  addRows(ruemGround66(world))
  addRows(pobedyBays67(world))
  addRows(kirpichnayaBays67(world))
  addRows(lesnayaBays67(world))
  addRows(stroiteleyBays68(world))
  addRows(lesnayaParking69(world))
  addRows(stroiteleyParking69(world))
  stroiteleyKerb69(world)
  addRows(festivalBays69(world))
  addRows(eastBays70(world))
  addRows(lesnayaParking71(world))
  addRows(vasilyevaLots71(world))
  stroiteleyRoadside71(world)
  addRows(arcadeBays71(world))
  addRows(sosnyBays(world))
  addRows(prokhorovaParking72(world))
  addRows(sosnyTurnBays(world))
  addRows(proBays72(world))
  addRows(shumelyovaBays(world))
  addRows(forestTaleBays74(world))
  kyrliKerb74(world)
  addRows(orayaBays74(world))
  nolkaBays75(world,addRows)
  addRows(sovietYardBays75(world))
  eshkininaKerb75(world)
  addRows(orayaParking75(world))
  eshkininaParking76(world)
  addRows(nolkaParking76(world))
  addRows(sovietBays76(world))
  addRows(chavaynaBays76(world))
  addRows(nolkaParking77(world))
  addRows(pushkinaBays77(world))
  addRows(chavaynaBays77(world))
  addRows(eshkininaBays77(world))
  addRows(begemotBays77(world))
  lights(world,reserved)
}

// Free corners between rows in the largest retail lots. Keep both the
// parking lane and a van-length exit path clear in front of every bay.
function lights(world,layer){
  const posts=world.sites.parkingLights=[]
  const insert=(p,r)=>world.layers.fixed.insert({x:p.x,z:p.z,r,parkingLight:true},p.x,p.z,p.x,p.z,5+r)
  for(const [cx,cz,range] of [[2356,553,111],[-4494,-509,104],[-2371,-906,67],[-2863,-758,77]]){
    for(const row of layer.around(cx,cz,range)){
      if(row.count<4)continue
      for(const k of [-1,1]){
        const end=(row.count*.5*bayWidth+.463)*k
        const x=row.x+row.dx*end-row.dz*2.117,z=row.z+row.dz*end+row.dx*2.117
        if(Math.hypot(x-cx,z-cz)>range||world.blocked(x,z,1.029))continue
        if(posts.some(p=>(p.x-x)**2+(p.z-z)**2<27**2))continue
        if(world.layers.doors.around(x,z,10).some(p=>(p.x-x)**2+(p.z-z)**2<100))continue
        const road=world.nearest(x,z,11,()=>true)
        if(road&&road.d<road.s.r.width*.5+1.051)continue
        if(world.layers.parking.around(x,z,10).some(p=>{
          const u=(x-p.x)*Math.cos(p.yaw)+(z-p.z)*Math.sin(p.yaw)
          const v=(x-p.x)*Math.sin(p.yaw)-(z-p.z)*Math.cos(p.yaw)
          return Math.abs(u)<1.645&&v> -3.275&&v<9
        }))continue
        const p={x,z,y:5.86,yaw:row.yaw,parking:true}
        posts.push(p);insert(p,.213)
        world.sites.civicLamps.push(p)
      }
    }
  }
}

// A 5.89 m manoeuvring lane in front of each row must also stay clear.
export function parkingLane(world,x,z,padding=0){
  for(const s of world.layers.carAccess.at(x,z)){
    const dx=x-s.x,dz=z-s.z
    if(Math.abs(dx*s.dx+dz*s.dz)>s.count*bayWidth*.5+padding)continue
    const v=dx*s.dz-dz*s.dx
    if(v>=-bayDepth*.5-padding&&v<=bayDepth*.5+5.89+padding)return true
  }
  return false
}
