import {frameStudio76,paperDesk76} from './eshkinina76.js'
import {office75} from './oraya-offices75.js'
import {aqua74} from './akula74.js'
import {kotohod72} from './kotohod72.js'
import {energyOffice71} from './energy71.js'
import {hats71} from './arcade71.js'
import {pool70,ceilings70} from './service70.js'
import {festivalHall} from './food-festival69.js'
import {liebUnit65} from './lieb-hall65.js'
import {unitReception63,tandyr63,almonds63} from './mashin63.js'
import {travelReception62} from './travel62.js'
import {trio62} from './coliseum-units62.js'
import {centuryShop61} from './century-units61.js'
import {orfeyMusic} from './pushkin60.js'
import {toyStall59,counterClocks} from './market-stalls59.js'
import {marketHall59} from './market59.js'
import {technopoint58,like58} from './torg-units58.js'
import {medUnitRoom} from './med-units57.js'
import {serviceRoom55} from './service-rooms55.js'
import {essenGameRoom} from './essen-rooms54.js'
import {office51,tailor51} from './sverdlova51.js'
import {nagornyRoom50,details50} from './nagorny50.js'
import {bath49} from './bath49.js'
import {tradeRoom48} from './trade48.js'
import {baumanaRoom} from './baumana46.js'
import {westClub} from './west-clubs46.js'
import {peledyshHall} from './peledysh44.js'
import {equipmentShop,petrovaDetails,photoLab} from './petrova-venues44.js'
import {jewelDesk} from './jewel-showroom.js'
import {motorRoom} from './motor-room.js'
import {washRoom} from './motor-wash.js'
import {fuelRoom} from './motor-fuel.js'
import {lounge} from './inn-lounge.js'
import {smallCounter} from './sem-shops43.js'
import {nightRoom} from './night-room.js'
import {giftRoom} from './gift-room.js'
import {visitorCentre} from './visitor-centre.js'
import {productionRoom} from './media-studio.js'
import {readingRoom} from './reading-room.js'
import {salonRoom} from './salon-room.js'
import {cheeseClass} from './sernur-class.js'
import {beautyRoom} from './beauty-room.js'
import {hardwareRoom} from './hardware-room.js'
import {decorRoom} from './decor-room.js'
import {campusRoom} from './campus-room.js'
import {sportRoom} from './sport-room.js'
import {stageRoom} from './stage-room.js'
import {collectionRoom} from './collection-room.js'
import {records} from './archive-room.js'
import {careRoom} from './care-room.js'
import {skyRoom} from './sky-room.js'
import {archaeology} from './museum-room.js'
import {cinema} from './inn-movie.js'
import {watchRoom} from './inn-watch.js'
import {innLobby} from './inn-hall.js'
import {suiteRoom} from './inn-suite.js'
import {foyer} from './foyer.js'
import {culturalRoom} from './cultural.js'
import {exhibit} from './exhibit.js'
import {marine} from './marine.js'
import {valuables} from './valuables.js'
import {bankDesk} from './bank-lobby.js'
import {accessories69} from './accessories69.js'
import {retailStyle} from './retail-profiles.js'
import {bookRoom} from './retail-books.js'
import {floristRoom} from './retail-flowers.js'
import {weddingRoom} from './retail-wedding.js'
import {dispensary} from './dispensary.js'
import {pickup} from './pickup.js'
import {counterShop,counterStyle} from './food-fresh.js'
import {forum} from './forum.js'
import {postOffice} from './post.js'
import {directory,bazaar} from './arcades.js'
import {essenAtrium} from './essen54.js'
import {terminal,tyres} from './halls.js'
import {railHall} from './station-rail.js'
import {oldHall} from './station-old.js'
import {smallHall} from './station-single.js'
import {serviceRoom} from './service-room.js'
import {fashionRoom} from './fashion-room.js'
import {techRoom} from './tech-room.js'
import {crafts} from './crafts.js'
import {branch} from './branches.js'
import {foodRoom} from './food-room.js'
import {supermarketRoom} from './food-supermarket-room.js'
import {cornerShop} from './food-corner.js'
import {mallRoom} from './mall-room.js'
import {valueShop} from './value-room.js'
import {freshMarket} from './food-vkus.js'
import {cooler} from './food-drinks.js'
import {buffet} from './food-cafeteria.js'
import {playRoom} from './wow-land.js'
import {sweetShop} from './food-sweets.js'
import { PointLight } from 'three'
import { lamps } from './light.js'
import { autumn, poster, wayfinding } from './graphics.js'
import { floor, sign, shadows } from './finish.js'
import { furnish } from './furniture.js'

