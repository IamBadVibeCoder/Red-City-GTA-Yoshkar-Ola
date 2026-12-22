import {arcadePlan71} from './arcade71.js'
import {torgUnitPlan} from './torg-units58.js'
import {medUnitPlan} from './med-units57.js'
import {servicePlan55} from './service-rooms55.js'
import {entertainment54} from './essen-rooms54.js'
import {nagornyPlan50} from './nagorny50.js'
import {bathPlan49} from './bath49.js'
import {tradePlan48} from './trade48.js'
import {baumanaPlan} from './baumana46.js'
import {activityProfile} from './west-clubs46.js'
import {petrovaPlan} from './petrova-venues44.js'
import {innPlan} from './inn-plan.js'
import {stationPlan} from './station-plan.js'
import {motorPlan} from './motor-profile.js'
import {nightPlan} from './night-plan.js'
import {giftPlan} from './gift-plan.js'
import {valuablesPlan} from './valuables.js'
import {retailProfile} from './retail-profiles.js'
import {serviceProfile} from './service-profile.js'
import {mediaPlan} from './media-profile.js'
import {readingPlan} from './reading-profile.js'
import {salonPlan} from './salon-profile.js'
import {beautyPlan} from './beauty-profile.js'
import {hardwarePlan} from './hardware-profile.js'
import {decorPlan} from './decor-profile.js'
import {campusPlan} from './campus-plan.js'
import {sportPlan} from './sport-plan.js'
import {stagePlan} from './stage-plan.js'
import {collectionPlan} from './collection-plan.js'
import {openDayPlan} from './open-day-plan.js'
import {archivePlan} from './archive-room.js'
import {carePlan} from './care-plan.js'
import {skyPlan} from './sky-room.js'
import {fashionProfile} from './fashion-profile.js'
import {techProfile} from './tech-profile.js'
import {dispensaryPlan} from './dispensary.js'
import {pickupPlan} from './pickup.js'
import {parcelBrand} from '../geo/parcels.js'
import {foodProfile} from './food-profiles.js'
import {supermarket} from './food-supermarket.js'
import {cafeteriaProfile} from './food-cafeteria.js'
import {wowPlan} from './wow-land.js'
// Named rooms are selected by tenant and address, never by the position of a
// door in the current export. Only the public part of a building is furnished.
// All dimensions are estimates, see docs/interiors.md for visual sources.
const parcel=(code,w,d,color,desk,curtain,side,seat,extras={})=>({
  family:'parcel',code,w,d,h:3.2,color,desk,curtain,side,seat,accent:0x16803b,...extras
})
const branches={
  'улица Машиностроителей, 70':parcel('yla43',5.35,10.6,0xcacccd,0x848786,0x90959b,-1,0xafb4ae,{screen:0x029c78,marble:true,plants:true}),
  'Красноармейская улица, 115':parcel('yla8',6.3,6.65,0xb6dca5,0xa5aaa7,0x6dad5d,1,null,{screen:0x00916e,blinds:0xe6c6a9,radiator:true}),
  'улица Логинова, 2':parcel('yla6',6.65,7,0xb3d894,0xf2eee6,0x202126,-1,0x6b5753,{screen:0xeb981f,wood:true,plants:true,scale:true}),
  'улица Дружбы, 77':parcel('yla44',6.8,7.4,0xe9e9e9,0x9aca30,0x191b21,-1,0x211d22,{screen:0x98c424,black:true,wood:true,plants:true,blinds:0xb8d582}),
  'улица Лебедева, 59':parcel('yla42',5.2,9.7,0xe0e2e4,0xe7e9e6,0x1e5031,1,0xededeb,{screen:0x009937,cooler:true,scale:true,partition:true}),
  'улица Петрова, 1':parcel('jla4',5.8,7.1,0xf4eee1,0xb8996c,0x0b7455,-1,null,{feature:0x198f24,screen:0xe6871c,plants:true}),
  'улица Петрова, 29':parcel('yla45',7.9,7.7,0xe5e5e2,0xf8f8f6,0x19753b,1,null,{feature:0xf9f8f1,screen:0x3e9fbb,shelf:true,cooler:true,plants:true}),
  'Советская улица, 168А':parcel('yla3',5.68,7.3,0x89d7be,0xc3c7c7,0x177446,1,0x457b92,{cooler:true,mat:true}),
  'улица Якова Эшпая, 137':parcel('yla5',7.32,8.35,0xf0dfc7,0xeae3d2,0x298130,-1,0xbd2020,{screen:0x407894,blinds:0xeab263,plants:true,strip:true}),
}
const kiosk={family:'crafts',evidence:'part',sideEntry:true,w:3.58,d:10.91,h:3.2,color:0xe7e2da,accent:0xa5303b}
const medPost={family:'post',code:'425200',w:7.46,d:7.67,h:3.26,color:0xe9e5d7,accent:0x274896}
const villagePost={
  ruem:{...medPost,code:'425231',settlement:'Руэм',w:8.61,d:8.66,h:3.34,evidence:'analogue'},
  mail:{...medPost,code:'424920',settlement:'Пемба',w:8.08,d:8.51,h:3.42,evidence:'analogue'},
  kuyarMail:{...medPost,code:'424930',settlement:'Куяр',w:7.36,d:7.18,color:0xead8b4,evidence:'analogue'}
}
const wheels={family:'tyres',w:11.4,d:9.55,h:3.53,color:0xc2bfb5,accent:0x252327}
const forum={family:'forum',w:12.45,d:43.9,h:3.47,accent:0x225787,color:0xe9e4dc,
  ceiling:0x494848,grid:.147,rib:0x817d7b}
