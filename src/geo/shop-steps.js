import {shoppingSteps77} from './begemot77.js'
import {pushkinaSteps77} from './pushkina77.js'
import {chavaynaSteps76} from './chavayna76.js'
import {nurseryStairs77} from './eshkinina77.js'
import {eshkininaStairs76} from './eshkinina76.js'
import {eastSteps75} from './oraya-east75.js'
import {eshkininaSteps75} from './eshkinina75.js'
import {medSteps74} from './medvedevo74.js'
import {flights74} from './oraya74.js'
import {stoops72} from './proletarskaya72.js'
import {kyrliSteps71} from './kyrli71.js'
import {prokhorovaSteps74} from './prokhorova74.js'
import {prokhorovaSteps73} from './prokhorova73.js'
import {prokhorovaSteps72} from './prokhorova72.js'
import {vasilyevaSteps72} from './vasilyeva72.js'
import {vasilyevaSteps71} from './vasilyeva71.js'
import {arcadeSteps71} from './arcade71.js'
import {rodnichok70} from './rodnichok70.js'
import {festivalSteps70} from './festival70.js'
import {stoops70} from './onar70.js'
import {stroiteleySteps70} from './stroiteley70.js'
import {festivalSteps69} from './festival69.js'
import {druzhbySteps68} from './druzhby68.js'
import {gardenSteps67} from './medical67.js'
import {familySteps66} from './kirova66.js'
import {ruemSteps66} from './ruem66.js'
import {remSteps65} from './remzavod65.js'
import {medicalSteps} from './medical65.js'
import {rowSteps64} from './lieb-row64.js'
import {saturnSteps64} from './saturn64.js'
import {mashinSteps63} from './mashin63.js'
import {pivtekaSteps63} from './pivteka63.js'
import {tapSteps63} from './taps63.js'
import {libknekhtaSteps62} from './libknekhta-shops62.js'
import {coliseumSteps62} from './coliseum62.js'
import {centurySteps61} from './century61.js'
import {eshpayaSteps} from './eshpaya61.js'
import {leninSteps60} from './lenin-homes60.js'
import {pushkinSteps60} from './pushkin60.js'
import {chekhovaSteps} from './chekhova60.js'
import {academySteps} from './academy59.js'
import {stairs59} from './komsomol59.js'
import {torgSteps58} from './torg58.js'
import {medvedevSteps57} from './med-centres57.js'
import {anglingSteps53} from './angling53.js'
import {kitchenSteps} from './kitchen52.js'
import {sverdlovaSteps} from './sverdlova51.js'
import {nagornySteps} from './nagorny50.js'
import {universityStairs49} from './university49.js'
import {bathSteps49} from './hillside49.js'
import {mirnyShopSteps} from './mirny-shops48.js'
import {tradeStairs48} from './trade48.js'
import {retailStairs47} from './retail47.js'
import {chavaynaSteps} from './chavayna32.js'
import {wingShopSteps} from './wing-shops46.js'
import {sportHallSteps} from './sport45.js'
import {marketSteps} from './petrova-market44.js'
import {petrovaSteps} from './petrova-venues44.js'
import {theatreSteps} from './theatre.js'
// The entrance at Krasnoarmeyskaya 115 stands above a high basement.
// The stair and landing run parallel to the façade. Coordinates here use
// metres right of the door, then metres out onto the pavement.
// A single spatial index covers every landing, including new blocks.
// Use the actual geometry, even when a staircase straddles a cell edge.
const byShop=(x,z)=>x< -2227&&x> -2242&&z< -982&&z> -999
export const nearSteps=(world,x,z)=>byShop(x,z)||!!world.layers.courtyardSteps?.at(x,z).length
export function indexSteps(world,Layer){
  const steps=world.layers.courtyardSteps=new Layer()
  for(const s of world.sites.courtyardSteps){
    const depth=s.ramp?.depth??s.depth
    steps.insert(s,s.x,s.z,s.x+depth*s.nx,s.z+depth*s.nz,s.half+.01)
  }
}