const tones = {
  bank: 0x246454, pharmacy: 0x08765a, grocery: 0xbe3428, medical: 0x167289,
  cafe: 0x924836, bakery: 0x9a4930, bar: 0x602538, hotel: 0x71442b, sauna: 0x724831,
  bridal: 0x824352, florist: 0x596739, jewelry: 0x50302e, mall: 0x173d5d,
  police: 0x253d6c, education: 0x245d65, parcel: 0x453f99, government: 0x5d2739,
  gym: 0xa92e2b, garage: 0x25445d, produce: 0x41672d, fuel: 0x97501a,
  gallery: 0x8c4034, theatre: 0x8a2530, temple: 0x7d5531, electronics: 0x155579,
}
const wood = new Set(['books','cafe','bar','bakery','bridal','clothes','gallery','hotel','sauna','temple','theatre','furniture','education','salon'])
const ivory = 0xfff0d7, bronze = 0xd4a468, steel = 0x314251, walnut = 0x63412d


function shell(room) {
  const {width:w,depth:d,height:h,accent,kit:k} = room
  if(room.profile?.code==='film')k.box(0x2e2527,0,-.043,0,w,.086,d)
  else if(room.profile?.family!=='culture'&&!room.profile?.basement)floor(room)
  const own=room.profile??room.counterStyle??room.retailStyle
  const ceiling = room.counterStyle?.ceiling??(own?.family==='market'?0x2d3f35:own?.family==='essen'?0x767977:room.wood ? 0xebe0cb : 0xe7ede9)
  const skirting = own?0x8c8277:room.wood ? walnut : steel
  k.box(own?.ceiling??ceiling,0,h+.05,0,w,.1,d)
  if(own&&!room.counterStyle){
    // False-ceiling grid and the suspended lights share the batch.
    const spacing=own.grid??(own.family==='essen'?.217:own.family==='market'?.454:.602)
    const strut=own.rib??(own.family==='market'?0x63805e:own.family==='essen'?0xd8d6cd:0xa7a69d)
    const drop=w>25?.069:.022
    const across=Math.floor(w/2/spacing),along=Math.floor(d/2/spacing)
    for(let i=-along;i<=along;i++)k.box(strut,0,h-drop/2,i*spacing,w,drop,w>25?.039:.018)
    for(let i=-across;i<=across;i++)k.box(strut,i*spacing,h-drop/2,0,w>25?.039:.018,drop,d)
  }
  const panels = Math.max(2,Math.ceil(d/4.5))
  for (const s of [-1,1]) {
    const x = s*w/2, z = s*d/2
    k.box(own?.color??0xebe4da,x+s*.1,h/2,0,.2,h,d)
    k.box(own?.color??0xe2dad0,0,h/2,z+s*.1,w,h,.2)
    k.box(skirting,x-s*.03,.08,0,.06,.16,d)
    k.box(skirting,0,.08,z-s*.03,w,.16,.06)
    if(!own){
    k.box(accent,x-s*.04,1.15,0,.08,.092,d)
    k.box(accent,0,1.15,z-s*.04,w,.092,.08)
    k.box(skirting,x-s*.1,h-.1,0,.2,.2,d)
    k.box(skirting,0,h-.1,z-s*.1,w,.2,.2)
    for (let i=0;i<=panels;i++)
      k.box(0xb6aea7,x-s*.075,h/2,(d-.33)*(i/panels-.5),.15,h,.17)
    }
    // Daylight through frosted windows either side of the entrance.
    if(own?.sideEntry||own?.corner||own?.entryPositions||own?.code==='film')continue
    const windows = own?.blind?0:Math.max(1,Math.floor((w/2-1.24)/2.4))
    const panelWidth = (w/2-1.4)/Math.max(1,windows)
    for(let i=0;i<windows;i++) {
      const px = s * (1.22 + (i+.5)*panelWidth)
      k.box(steel,px,1.62,d/2-.06,panelWidth-.11,2.1,.12)
      autumn(room,px,1.62,d/2-.137,panelWidth-.23,1.97,s)
      k.box(steel,px,2.17,d/2-.16,panelWidth-.16,.055,.05)
      k.box(steel,px,1.62,d/2-.17,.04,2,.055)
      k.box(0x889c9b,px,.56,d/2-.18,panelWidth-.11,.07,.35)
    }
    k.box(steel,s*.51,1.155,d/2-.085,1.015,2.31,.17)
    autumn(room,s*.51,1.31,d/2-.19,.89,1.84,s)
    k.box(ivory,s*.13,1.22,d/2-.215,.044,.46,.046)
  }
  if(!own?.sideEntry&&!own?.corner&&!own?.entryPositions){
    k.lamp(0x166544,0,2.55,d/2-.12,1.21,.34,.19)
    sign(room,0,2.55,d/2-.22,1.18,.32,Math.PI,0x166544,'Выход')
    k.box(steel,0,.01,d/2-.91,2.15,.02,1.45)
    for(let i=0;i<6;i++) k.box(0x53616b,0,.023,d/2-.37-.21*i,2,.005,.046)
  }
  if(!own)for(let i=0;i<panels;i++){
    const z=d*((i+.5)/panels-.5)
    for(const s of [-1,1]){
      const x=s*(w/2-.115)
      if((i+room.seed)%2===0&&d>8){
        k.box(skirting,x,1.58,z,.07,1.325,.918)
        poster(room,x-s*.043,1.58,z,.84,1.255,-s*Math.PI/2,(i+(s>0?1:0))%2)
      }
      if(room.wood){
        k.box(walnut,x,.545,z,.041,.818,d/panels-.16)
        k.box(0x9f7148,x-s*.013,.98,z,.066,.059,d/panels-.16)
        k.box(0xb98959,x-s*.013,.16,z,.066,.086,d/panels-.16)
      }
    }
  }
  if(!own&&['medical','mall','bank','grocery'].includes(room.shop.category)&&h>=3.44&&d>=11&&w>=8){
    const y=h-.65,z=d*.136,l=Math.min(4.76,w*.427)
    for(const s of [-1,1])k.box(steel,l*.4*s,h-.23,z,.031,.46,.023)
    k.box(steel,0,y,z,l,l*.143,.12)
    wayfinding(room,0,y,z+.065,l-.06,l*.131)
  }
  // Repeating lighting grid. Emissive panels are instanced and never cast shadows.
  const columns = Math.max(1, Math.min(7,Math.round(w/4.4)))
  if(!room.counterStyle&&!own?.linear)for(let i=0;i<panels;i++) {
    const z = d*((i+.5)/panels-.5)
    for(let j=0;j<columns;j++) {
      const x = w*((j+.5)/columns-.5)
      if(own && own.family!=='essen'&&own.family!=='tyres'){
        const span=own.family==='parcel'||own.family==='pickup'||own.family==='bus'||own.family==='post'?.594:.962
        k.box(0x9ca1a2,x,h-.035,z,span+.036,.076,span+.036)
        k.lamp(0xfafdfb,x,h-.077,z,span,.012,span)
      } else if(room.wood && h>3.38) {
        k.rod(walnut,x,h-.18,z,.032,.36,.032)
        k.flare(0xc0894a,x,h-.48,z,.62,.34,.62)
        k.rod(0xffe6b5,x,h-.66,z,.56,.035,.56,0,0,0,false)
      } else {
        k.box(0xadb4b5,x,h-.06,z,1.62,.12,.48)
        k.lamp(0xfffdf1,x,h-.125,z,1.5,.018,.4)
      }
    }
  }
  const fill = new PointLight(room.wood?0xffd59a:0xffeddb,room.wood?4.6:2.96,9,1.51)
  fill.position.set(0,Math.min(h-1.15,3.1),room.zCounter+1.15)
  room.scene.add(fill)
  room.lights.push(fill)
}

