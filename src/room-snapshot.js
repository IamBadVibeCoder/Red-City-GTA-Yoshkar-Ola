import {formerFlower72} from './geo/kyrli72.js'
import {formerKyrliHall} from './geo/kyrli71.js'
import {formerFriends68} from './geo/friends68.js'
import {formerMedical} from './geo/medical65.js'
import {previousRow64} from './geo/lieb-row64.js'
import {formerPavilion64} from './geo/pavilion64.js'
import {formerCherry64} from './geo/chernyakova64.js'
import {formerTaps63,tapNames63} from './geo/taps63.js'
import {formerColiseumHall} from './geo/coliseum62.js'
import {formerCenturyHall} from './geo/century61.js'
import {formerPushkinHall} from './geo/pushkin60.js'
import {formerMarketHall} from './geo/market59.js'
import {formerTorgHall} from './geo/torg58.js'
import {formerMedvedevHall} from './geo/med-centres57.js'
import {formerServiceHall} from './geo/service55.js'
import {earlierTowers50} from './geo/twin-towers50.js'
import {previousHillside} from './geo/hillside49.js'
import {earlierUraeva} from './geo/mirny-shops48.js'
import {earlierKirova15,renamedKirova15} from './geo/municipality48.js'
import {previousStationShop} from './geo/station-venues47.js'
import {earlierChavayna} from './geo/chavayna32.js'
import {earlierMalls,replacedMalls} from './geo/malls46.js'
import {previousSports} from './geo/sport45.js'
import {earlierPetrovaMarket} from './geo/petrova-market44.js'
import {earlierStadiumShops} from './geo/stadium-blocks45.js'
import {earlierPetrovaShops} from './geo/petrova-venues44.js'
import {earlierPolevayaShops} from './geo/polevaya-venues43.js'
import {earlierShops} from './geo/sem-shops43.js'
import {dist} from './geo/index.js'
import {diningRenames} from './geo/dining41.js'
import {cosmeticRenames} from './geo/cosmetic-shops41.js'
import {makeRoom} from './venue-loader.js'

const position=p=>({x:p.x,z:p.z,yaw:p.yaw,ground:p.ground||0})
function where(door,tenant,p){
  return {id:door.id,x:door.x,z:door.z,type:tenant.type,name:tenant.name,
    floor:tenant.floor,position:position(p)}
}
export function roomSnapshot(g){
  if(!g.room||!g.tenant||!g.door||g.raid||g.room.alarm||g.reception||g.show||g.cinema||
    g.dialogue||g.player.hp<=0||g.player.ragdoll||g.life.wanted||g.life.pending)return
  const hall=g.lobby
  return {...where(g.door,g.tenant,g.player),view:g.cameraYaw,pitch:g.pitch,
    lobby:hall?where(hall.door,hall.tenant,hall.position):undefined}
}