// Low steps run normal to the courtyard elevations, unlike the long
// commercial ramp. The existing interaction points remain at their foot.
function courtyardSteps(world){
  const list=world.sites.courtyardSteps=[]
  const pharmacy=world.doors[1382]
  if(pharmacy?.tenants[0]?.name==='Марифарм'&&pharmacy.b.addr==='улица Добролюбова, 83'){
    const {x,z,nx,nz}=pharmacy
    const at=(u,v)=>({x:x+nz*u+nx*v,z:z-nx*u+nz*v})
    const stairs={x,z,nx,nz,at,half:.916,height:.394,start:.523,depth:1.34,count:4,porch:pharmacy}
    list.push(stairs)
    const a=at(-.882,.16),b=at(-.882,1.397)
    const s={a,b,dx:nx,dz:nz,len:1.237}
    world.layers.fixed.insert({s,r:.033,thinRail:stairs},a.x,a.z,b.x,b.z,5.08)
  }
}
export function courtyardRail(steps,x,z){
  const v=(x-steps.x)*steps.nx+(z-steps.z)*steps.nz
  const k=Math.max(0,Math.min(1,(v-steps.start)/(steps.depth-steps.start)))
  if(steps.level71!=null)return .931+steps.level71+steps.height*(1-k)
  return Math.min(steps.elevated?steps.height+.931:steps.side?1.92:1.28,.931+steps.height*(1-k))
}

export function shopSteps(world){
  courtyardSteps(world)
  theatreSteps(world)
  const d=world.doors[1185]
  if(d?.b.addr!=='Красноармейская улица, 115'||d.tenants[0]?.name!=='СДЭК')return
  const {x,z,nx,nz}=d
  const at=(u,v)=>({x:x+nz*u+nx*v,z:z-nx*u+nz*v})
  const left=-1.342,depth=2.664,start=1.148,bottom=4.761,mid=5.918,end=6.532
  const count=12,low=2,rise=.159
  const height=(count+low)*rise
  const stairs=d.stairs=world.sites.shopSteps={at,x,z,nx,nz,left,depth,start,bottom,mid,end,height,count,low,rise}
  const wall=(a,b)=>{
    const ex=b.x-a.x,ez=b.z-a.z,len=Math.hypot(ex,ez)
    const s={a,b,len,dx:ex/len,dz:ez/len}
    world.layers.fixed.insert({s,r:.063},a.x,a.z,b.x,b.z,5.08)
  }
  wall(at(left,.05),at(left,depth))
  wall(at(left,depth),at(end,depth))
  wall(at(start,.187),at(end,.187))
  return stairs
}

export function staircaseAt(world,x,z) {
  if(!byShop(x,z)){
    const candidates=world.layers.courtyardSteps?.at(x,z)
    for(const s of candidates||[]){
      const a=x-s.x,b=z-s.z,v=s.nx*a+s.nz*b
      const u=s.nz*a-s.nx*b
      if(v<0||Math.abs(u)>s.half)continue
      if(s.ramp&&u<s.ramp.edge&&v<=s.ramp.depth)return s.ramp
      if(v<=s.depth)return s
    }
    return null
  }
  const s=world.sites.shopSteps
  if(!s)return null
  const a=x-s.x,b=z-s.z,v=s.nx*a+s.nz*b,u=s.nz*a-s.nx*b
  return v>=0&&v<=s.depth&&u>=s.left&&u<=s.end?s:null
}

export function stepLevel(s,x,z) {
  if(s.porch){
    const v=(x-s.x)*s.nx+(z-s.z)*s.nz
    // Interpolate between tread centres. This follows the visible blocks
    // at normal speed and avoids stepping the orbit camera four times.
    if(s.depth===s.start)return s.height
    // A continuous slope has no separate tread centres.
    const halfRun=s.count?(s.depth-s.start)/(s.count*2):0
    return (s.base||0)+s.height*Math.max(0,Math.min(1,(s.depth+halfRun-v)/(s.depth-s.start)))
  }
  const u=(x-s.x)*s.nz-(z-s.z)*s.nx
  if(u<s.start)return s.height
  if(u<s.bottom)return s.height-s.rise*s.count*(u-s.start)/(s.bottom-s.start)
  if(u<s.mid)return s.rise*s.low
  return s.rise*s.low*(s.end-u)/(s.end-s.mid)
}