function service(room) {
  const { kit:k, block, width:w, height:h, depth:d, zCounter:z, accent, shop } = room
  const length = room.desk = Math.min(4.6,d*.358,Math.max(2.2,w*.32))
  if(room.profile?.jewel)return jewelDesk(room,length)
  if(room.profile?.lobby)return bankDesk(room,length)
  const back = -d/2
  const wood = room.wood
  const nameWidth = Math.min(w-.68,Math.max(4.3,length+2.25))
  const panelHeight = Math.min(.95,h-2.37)
  const centerY = 2.01+panelHeight*.5
  const top = wood ? 0xd6ac7d : 0xdbd9d3
  k.box(accent,0,centerY,back+.12,nameWidth,panelHeight,.21)
  k.lamp(0xffd798,0,centerY-panelHeight/2,back+.24,nameWidth,.042,.04)
  sign(room,0,centerY,back+.232,nameWidth-.1,panelHeight-.05,0,accent,room.scene.name,shop.label)
  k.box(steel,0,.07,z,length-.1,.14,.71)
  k.box(wood?walnut:0x9eabb0,0,.51,z,length,.84,.76)
  k.box(accent,0,.536,z+.39,length,.688,.046)
  k.box(top,0,.97,z,length+.12,.105,.87)
  k.lamp(0xffecb9,0,.863,z+.412,length,.023,.025)
  const px = -length*.29
  k.box(steel,px,1.044,z,.37,.045,.212)
  k.box(steel,px,1.19,z,.09,.26,.055)
  k.box(0x1e2b36,px,1.374,z,.535,.33,.06)
  k.box(0x616e78,px,1.362,z+.033,.114,.05,.009)
  k.box(steel,-px,1.076,z+.22,.15,.137,.24)
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)
    k.box(j===3?0x75b37a:0xbfc6bf,-px-.043+.029*j,1.15,z+.263+.026*i,.021,.011,.021)
  k.box(0xa6a7a5,px+.33,1.109,z+.14,.148,.157,.223)
  k.box(steel,px+.33,1.187,z+.14,.117,.013,.024)
  k.box(0xffefd7,px+.33,1.227,z+.171,.102,.107,.008,0,0,.51)
  for(let i=0;i<3;i++){
    k.box(steel,px+.33,1.249-i*.018,z+.194-i*.009,.07,.004,.006,0,0,.51)
  }
  k.lamp(0x72dbab,-px,1.151,z+.195,.119,.012,.102)
  for(const s of [-1,1]) {
    k.box(wood?bronze:0xe9e9dc,s*(length/2-.121),.51,z+.417,.046,.68,.022)
    k.box(accent,s*(nameWidth*.5-.07),.97,back+.08,.14,1.94,.16)
  }
  if(shop.category==='pharmacy'||shop.category==='medical') {
    for(const [a,b] of [[.14,.45],[.45,.14]]) k.lamp(0xfaf6df,0,.53,z+.431,a,b,.027)
  }
  block(0,z,length+.12,.87)
}