// Store names or classifications can change without moving the doorway. Restrict
// legacy matches to an exact branch, previous and current name and type.
const renamed=new Map([
  [1161,['Серая зебра','Зебра','bar']],
  [269,['Детский сад №7 «Золушка»','Детский сад №37 «Красная шапочка» · корпус 2','kindergarten']],
  [794,['Детский сад №28 "Золушка"','Детский сад №7 «Золушка»','kindergarten']],
  [1959,["Марий Эл-Фармация","АптекаПлюс","pharmacy"]],
  ...tapNames63,
  [2268,['Йола-маркет','Звениговский','convenience']],
  [2106,['Boxberry','Яндекс Маркет','outpost']],
  [529,['Радар','Радар','shop','car_parts']],
  [1314,['Форсаж-К','Форсаж-К','car_parts','driving_school']],
  [900,['Теннисный корт','Центр гимнастики','sports_centre']],
  [252,['Детский сад № 28 «Белоснежка»','Детский сад №55 «Ёлочка» · корпус на Либкнехта','kindergarten']],
  [1669,['Пункт выдачи','Сайт покупок','outpost']],
  ...diningRenames,
  ...renamedKirova15,
  ...replacedMalls,
  ...cosmeticRenames,
  [744,['Караван','Кафе','cafe']],[1211,['Пятёрочка','Продукты','supermarket']],
  [248,['Fix Price','Fix Price','supermarket','variety_store']],
  [979,['Fix Price','Fix Price','supermarket','variety_store']],
  [28,['Рубль Бум','Рубль Бум','variety_store','chemist']],
  [1245,['Рубль Бум','Рубль Бум','supermarket','chemist']],
])
// Former locations in earlier releases. Only adapt indoor
// snapshots. An outside player or a parked car remains on its own street.
const previousDoors=new Map([
  [794,[1193.399,-1636.643,'Детский сад №28 "Золушка"','kindergarten']],
  [1161,[-5249.2,-58.986,'Серая зебра','bar']],
  [1872,[-5530.833,-254.333,'Пятёрочка','supermarket']],
  [7523,[-5309.018295057225,-209.2214167318291,'Плёс','chemist']],
  [873,[-69.848,4339.729,'Лукойл','fuel']],
  [1955,[1106.702,414.568,"Почтовое отделение №33","post_office"]],
  [1956,[1087.862,466.631,"Магнит","supermarket","Максавит","pharmacy"]],
  [1957,[1089.127,476.66,"М.Косметик","cosmetics","Магнит Косметик","cosmetics"]],
  [1958,[1041.242,581.864,"Поликлиника № 1 · женская консультация","clinic"]],
  [1959,[1067.388,509.768,"Марий Эл-Фармация","pharmacy"]],
  [1960,[1058.875,533.254,"Самолет Плюс","estate_agent"]],
  [159,[-3406.643,-584.802,'Детский сад № 67 «Колокольчик»','kindergarten']],
  [7488,[-8259.44476416,319.15034598,'Руэмская средняя общеобразовательная школа','school']],
  ...formerMedical,
  ...formerPavilion64,
  ...formerCherry64,
  ...formerTaps63,
  [1773,[-658.957,-193.256,'Гимназия №4 им. А.С. Пушкина г.Йошкар-Олы','school']],
  [397,[-384.652,-451.751,'Радуга','shop']],
  [102,[-350.91,-928.674,'Общежитие №1 МарГУ','dormitory']],
  [907,[-246.564,-922.273,'Хлебница','bakery']],
  [7494,[-238.39982632418702,-919.3499378052832,'Сернурский сырзавод','dairy']],
  [432,[82.43,-621.207,'Общежитие Йошкар-Олинского технологического колледжа','dormitory']],
  [378,[419.868,-736.126,'Джек12','driving_school']],
  [2128,[261.709,-847.115,'Ак Барс Банк','bank']],
  [2129,[296.814,-826.28,'Йола-маркет','convenience','Акашево','butcher','Сернурский сырзавод','dairy']],
  [2268,[2863.495,-420.242,'Йола-маркет','convenience']],
  ...earlierTowers50,
  ...previousHillside,
  ...earlierUraeva,
  ...earlierKirova15,
  previousStationShop,
  [528,[-2722.208,-925.014,'Кафе на Баумана','cafe']],
  [529,[-2692.688,-880.563,'Радар','shop']],
  [531,[-2720.259,-891.494,'Лада Деталь','car_parts']],
  [900,[-993.812,-678.854,'Теннисный корт','sports_centre']],
  [205,[3808.479,-684.037,'Пеледыш','supermarket','Ozon','outpost']],
  [206,[3821.074,-697.069,'Йола-маркет','convenience']],
  ...previousSports,
  ...earlierChavayna,
  ...earlierMalls,
  ...earlierPetrovaMarket,
  ...earlierStadiumShops,
  [7493,[3035.351,123.298,'Сернурский сырзавод','dairy']],
  ...earlierPetrovaShops,
  ...earlierPolevayaShops,
  ...earlierShops,
  [1669,[5011.054,-2111.746,'Пункт выдачи','outpost']],
  [2433,[-5860.632,-653.245,'Ozon','outpost']],
  [1265,[5869.42,9904.638,'Куярская средняя школа','school']],
  [1596,[-7996.272,522.159,'Ozon','outpost']],
  [1935,[-8123.404,290.165,'Ozon','outpost','Семол','dairy']],
  [7528,[4670.906,-1754.068,'Плёс','chemist','Fix Price','variety_store']],
  [1087,[236.864,-723.441,'Времена года','department_store']],
  [1521,[-2211.325,-2563.396,'Русалка','mall']]
])
// Shops formerly sharing one doorway now have individual street fronts.
// A save made through the indoor directory must still return to that hall.
function splitEntrance(world,data){
  const s=data.interior
  const match=({old})=>old.id===s.id&&
    old.name===s.name&&old.type===s.type&&Math.hypot(s.x-old.x,s.z-old.z)<.004
  const link=world.sites?.lermontova77?.earlier.find(match)||world.sites?.begemot77?.earlier.find(match)||world.sites?.chavayna76?.earlier.find(match)||world.sites?.orayaEast75?.earlier.find(match)||world.sites?.prokhorova74?.earlier.find(match)||world.sites?.prokhorova73?.earlier.find(match)||world.sites?.prokhorova72?.earlier.find(match)||world.sites?.vasilyeva72?.earlier.find(match)||world.sites?.onar70?.earlier.find(match)||world.sites?.retail47?.earlier.find(match)||world.sites?.trade48?.earlier.find(match)||world.sites?.university49?.earlier.find(match)||world.sites?.nagorny50?.earlier.find(match)||world.sites?.sverdlova51?.earlier.find(match)||world.sites?.kitchen52?.earlier.find(match)||world.sites?.angling53?.earlier.find(match)||world.sites?.service55?.earlier.find(match)||world.sites?.medCentres57?.earlier.find(match)||world.sites?.torg58?.earlier.find(match)||world.sites?.market59?.earlier.find(match)||world.sites?.pushkin60?.earlier.find(match)||world.sites?.century61?.earlier.find(match)||world.sites?.coliseum62?.earlier.find(match)||world.sites?.pivteka63?.earlier.find(match)||world.sites?.mashin63?.earlier.find(match)||world.sites?.saturn64?.earlier.find(match)||world.sites?.remzavod65?.earlier.find(match)||world.sites?.druzhby68?.earlier.find(match)||world.sites?.festival69?.earlier.find(match)||world.sites?.festival70?.earlier.find(match)||world.sites?.kyrli71?.earlier.find(match)||world.sites?.kyrli72?.earlier.find(match)||world.sites?.medvedevo74?.earlier.find(match)||world.sites?.oraya74?.earlier.find(match)||world.sites?.proletarskaya72?.earlier.find(match)||world.sites?.kirova66?.earlier.find(match)||world.sites?.kirpichnaya67?.earlier?.find(match)||world.sites?.ruem66?.earlier.find(match)||world.sites?.pobedy67?.earlier.find(match)||world.sites?.medical67?.earlier.find(match)||world.sites?.stroiteley70?.earlier.find(match)
  if(!link)return
  const {d,t,old}=link
  if(!d.tenants.includes(t)||!(dist(data.location,old)<12))return
  const interior={...s,id:d.id,x:d.x,z:d.z,name:t.name,type:t.type}
  if(s.lobby){
    const hall=world.doors[s.lobby.id]
    if(hall?.id!==old.id||hall.b!==d.b||!(dist(hall,s.lobby)<.004)||
       !hall.tenants.some(v=>v.type==='mall'&&v.name===s.lobby.name))return
    interior.lobby={...s.lobby,relocated:true}
    return {...data,interior}
  }
  const yaw=Math.atan2(-d.nx,d.nz)
  const location={x:d.x+d.nx*1.12,z:d.z+d.nz*1.12,yaw}
  return {...data,interior,location,view:yaw}
}
export function updatedEntrance(world,data){
  const s=data?.interior,old=s?.lobby||s,entry=previousDoors.get(old?.id)
  if(!old||!data.location||data.driving||data.transit||data.rail)return data
  const split=formerFlower72(world,data)||formerKyrliHall(world,data)||formerFriends68(world,data)||previousRow64(world,data)||formerColiseumHall(world,data)||formerCenturyHall(world,data)||formerPushkinHall(world,data)||formerMarketHall(world,data)||formerTorgHall(world,data)||formerMedvedevHall(world,data)||formerServiceHall(world,data)||splitEntrance(world,data)
  if(split)return split
  const site=world.doors[old.id],here=data.location
  const former=site?.previousLobby!=null&&old.type==='residential'
  const d=former?world.doors[site.previousLobby]:
    old.id===531&&old.name==='Лада Деталь'&&old.type==='car_parts'?world.doors[529]:
    old.id===286&&old.name==='Мир книги'&&old.type==='books'?world.sites?.petrovaBooks:
    old.id===7528&&old.name==='Плёс'&&old.type==='chemist'?
    site?.b.doors.find(v=>v.suburb41?.villageUnit==='ples'):site
  if(!d||!Number.isFinite(old.x+old.z))return data
  const prior=site?.previousPorch
  if(!entry&&!(prior&&d.porch&&old.type==='residential'))return data
  const [x,z]=entry||[prior.x,prior.z]
  if(entry){
    const same=(name,type)=>old.name===name&&old.type===type
    const alias=renamed.get(d.id)
    const match=alias&&same(alias[0],alias[2])
    const current=match?alias[1]:old.name,type=match&&alias[3]||old.type
    if(!entry.some((name,i)=>i>=2&&i%2===0&&same(name,entry[i+1]))||
        !d.tenants.some(t=>t.name===current&&t.type===type))return data
  }
  if(Math.hypot(x-old.x,z-old.z)>.004||!(Math.hypot(x-here.x,z-here.z)<12)||dist(d,old)<2)return data
  const moved={...old,id:d.id,x:d.x,z:d.z,name:former?d.label:old.name},yaw=Math.atan2(-d.nx,d.nz)
  const location={x:d.x+d.nx*1.12,z:d.z+d.nz*1.12,yaw}
  let interior=moved
  if(s.lobby){
    // A unit and its lobby may share a relocated door, or have different
    // entrances in the same mall. Validate both old positions independently.
    const unit=world.doors[s.id],prior=previousDoors.get(s.id)
    const alias=renamed.get(s.id)
    const matching=alias&&s.name===alias[0]&&s.type===alias[2]
    const name=matching?alias[1]:s.name,type=matching&&alias[3]||s.type
    const relocated=prior&&unit?.b===d.b&&Math.hypot(s.x-prior[0],s.z-prior[1])<=.004&&
      prior.some((name,i)=>i>=2&&i%2===0&&name===s.name&&prior[i+1]===s.type)&&
      unit.tenants.some(t=>t.name===name&&t.type===type)
    if(d.b.danada46||d.b.chavayna46)moved.relocated=true
    interior=relocated?{...s,x:unit.x,z:unit.z,lobby:moved}:{...s,lobby:moved}
  }
  return {...data,interior,location,view:yaw}
}