// Three shallow risers below the iron balcony. The usable public door
// occupies the left bay of the entrance group, the landing is wider.
export function bankSteps(world){
  for(const id of [7466,7468]){
    const d=world.doors[id]
    if(d?.tenants[0]?.source!=='marimedia-alpha')continue
    const {nx,nz}=d,offset=.881,x=d.x+nz*offset,z=d.z-nx*offset
    const at=(u,v)=>({x:x+nz*u+nx*v,z:z-nx*u+nz*v})
    const half=2.039,depth=1.914
    const stairs={x,z,nx,nz,at,offset,half,depth,start:1.074,height:.423,count:3,porch:d}
    world.sites.courtyardSteps.push(stairs)
    d.landing=stairs
    for(const k of [-1,1]){
      const a=at(k*half,0),b=at(k*half,depth),s={a,b,dx:nx,dz:nz,len:depth}
      world.layers.fixed.insert({s,r:.033,thinRail:stairs},a.x,a.z,b.x,b.z,5.08)
    }
  }
}

export function entranceSteps(world){
  const house=world.buildings[1349]
  const bar=world.doors[1723]?.b
  function steps(p,start,depth,half,height,count,door,rail=true){
    const {x,z,nx,nz}=p
    const at=(u,v)=>({x:x+nz*u+nx*v,z:z-nx*u+nz*v})
    const stairs={x,z,nx,nz,at,half,height,start,depth,count,porch:p}
    if(door)door.stairs=stairs
    world.sites.courtyardSteps.push(stairs)
    if(!rail)return at
    for(const sign of [-1,1]){
      const a=at(sign*half,0),b=at(sign*half,depth)
      const s={a,b,dx:nx,dz:nz,len:depth}
      world.layers.fixed.insert({s,r:.044,thinRail:stairs},a.x,a.z,b.x,b.z,5.08)
    }
  }
  const daycare=world.sites.kyrli74?.daycare
  if(daycare)steps(daycare,1.485,2.964,1.645,.747,5,daycare)
  arcadeSteps71(world,steps)
  flights74(world,steps)
  chavaynaSteps76(world,steps)
  shoppingSteps77(world,steps)
  pushkinaSteps77(world,steps)
  eastSteps75(world,steps)
  eshkininaSteps75(world,steps)
  eshkininaStairs76(world,steps)
  nurseryStairs77(world,steps)
  medSteps74(world,steps)
  stoops72(world,steps)
  pivtekaSteps63(world,steps)
  rowSteps64(world,steps)
  medicalSteps(world,steps)
  druzhbySteps68(world,steps)
  festivalSteps69(world,steps)
  rodnichok70(world,steps)
  const front=world.sites.house71?.porch
  if(front)steps(front,1.109,3.126,1.12,1.05,7,front)
  festivalSteps70(world,steps)
  kyrliSteps71(world,steps)
  const salon=world.sites.kyrli72?.doors.find(d=>d.kyrli72?.key==='uspekh')
  if(salon)steps(salon,1.291,2.915,1.094,.907,6,salon)
  const furniture=world.doors[160]
  if(furniture?.kyrli72?.key==='mebel')steps(furniture,.756,1.812,3.853,.488,4,furniture,false)
  saturnSteps64(world,steps)
  stroiteleySteps70(world,steps)
  vasilyevaSteps71(world,steps)
  vasilyevaSteps72(world,steps)
  prokhorovaSteps72(world,steps)
  prokhorovaSteps73(world,steps)
  prokhorovaSteps74(world,steps)
  stoops70(world,steps)
  remSteps65(world,steps)
  familySteps66(world,steps)
  ruemSteps66(world,steps)
  gardenSteps67(world,steps)
  for(const d of world.sites.boulevard67?.doors||[]){
    if(d.boulevard67.key==='atmosfera')steps(d,.776,1.77,1.616,.508,4,d,false)
    if(d.boulevard67.key==='hookah')steps(d,.488,.784,.604,.187,1,d,false)
    if(d.boulevard67.key==='ketchup')steps(d,.59,.838,.983,.154,1,d,false)
  }
  if(world.sites.bar66?.doors[2]){
    const d=world.sites.bar66.doors[2]
    steps(d,.697,1.17,1.091,.204,2,d,false)
  }
  mashinSteps63(world,steps)
  coliseumSteps62(world,steps)
  libknekhtaSteps62(world,steps)
  tapSteps63(world,steps)
  centurySteps61(world,steps)
  pushkinSteps60(world,steps)
  leninSteps60(world,steps)
  academySteps(world,steps)
  chekhovaSteps(world,steps)
  eshpayaSteps(world,steps)
  const lobby=world.sites.press62?.lobby
  if(lobby)steps(lobby,1.66,2.75,2.187,.594,4,lobby,true)
  const clinic40=world.doors[2131]
  if(clinic40?.b.redTower58)steps(clinic40,1.04,2.624,1.19,.836,6,clinic40)
  const pushkin=world.doors[2699],museum=world.doors[1128]
  if(pushkin?.b.id===8873&&pushkin.porch){
    const at=steps(pushkin.porch,1.17,1.59,1.183,.246,2,null,false)
    for(const sign of [-1,1]){
      const {x,z}=at(sign*1.387,1.302)
      world.layers.fixed.insert({x,z,r:.16,top:2.79},x,z,x,z,5.08)
    }
  }
  if(museum?.b.id===8019)steps(museum,1.17,1.59,1.183,.19,2,null,false)
  for(const b of world.sites.boulevard||[])if(b.boulevard===4||b.boulevard===6&&world.sites.uraeva48||b.suburbHome==='kirova50'){
    for(const d of b.doors)if(d.porch)steps(d.porch,.25,1.326,.94,.66,4)
  }
  if(world.sites.mira51)for(const d of world.buildings[6370].doors)
    if(d.porch)steps(d.porch,.19,1.96,.94,1.12,6)
  if(house?.polevaya)for(const d of house.doors)steps(d.porch,1.178,1.983,1.015,.425,3)
  for(const p of world.sites.panelEntries||[]){
    const count=p.panelCourt.count
    // The top tread is part of the landing. The five-step flight on
    // Lebedeva 55Б is short, leaving the passage to the north intact.
    const short=p.panelCourt.nagorny&&count===5
    steps(p,short?.88:1.06,short?2.07:1.06+count*.288,1.076,count*.149,count,null,count>=3)
  }
  if(bar?.relab)for(const d of bar.doors)steps(d.retailEntry?.p||d,1.116,2.184,1.39,.509,4,d)
  const most=world.buildings[13216]?.doors.find(d=>d.tenants[0]?.source==='restobarmost')
  if(most)steps(most,1.1,2.28,1.33,.53,4,most,false)
  stairs59(world,steps)
  const salon60=world.sites.beautyHouse60?.doors[0]
  if(salon60)steps(salon60,1.078,2.273,1.224,.582,4,salon60)
  const hospital=world.buildings[29916]?.childHospital56
  if(hospital){
    const inner=hospital.retailEntry.door
    steps(inner,1.31,2.77,1.53,.677,5,inner)
    steps(hospital.retailEntry.p,1.29,3.06,1.442,.841,6,hospital)
  }
  const firstClinic=world.doors[382]
  if(firstClinic?.b.childClinic56==='clinic')steps(firstClinic,1.179,2.821,3.266,.573,5,firstClinic)
  sportHallSteps(world,steps)
  petrovaSteps(world,steps)
  marketSteps(world,steps)
  wingShopSteps(world,steps)
  if(world.sites.stationEntries)for(const d of world.buildings[600].doors)
    if(d.tenants[0]?.source==='station47')steps(d,1.128,2.447,3.14,.684,5,d,false)
  chavaynaSteps(world,steps)
  retailStairs47(world,steps)
  mirnyShopSteps(world,steps)
  bathSteps49(world,steps)
  tradeStairs48(world,steps)
  universityStairs49(world,steps)
  nagornySteps(world,steps)
  sverdlovaSteps(world,steps)
  kitchenSteps(world,steps)
  torgSteps58(world,steps)
  medvedevSteps57(world,steps)
  anglingSteps53(world,steps)
  const school=world.doors[296]
  if(school?.school55)steps(school,3.811,6.485,3.161,1.064,8,school)
  for(const d of world.sites.ryzhik54?.doors||[])steps(d,1.04,2.52,1.31,.785,5,d)
  for(const d of world.buildings[354]?.doors||[])if(d.peledysh){
    const key=d.peledysh.key,n=key==='bar'||key==='plus'?3:key==='hall'?2:1
    steps(d,.884,.884+n*.286,key==='hall'?1.43:1.04,n*.119,n,d,false)
  }
  for(const d of world.sites.polevayaStores||[]){
    const {key,n}=d.poleShop
    if(key==='sovcom')steps(d,1.541,3.492,1.117,1.026,7,d)
    else if(key==='rural')steps(d,1.165,2.841,1.114,.923,6,d)
    else if(key==='arts')steps(d,1.144,1.791,2.44,.274,2,d,false)
    else steps(d,.958,.958+n*.274,1.051,n*.137,n,d,n>=3)
  }
  for(const d of world.sites.semShops||[]){
    const {n}=d.semShop
    steps(d,1.025,1.025+n*.275,1.132,n*.134,n,d,n>=3)
  }
  for(const d of world.sites.semEntries||[]){
    const k=d.semUnit
    if(k==='parcel3')steps(d,1.027,2.704,1.117,.841,6,d)
    else if(k==='admin')steps(d,1.176,2.733,1.283,.839,6,d)
    else if(k==='pyat16')steps(d,1.25,2.972,1.91,.911,6,d)
    else if(k==='academy'||k==='olympic')steps(d,.97,1.21,1.924,.119,1,d,false)
    else steps(d,.884,1.4,1.201,.249,2,d,false)
  }
  for(const d of world.sites.baumanaEntries||[]){
    const k=d.baumana
    const n=k==='parts'?1:k==='shoe'?2:4
    steps(d,1.083,1.083+n*.283,1.478,n*.134,n,d,false)
  }
  for(const d of world.sites.surokEntries||[]){
    const low=d.surok==='ozon',n=low?1:d.surok==='bristol'?3:2
    steps(d,.958,.958+n*.29,low?.834:1.167,n*.134,n,d,false)
  }
  for(const d of world.sites.azanovoEntries||[]){
    if(d.azanovo==='ozon')continue
    const civic=d.azanovo==='club'||d.azanovo==='garden'
    const n=civic?3:2
    steps(d,1.02,1.02+n*.28,civic?1.57:1.168,n*.13,n,d,false)
  }
  for(const d of world.sites.frontierEntries||[]){
    const k=d.frontierUnit
    if(k==='fap'){
      const at=steps(d,1.4,2.189,1.98,.51,3,d,false)
      // The clinic wheelchair ramp runs along the wall to the right of
      // the front stairs. Its upper end meets the level landing.
      const start=at(d.stairs.half,.887)
      const ramp={...start,nx:d.nz,nz:-d.nx}
      steps(ramp,0,8.925,.704,d.stairs.height,0,ramp)
      d.clinicRamp=ramp.stairs
      for(const sign of [-1,1]){
        const {x,z}=at(sign*1.98,1.59)
        world.layers.fixed.insert({x,z,r:.068,top:3.64},x,z,x,z,5.08)
      }
    }else if(k==='kuyarMail')steps(d,.92,1.526,.824,.268,2,d,false)
    else if(k==='pickup'||k==='green'||k==='pembaHall'||k==='kuyarFap')
      steps(d,1.07,1.884,1.264,.406,3,d)
    else steps(d,.958,1.467,1.174,.229,2,d,false)
  }
  for(const d of world.sites.suburbEntries||[]){
    const k=d.suburb41.villageUnit
    if(k==='club')steps(d,.97,2.38,1.738,.727,5,d,false)
    if(k==='birdZ')steps(d,.98,1.89,1.757,.404,3,d,false)
    if(k==='birdS'||k==='fix')steps(d,1.25,2.972,2.125,.911,6,d)
    if(k==='ples')steps(d,1.1,2.54,1.807,.703,5,d)
    if(k==='bulko'||k==='ozon11')steps(d,1.773,2.658,1.363,.461,3,d)
    if(k==='buns')steps(d,1.1,2.69,1.312,.837,5,d)
    if(k==='plies'||k==='wb'||k==='ozon')steps(d,1.041,1.762,1.13,.321,2,d)
  }
  for(const d of world.sites.shopEntries41||[]){
    const k=d.shop41.beautyBranch
    if(!k)steps(d,1.07,2.59,1.58,.698,5,d)
    if(k===2||k===6||k===10)steps(d,1.03,1.94,1.43,.414,3,d,false)
    if(k===8&&d.alternate!=null&&!d.eshkinina76)steps(d,1.04,2.18,1.52,.553,4,d,true)
  }
}