const essen={family:'essen',code:'essen54',w:154,d:82,h:12.81,evidence:'part',color:0xeae9e6,accent:0xb03560,
  blind:true,linear:true,grid:.803,rib:0xbfbdb8,ceiling:0x858480,tileSpan:4.214}
const market={family:'market',w:32.5,d:29.6,h:5.42,color:0xe6e1d6,accent:0x35753f}
// Visitor rooms only. The branch schedules are documented, the desks
// and finishing in these four Semyonovka offices are approximations.
const reception={
  admin:[6.54,8.35,0x446764,0xe9e5d7,0xb7b4af],mfc:[6.37,7.17,0xac3c2d,0xf6efde,0xd1c2ac],
  police:[6.46,8.92,0x28528b,0xe5e7ec,0xbac1c5],housing9:[7.59,8.5,0x72603d,0xe9e3dc,0xc0b39e]
}
export function identify(door,t){
  if(t?.orayaEast75==='roads'&&door.b?.id===868)return {
    family:'office75',code:'roads75',w:8.63,d:10.24,h:3.47,evidence:'exterior',
    accent:0x812d35,color:0xe2d6c6,tiles:0xb4a69e,ceiling:0xf9f4eb,grid:.602,blind:true}
  if(t?.orayaEast75==='norwood'&&door.b?.id===868)return {
    family:'office75',code:'norwood75',w:6.457,d:7.3,h:3.237,evidence:'analogue',
    accent:0x325649,color:0xe5e4d7,tiles:0xd0c3b4,ceiling:0xf4f3ef,grid:.582,blind:true}
  if(t?.oraya74==='pool'&&door.b?.id===13555)return {
    family:'aqua74',code:'akula74',w:10.45,d:11.5,h:3.36,evidence:'part',
    accent:0x178398,color:0xd9eef2,tiles:0xebede8,ceiling:0xf2f1e8,grid:.62,blind:true}
  if(door?.proletarskaya72?.key==='ortho'&&t?.name==='Йошкин КотоХод')return {
    family:'kotohod',code:'cats72',w:7.88,d:9.476,h:3.446,evidence:'part',
    accent:0x53908a,color:0xbbd8cc,tiles:0xd9cec0,ceiling:0xf4eee5,grid:.59}
  if(door?.proletarskaya72?.key==='meat'&&t?.name==='ФерМама')return {
    family:'fresh',code:'butcher',w:9.658,d:10.725,h:3.333,evidence:'part',
    accent:0xb12e27,color:0xe9e0d1,tiles:0xcbc5b8,ceiling:0xe8ece9,grid:.577}
  if(t?.eshkinina76==='post')return {
    family:t.type==='post_office'?'post':'pickup',postCounter:true,
    brand:t.type==='outpost'?(t.name==='Ozon'?'ozon':'wb'):undefined,
    side:1,code:'424033',settlement:'Йошкар-Ола',w:8.557,d:9.035,h:3.46,
    color:0xeeece8,tiles:0xd9d3ca,accent:0x274884,evidence:'analogue'}
  if(t?.eshkinina76==='konica')return {family:'photolab',code:'konica76',w:5.72,d:7.631,h:3.282,
    color:0xe9e6d8,tiles:0xddd8cd,accent:0x11608a,ceiling:0xf3f3f1,evidence:'part',grid:.615}
  if(t?.eshkinina76==='voshod')return {family:'gifts',code:'papers76',w:7.218,d:8.419,h:3.256,
    color:0xf0ebde,tiles:0xe4ddca,accent:0xa35330,ceiling:0xeeeae0,mode:'paint',evidence:'part',grid:.616}
  if(t?.arcade71){
    const plan=arcadePlan71(t)
    if(plan)return plan
  }
  if(door?.kyrli71?.key==='energy'&&t?.type==='office')return {
    family:'energy71',code:'energy71',w:8.729,d:10.243,h:3.393,evidence:'exterior',blind:true,
    tiles:0xd9d3ca,color:0xe9e5d9,accent:0x257255,ceiling:0xf9f8f2}
  if(t?.onar70==='ceilings'&&door?.b?.id===3079)return {
    family:'ceilings70',code:'ceilings70',w:5.76,d:6.784,h:3.267,blind:true,evidence:'analogue',
    color:0xeee7d9,accent:0x315077,tiles:0xd9d3be,ceiling:0xededeb,grid:1.591,tileSpan:1.116}
  if(t?.onar70==='sauna'&&door?.b?.id===8016)return {
    family:'sauna70',code:'sauna70',w:9.82,d:8.641,h:3.214,blind:true,evidence:'part',
    color:0xf0dda8,accent:0xa43d2e,tiles:0xa07153,ceiling:0xf2eee3,tileSpan:1.291}
  if(door?.festival69?.key==='market'&&t?.name==='Йола-маркет')return {
    family:'fresh',code:'yola',sharedHall:true,festivalHall:true,route:'court',
    w:8.424,d:12.27,h:3.294,blind:true,evidence:'hall',tiles:0xd9d3c8,
    ceiling:0xe9e5e2,color:0xcddbb1,accent:0xb77642}
  if(t?.marketUnit65==='panda')return {
    family:'toys',code:'panda65',w:6.8,d:6.735,h:3.263,linear:true,grid:.604,
    evidence:'part',tiles:0xd5c4af,color:0xe2eddf,accent:0x207844,blind:true}
  if(t?.marketUnit65==='ozon')return {
    family:'pickup',code:'oz65',brand:'ozon',title:'OZON',w:6.22,d:7.55,h:3.262,
    side:1,size:'L',berry:false,linear:true,grid:.607,evidence:'hall',
    tiles:0xcac0b2,color:0xe8e8e4,accent:0x1354cd,blind:true}
  if(t?.travel62&&door.id===2124&&door.b?.travel62)return {
    family:'reception',code:'travel62',w:9.06,d:8.82,h:3.64,blind:true,evidence:'part',
    accent:0x15244d,color:0xe9e6df,tiles:0xd9d3c6,ceiling:0xeeeae4,grid:1.027
  }
  if(t?.century61==='main'&&(t.addr||door.b?.addr)==='Кремлёвская улица, 19'){
    const gym=t.type==='sports'&&t.name==='Геркулес',water=t.type==='office'&&t.name==='Царица'
    if(gym||water)return {family:'centuryShop',code:gym?'nutrition61':'spring61',
      w:gym?6.772:5.72,d:gym?7.638:6.828,h:3.24,blind:true,evidence:'part',
      color:0xeeefea,tiles:0xdcd9c8,accent:gym?0x292a31:0x4788ba,ceiling:0xf0f0ef,grid:.605,rib:0xa8a9a4}
  }
  if(t?.market59&&t.type==='marketplace'&&door.b?.retailCentre==='market')return {
    family:'market',code:'market59',w:34.8,d:58.74,h:8.692,blind:true,hall:5.84,evidence:'part',
    color:0xe6e1d6,accent:0x387845,tiles:0xd4b9a2,tileSpan:1.55,grid:1.142,ceiling:0x526158}
  if(t?.market59==='food'&&t.type==='toys')return {
    family:'toys',code:'parrots59',w:7.18,d:10.47,h:3.325,blind:true,evidence:'part',
    color:0xeeefea,tiles:0xd9cdb4,accent:0xb72737,ceiling:0xf0f0ef,grid:.577,rib:0xa8a9a4}
  if(t?.pushkin60&&t.type==='musical_instrument')return {
    family:'music',code:'orfey60',w:6.952,d:8.285,h:3.268,blind:true,evidence:'part',
    color:0xeeefea,tiles:0xd9d3be,accent:0x363534,ceiling:0xf0f0ef,grid:.577,rib:0xa8a9a4}
  if(t?.torg58){
    const plan=torgUnitPlan(door,t)
    if(plan)return plan
  }
  if(t?.medCentres57){
    const plan=medUnitPlan(door,t)
    if(plan)return plan
  }
  if(t?.service55){
    const plan=servicePlan55(door,t)
    if(plan)return plan
  }
  if(t?.sverdlova51==='coop')return {family:'reception',code:'coop34',w:5.873,d:7.178,h:3.2,
    color:0xf0ece0,tiles:0xd0cec5,accent:0xaf242c,ceiling:0xeeeae4,rib:0xb8b6b1,grid:.616,evidence:'analogue'}
  if(t?.sverdlova51==='tasty')return {family:'counter',code:'town32',w:5.67,d:6.651,h:3.215,
    color:0x28272a,tiles:0x716966,accent:0x252326,ceiling:0x443b3c,rib:0x494848,grid:.62,evidence:'part'}
  if(t?.nagorny50){
    const p=nagornyPlan50(t)
    if(p)return p
  }
  if(t?.publicBath49&&t.type==='sauna')return bathPlan49
  if(t?.trade48){
    const profile=tradePlan48(t)
    if(profile)return profile
  }
  if(door?.baumana){
    const place=baumanaPlan(door,t)
    if(place&&door.baumana==='parts'){
      const model=serviceProfile(door,t)
      return {...model,w:place.w,d:place.d,accent:place.accent,benchParts:true}
    }
    if(place)return place
  }
  if(t?.surok==='ozon')return {family:'pickup',code:'ozSurok',brand:'ozon',title:'OZON',
    w:5.2,d:6.4,h:3.2,side:1,size:'S',berry:false,accent:0x154d9e,color:0xdfdbd9,
    evidence:'hall',blind:true,linear:true,grid:.605,rib:0xb8b8b2,ceiling:0xf2eee8,tiles:0xd9d3c6}
  if(t?.surok==='mail')return {...medPost,code:'424901',settlement:'Сурок',w:6.14,d:7.31,evidence:'analogue'}
  if(t?.surok==='pharmacy')return {family:'dispensary',code:'mar48',w:6.52,d:8.38,h:3.2,
    side:1,accent:0x348358,color:0xeeeae0,tiles:0xd0bea7,linear:true,
    evidence:'analogue',ceiling:0xf1eee8,rib:0xb0a595}
  if(t?.azanovo==='ozon')return {family:'pickup',code:'ozAzanovo',brand:'ozon',title:'OZON',
    w:4.73,d:6.16,h:3.2,side:1,size:'S',berry:false,accent:0x154d9e,color:0xdfdbd9,
    evidence:'hall',blind:true,linear:true,grid:.603,rib:0xb8b8b2,ceiling:0xf2eee8,tiles:0x9c9478}
  if(t?.azanovo==='mail')return {...medPost,code:'425225',settlement:'Азаново',w:6.17,d:8.25,evidence:'analogue'}
  const activity=entertainment54(t)||activityProfile(t)
  if(activity)return activity
  if(t?.peledysh==='hall'||t?.peledysh==='yola'||t?.peledysh==='tea'){
    const yola=t.peledysh!=='hall',tea=t.peledysh==='tea'
    return {family:tea?'drinks':yola?'fresh':'peledysh',code:tea?'tea62':yola?'yola62':'hall62',sharedHall:true,route:'court',evidence:'hall',
      w:yola?7.636:22.6,d:yola?9.08:11.86,h:3.2,blind:true,grid:.597,rib:0xb8b3ab,
      color:yola?0x68605b:0xe6e1d7,tiles:yola?0xe4ded3:0xf5eddb,checker:yola?false:'squares',
      ceiling:0xe9e6db,accent:yola?0xb33832:0xd9a830}
  }
  if(t?.peledysh==='zdrav'||t?.peledysh==='plus'){
    const plus=t.peledysh==='plus'
    return {family:'dispensary',code:t.peledysh+'62',w:plus?6.6:7.11,d:plus?8.23:8.714,h:3.2,
      side:plus?-1:1,accent:plus?0x247958:0x155f98,color:0xefefed,tiles:0xd0bea7,linear:true,
      evidence:plus?'chain':'hall',ceiling:0xf3f3f0,rib:0xafb2b1}
  }
  if(t?.peledysh==='bar')return {family:'night',mode:'tap',code:'bar62',evidence:'analogue',
    w:6.82,d:8.98,h:3.2,accent:0xbfa263,color:0x5b463e,chair:0x402c28,ceiling:0x343130,
    tiles:0xa88466,rib:0x312c29,linear:true,blind:true,grid:1.291,bpm:0}
  if(t?.peledysh==='akkond')return {family:'food',code:'akkond',w:7.804,d:8.633,h:3.2,evidence:'part',
    accent:0x90352c,color:0xf1eddb,tiles:0xd6c4ac,ceiling:0xf2eee6,linear:true,grid:.603,
    rib:0xc2b7ae,hyper:true,menu:'sweet',confectionery:true}
  if(t?.peledysh==='ozon')return {family:'pickup',code:'oz62',brand:'ozon',title:'OZON',
    w:5.687,d:6.79,h:3.2,side:1,size:'M',berry:false,accent:0x1265b8,color:0xefece7,
    evidence:'hall',linear:true,grid:.597,rib:0xb6b0a7,ceiling:0xe6e1d9,checker:'squares',tiles:0xf5eddb}
  if((t?.retail47==='plus'||t?.trade48==='farmari')&&t.type==='photo'&&t.name==='Киви Фото')
    return {family:'photolab',code:'kiwi61',w:5.627,d:6.873,h:3.244,color:0xf3ecd1,tiles:0xe6dbb8,accent:0xb98a1d,evidence:'goods',grid:.612}
  if(t?.petrovaUnit){
    const profile=petrovaPlan(door,t)
    if(profile)return profile
  }
  if(t?.poleUnit==='office'||t?.poleUnit==='auto'){
    const auto=t.poleUnit==='auto'
    return {family:'reception',code:t.poleUnit,w:auto?5.87:6.741,d:auto?7.636:9.362,h:3.27,
      accent:auto?0x304938:0x742f2a,color:auto?0xe4e6db:0xeee3d9,tiles:0xc7bdae,evidence:'analogue',
      grid:.601,ceiling:0xf0f0eb,rib:0x9d9a98,linear:true}
  }
  if(t?.poleUnit==='cloud')
    return {family:'counter',code:'cloud19',w:5.54,d:7.087,h:3.26,color:0xe7e2da,tiles:0xcbc8bf,
      accent:0x292929,linear:true,evidence:'hall'}
  if(t?.source==='semshops43'&&['pet24','vape24','smoke1'].includes(t.semUnit)){
    const pet=t.semUnit==='pet24'
    return {family:'counter',code:t.semUnit,w:pet?7.62:5.54,d:pet?9.248:6.881,h:3.283,
      color:pet?0xe1e7d8:0xe9e9e5,tiles:0xd9d3c7,accent:pet?0x38625a:0x292929,linear:true,
      evidence:t.semUnit==='vape24'?'hall':'analogue'}
  }
  if(t?.semUnit&&Object.hasOwn(reception,t.semUnit)){
    const [w,d,accent,color,tiles]=reception[t.semUnit]
    return {family:'reception',code:t.semUnit,w,d,h:3.26,accent,color,tiles,evidence:'analogue',
      grid:.601,ceiling:0xf0f0eb,rib:0x9d9a98,linear:true}
  }
  if(t?.type==='post_office'&&door.b?.id===7404&&door.id===1057)return villagePost.ruem
  if(t?.type==='post_office'&&villagePost[t.frontierUnit])return villagePost[t.frontierUnit]
  if(t?.type==='indoor_playground'&&t?.name==='Wow Land')return wowPlan
  const floor=supermarket(door,t)
  if(floor)return floor
  const pickup=parcelBrand(t)
  if(pickup==='cdek')return branches[t.addr||door.b?.addr]??parcel('generic',5.9,7.3,0xe5e4db,0x098255,0x383934,1,0x7d8171,{evidence:'chain',scale:true})
  if(pickup||t?.type==='outpost')return pickupPlan(door,t,pickup||'neutral')
  const station=stationPlan(door,t)
  if(station)return station
  const motor=motorPlan(door,t)
  if(motor)return motor
  if(t?.source==='sky17'&&door.b?.seventh&&t.name==='Седьмое небо')return skyPlan
  const hardware=hardwarePlan(door,t)
  if(hardware)return hardware
  const decor=decorPlan(door,t)
  if(decor)return decor
  const campus=campusPlan(door,t)
  if(campus)return campus
  const sport=sportPlan(door,t)
  if(sport)return sport
  const openDay=openDayPlan(door,t)
  if(openDay)return openDay
  const archive=archivePlan(door,t)
  if(archive)return archive
  const beauty=beautyPlan(door,t)
  if(beauty)return beauty
  const salon=salonPlan(door,t)
  if(salon)return salon
  const care=carePlan(door,t)
  if(care)return care
  if(t?.type==='library')return readingPlan(door,t)
  const media=mediaPlan(door,t)
  if(media)return media
  const inn=innPlan(door,t)
  if(inn)return inn
  const night=nightPlan(door,t)
  if(night)return night
  const stage=stagePlan(door,t)
  if(stage)return stage
  const collection=collectionPlan(door,t)
  if(collection)return collection
  if(['bank','financial','money_lender','pawnbroker','jewelry','watchmaker'].includes(t?.type))return valuablesPlan(door,t)
  const retail=retailProfile(door,t)??fashionProfile(door,t)??techProfile(door,t)
  if(retail)return retail
  if(t?.type==='pharmacy')return dispensaryPlan(door,t)
  const address=t?.addr||door.b?.addr
  if(t?.type==='museum'&&address==='улица Эшкинина, 10А'&&
     ['Музей истории и археологии','Национальный музей Марий Эл'].includes(t.name))
    return {family:'museum',code:'archaeology',evidence:'part',floors:['analogue','part','part'],
      w:18.6,d:17.4,h:9.9,grid:.635,rib:0xa69b88,linear:true,color:0xe9e0d2,tiles:0xd9c8b3,accent:0x732f2c}
  if(t?.type==='arts_centre'&&/^Национальная художественн?ая галерея$/.test(t.name)&&address==='Ленинский проспект, 24')
    return {family:'culture',code:'len24',evidence:'part',w:32.4,d:20.8,h:7.65,grid:1.074,rib:0xf0f0ee,linear:true,color:0xdae4dc,accent:0x893530,ceiling:0xf2eee6}
  if(t?.name==='ЗАГС'&&t.type==='government'&&address==='улица Медведево, 50А')
    return {family:'culture',code:'med50',evidence:'part',w:14,d:15.4,h:6.37,grid:.629,rib:0xf0e3d5,linear:true,color:0xf7e4d7,accent:0x98556b,ceiling:0xf6f1ea}
  if(t?.type==='theatre'&&door.b?.drama)
    return {family:'foyer',code:'konstantinov',evidence:'part',w:24.6,d:14.5,h:7.363,grid:.819,rib:0xc9c1b6,linear:true,tiles:0xd4c0ac,color:0xe7d0bc,accent:0x653638,ceiling:0xf4eee4}
  if(t?.name==='Башня'&&t.type==='gallery'&&address==='площадь Пресвятой Девы Марии, 1')
    return {family:'exhibit',evidence:'part',code:'tower',w:11.6,d:12.8,h:3.6,linear:true,grid:.6,tiles:0xbc9e89,color:0xefede9,accent:0xb54b31,ceiling:0x534d48,rib:0xd9d8d6}
  if(t?.name==='Слобода'&&t.type==='shop'&&address==='Красноармейская слобода, 57А')
    return {family:'marine',evidence:'analogue',w:11.2,d:11.7,h:3.74,color:0xdfdbca,accent:0x224658}
  if(t?.name==='Марийские сувениры'&&Math.hypot(t.x+558.5,t.z-1287.3)<2)return kiosk
  if(t?.type==='information'&&t?.source==='i-ola-visit'&&address==='Патриаршая площадь')
    return {family:'visitor',evidence:'part',code:'tourist',w:9.83,d:7.684,h:3.48,
      grid:.606,color:0xf5f2ee,ceiling:0xf4f3ef,rib:0xd9dbd8,wood:true,linear:true,accent:0xb52725}
  const gift=giftPlan(door,t)
  if(gift)return gift
  if(t?.name==='Йошкар-Ола 425200'&&address==='Советская улица, 10')return medPost
  if(t?.name==='63 Колеса'&&Math.hypot(t.x+659.9,t.z-2331.4)<4)return wheels
  if(t?.name==='Форум'&&address==='улица Карла Маркса, 99')return forum
  if(t?.name==='Эссен'&&address==='улица Кирова, 6')return essen
  if(t?.name==='Центральный рынок'&&address==='Первомайская улица, 115')return market
  if(t?.type==='tobacco'||t?.type==='e-cigarette'){
    const oak=/tasty cloud/i.test(t.name),ochre=/smoke line/i.test(t.name)
    const sov=t.sovetskaya69==='smoking'&&t.name==='Smoking Shop'
    const side=door.id%2?1:-1
    return {family:'counter',code:'accessories69',side,double:oak||ochre||!sov&&door.id%3===0,
      w:sov?5.23:oak?5.62:5.74,d:sov?6.48:ochre?7.56:6.837,h:3.237,
      accent:ochre?0x56301f:0x28272a,color:ochre?0xd29339:sov?0x898683:0xe4dfd4,
      frame:oak?0xa58055:ochre?0x53433c:sov?0x695342:0x474647,
      tiles:0xbab5b0,grid:.62,rib:0xbbb9b6,ceiling:0xe8e6e1,linear:true,
      evidence:oak||ochre?'chain':'analogue'}
  }
  return cafeteriaProfile(door,t)??serviceProfile(door,t)??foodProfile(door,t)
}