function resolve(g,save){
  const door=g.world.doors[save?.id]
  if(!door||door.foodTruck||!Number.isFinite(save.x+save.z)||dist(door,save)>2)return
  const previous=renamed.get(door.id)
  if(previous&&previous[0]===save.name&&previous[2]===save.type){
    const same=door.tenants.find(t=>t.name===previous[1]&&t.type===(previous[3]||save.type))
    if(same)return {door,tenant:same}
  }
  const alt=door.retailEntry?.tenant??door.arcadeEntry
  const tenant=(alt&&alt.name===save.name&&alt.type===save.type?alt:door.tenants.find(t=>t.name===save.name&&t.type===save.type))??
    (door.type==='residential'||door.theme==='residential'||door.porch?{name:door.label,type:'residential'}:null)
  if(tenant&&tenant.type===save.type)return {door,tenant}
}

function locate(g,s){
  const room=g.room,p=g.player
  const q=s.position&&room.balcony?.elevators?.landing(s.position)||s.position
  if(!q||![q.x,q.z,q.ground,q.yaw].every(Number.isFinite)||Math.abs(q.ground)>35)return
  const ground=room.floor?.(q.x,q.z,q.ground)||0
  if(!Number.isFinite(ground)||Math.abs(ground-q.ground)>.38||room.blocked(q.x,q.z,.28,ground))return
  Object.assign(p,{x:q.x,z:q.z,ground,yaw:q.yaw,speed:0})
}