export function setup(room) {
  const name = room.scene.name
  room.seed = [...name].reduce((v,c) => (Math.imul(v,33) ^ c.codePointAt(0)) >>> 0,17)
  const styles={
    grocery:[0xb5392b,0x346342,0x923339,0xb05b23],
    cafe:[0x863e2f,0x2d5954,0x65402d,0x7d3649],
    pharmacy:[0x08765a,0x147889,0x126c6f,0x285684],
    medical:[0x167289,0x23627c,0x147568,0x3c6971],
    mall:[0x173d5d,0x71304a,0x494770,0x314d47],
    bank:[0x1d574a,0x2c487a,0x1d5545,0x31466b]
  }
  room.accent = (name==='Сбербанк'?0x1f664d:styles[room.shop.category]?.[room.seed%4]) ?? tones[room.shop.category] ?? [0x385b6c,0x8c3541,0x615682,0x475845][room.seed%4]
  room.wood = room.profile?!!room.profile.wood:wood.has(room.shop.category)
  room.accent=room.profile?.accent??room.accent
  room.counterStyle=counterStyle(room)
  room.retailStyle=retailStyle(room)
  if(room.counterStyle){
    room.wood=!!room.counterStyle.wood
    room.accent=room.counterStyle.accent
  }
  lamps(room)
  if(room.profile?.family==='suite'){
    suiteRoom(room)
    shadows(room)
    return
  }
  shell(room)
  const family=room.profile?.family
  if(family==='essen'||family==='market'||family==='mall'||(room.shop.category==='mall'&&room.width>8.6&&room.depth>11.2))directory(room)
  if(room.tenant?.marketUnit65)liebUnit65(room)
  else if(room.profile?.code==='konica76')frameStudio76(room)
  else if(room.profile?.code==='papers76')paperDesk76(room)
  else if(room.profile?.code==='unit63')unitReception63(room)
  else if(room.profile?.line==='tandyr63')tandyr63(room)
  else if(room.profile?.line==='almonds63')almonds63(room)
  else if(room.profile?.line==='trio62')trio62(room)
  else if(family==='centuryShop'||room.profile?.line==='pies61')centuryShop61(room)
  else if(room.profile?.code==='travel62')travelReception62(room)
  else if(room.profile?.code==='orfey60')orfeyMusic(room)
  else if(room.profile?.code==='parrots59')toyStall59(room)
  else if(room.profile?.code==='coop34')office51(room)
  else if(room.profile?.nagornyRoom)nagornyRoom50(room)
  else if(family==='baumana'||room.profile?.benchParts){service(room);baumanaRoom(room)}
  else if(room.profile?.festivalHall)festivalHall(room)
  else if(room.profile?.sharedHall)peledyshHall(room)
  else if(family==='parcel')branch(room)
  else if(family==='pickup'&&room.profile.postCounter)postOffice(room)
  else if(family==='pickup')pickup(room)
  else if(family==='dispensary')dispensary(room)
  else if(family==='foyer')foyer(room)
  else if(family==='inn')innLobby(room)
  else if(family==='watch')watchRoom(room)
  else if(family==='media')productionRoom(room)
  else if(family==='library')readingRoom(room)
  else if(family==='salon')salonRoom(room)
  else if(family==='beauty')beautyRoom(room)
  else if(family==='hardware')hardwareRoom(room)
  else if(family==='decor')decorRoom(room)
  else if(family==='campus')campusRoom(room)
  else if(family==='bath')bath49(room)
  else if(family==='office75')office75(room)
  else if(family==='aqua74')aqua74(room)
  else if(family==='sport')sportRoom(room)
  else if(family==='energy71')energyOffice71(room)
  else if(family==='stage')stageRoom(room)
  else if(family==='photolab')photoLab(room)
  else if(room.profile?.tradeRoom)tradeRoom48(room)
  else if(room.profile?.code==='accessories69')accessories69(room)
  else if(family==='counter')smallCounter(room)
  else if(family==='night')nightRoom(room)
  else if(family==='kotohod')kotohod72(room)
  else if(family==='gifts')giftRoom(room)
  else if(family==='motor')motorRoom(room)
  else if(family==='wash')washRoom(room)
  else if(family==='fuel')fuelRoom(room)
  else if(family==='visitor')visitorCentre(room)
  else if(family==='collections')collectionRoom(room)
  else if(family==='archive')records(room)
  else if(family==='care')careRoom(room)
  else if(family==='sky')skyRoom(room)
  else if(family==='sernur')cheeseClass(room)
  else if(room.profile?.code==='technopoint58')technopoint58(room)
  else if(family==='play58')like58(room)
  else if(family==='sauna70')pool70(room)
  else if(family==='ceilings70')ceilings70(room)
  else if(family==='medUnit57')medUnitRoom(room)
  else if(family==='serviceUnit55')serviceRoom55(room)
  else if(family==='essenGames')essenGameRoom(room)
  else if(family==='westClub'){service(room);westClub(room)}
  else if(family==='museum'){service(room);archaeology(room)}
  else if(room.profile?.code==='film')cinema(room)
  else if(room.profile?.lounge)lounge(room)
  else if(family==='culture')culturalRoom(room)
  else if(family==='exhibit'){service(room);exhibit(room)}
  else if(family==='marine'){service(room);marine(room)}
  else if(family==='vault'){service(room);valuables(room)}
  else if(family==='crafts')crafts(room)
  else if(family==='post')postOffice(room)
  else if(family==='bus')terminal(room)
  else if(family==='station'){
    if(room.profile.code==='yanalova')railHall(room)
    else if(room.profile.code==='old19')oldHall(room)
    else smallHall(room)
  }
  else if(family==='tyres')tyres(room)
  else if(family==='service')serviceRoom(room)
  else if(family==='accessories71')hats71(room)
  else if(family==='fashion')fashionRoom(room)
  else if(family==='tech'&&['audio','climate'].includes(room.profile.kind))equipmentShop(room)
  else if(family==='tech')techRoom(room)
  else if(family==='value')valueShop(room)
  else if(family==='drinks')cooler(room)
  else if(family==='play')playRoom(room)
  else if(room.profile?.confectionery)sweetShop(room)
  else if(room.profile?.code==='narod')buffet(room)
  else if(room.profile?.code==='vkus')freshMarket(room)
  else if(room.profile?.neighbourhood)cornerShop(room)
  else if(room.profile?.hyper)supermarketRoom(room)
  else if(room.counterStyle)counterShop(room)
  else if(family==='food'||(!family&&(['cafe','bakery'].includes(room.shop.category)||(name==='Магнит'&&room.shop.category==='grocery'))))foodRoom(room,()=>{service(room);furnish(room)})
  else if(room.retailStyle?.department==='books')bookRoom(room)
  else if(room.retailStyle?.department==='florist')floristRoom(room)
  else if(room.retailStyle?.department==='wedding')weddingRoom(room)
  else {
    service(room)
    if(family==='mall')mallRoom(room)
    else if(family==='forum')forum(room)
    else if(family==='essen')essenAtrium(room)
    else if(family==='market')room.profile.code==='market59'?marketHall59(room):bazaar(room)
    else furnish(room)
  }
  if(room.tenant?.sverdlova51==='passage'&&room.tenant.type==='tailor')tailor51(room)
  if(room.tenant?.market59==='arcade'&&room.tenant.type==='watchmaker')counterClocks(room)
  if(room.tenant?.nagorny50)details50(room)
  if(room.tenant?.petrovaUnit)petrovaDetails(room)
  shadows(room)
}