// Rebuild the lobby first so that the exit from an upstairs shop still
// returns to the correct indoor door. Do not trigger quest steps while
// reconstructing the room or replace a good save halfway through.
export function resumeRoom(g,s){
  if(!s||!makeRoom||g.room||g.player.car||g.player.passenger||g.player.scooter||
    g.player.terrace||g.player.boat||g.dialogue||g.life.wanted||g.enemies.length)return false
  const entry=resolve(g,s)
  const first=s.lobby?resolve(g,s.lobby):entry
  if(!entry||!first||dist(g.player,first.door)>12)return false
  g.restoringRoom=true
  try{
    g.enter(first.door,first.tenant)
    if(s.lobby){
      locate(g,s.lobby)
      const unit=g.room.directory?.find(q=>q.tenant===entry.tenant&&q.door===entry.door)
      if(unit&&s.lobby.relocated){
        // A shop that moved upstairs must return to the new shopfront.
        const q=g.room.portals?.find(p=>p.tenant===entry.tenant&&p.door===entry.door)
        if(q&&!g.room.blocked(q.x,q.z,.38,q.ground||0))
          Object.assign(g.player,{x:q.x,z:q.z,ground:q.ground||0})
      }
      if(!unit||!g.enterUnit(unit))return true
    }
    if(g.room.home&&Number.isInteger(s.floor)&&s.floor>1)g.changeFloor(Math.min(s.floor,g.room.home.levels))
    locate(g,s)
    g.cameraYaw=Number.isFinite(s.view)?s.view:g.player.yaw
    if(Number.isFinite(s.pitch))g.pitch=Math.min(1.08,Math.max(-.92,s.pitch))
    return true
  }finally{g.restoringRoom=false}
}
