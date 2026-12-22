import {closedAt} from '../geo/opening-hours.js'
import {receipt,underFire} from '../kerb-sales.js'
import {venue} from './venues.js'
import {foodCode} from './food-profiles.js'
import {cuisine} from './food-print.js'
import {shelf,relabIds,foodLabel,productIds,cooked} from './food-shelf.js'

// Every wrapped item has a unique save key. The first group keeps the
// titles of the food the player may still be carrying from a previous save.
const cards=new Map()
function card(id,art,title,price,heal,extra={}){
  const o=Object.freeze({id,art,title,price,heal,...foodLabel(id),...extra})
  cards.set(id,o)
}
card('berry','berry','Брусничный морс',85,13)
card('herbs','herbs','Чай с чабрецом',70,11)
card('cocoa','coffee','Какао с корицей',145,21)
card('coffee','coffee','Капучино',115,17)
card('lemon','lemon','Лимонад с мятой',100,15)
card('apple','apple','Яблоки из сада',105,17)
card('loaf','loaf','Бородинский хлеб',105,18)
card('bun','bun','Слойка с яблоком',90,14)
card('poppy','bun','Рулет с маком',120,17)
card('honey','honey','Медовик',165,24)
card('sweet','sweet','Уяча с мёдом',155,23)
card('pie','pie','Пирог с капустой',140,23)
card('local','cakes','Коман-мелна',245,36)
card('berryPie','cakes','Блин с малиной',205,31)
card('chicken','wrap','Блин с курицей',210,33)
card('waffles','waffles','Вафли с ягодами',235,35)
card('beef','dumplings','Подкоголи с мясом',285,44)
card('curd','dumplings','Подкоголи с творогом',250,38)
card('potato','dumplings','Подкоголи с картошкой',235,36)
card('salad','salad','Салат с тыквой',155,23)
card('fries','fries','Картофель фри',130,19)
card('burger','burger','Чизбургер',230,35)
card('sandwich','sandwich','Сэндвич с сыром',170,26)
card('kebab','wrap','Кебаб в лаваше',275,40)
card('cheese','cheese','Сырная тарелка к чаю',220,33)
card('milk','milk','Ряженка',90,14)
card('curds','cakes','Сырники со сметаной',195,29)
card('pizza','pizza','Пицца с грибами',265,39)
card('roman','pizza','Римская пицца',285,42)
card('sushi','sushi','Роллы с лососем',360,49)
card('cucumber','sushi','Роллы с огурцом',225,33)
card('ear','soup','Уха из судака',330,47)
card('soup','soup','Суп с лапшой',190,30)
card('beet','beet','Борщ со сметаной',205,31)
card('mash','mash','Котлета с пюре',255,38)
card('grill','grill','Шашлык с овощами',415,55)
card('tea','herbs','Облепиховый чай',105,16)
card('cream','cream','Пломбир в стаканчике',85,12)
card('jam','sweet','Брусника в сиропе',150,23)
card('kit','kit','Дорожный меднабор',325,43,{medical:true})
card('patch','patch','Набор пластырей',125,16,{medical:true})
card('pack','pack','Перевязочный пакет',220,29,{medical:true})
card('cheburek','crescent','Чебурек с мясом',165,29)
card('pocket','crescent','Чебурек с сыром',150,25)
card('cone','cone','Рожок с карамелью',115,17)
card('sundae','sundae','Эскимо в шоколаде',105,15)
card('nuts','nuts','Горсть орехов',110,19)
card('fruit','fruit','Курага и изюм',95,16)
card('pumpkin','latte','Тыквенный латте',165,25)
card('bagel','bagel','Бублик с кунжутом',75,12)
card('pho','pho','Фо бо с зеленью',315,46)
card('nem','wrap','Нэмы с овощами',225,32)
card('shell','shell','Мидии в сливках',425,54)
card('pilaf','pilaf','Плов с барбарисом',275,41)
card('flat','bagel','Горячая лепёшка',85,13)
card('manti','knots','Манты с тыквой',240,37)
card('knots','knots','Хинкали с зеленью',310,46)
card('boat','boat','Хачапури по-аджарски',330,47)
card('strips','strips','Стрипсы в панировке',195,29)
card('baguette','baguette','Сэндвич с индейкой',215,32)
card('citrus','lemon','Апельсиновый фреш',145,21)
card('donut','donut','Две пышки с пудрой',95,16)
card('cake','cake','Чизкейк с манго',235,35)
card('dog','dog','Хот-дог с горчицей',185,28)

for(const o of [...shelf,...cooked.values()]){
  if(cards.has(o.id))throw Error('Повтор кода товара '+o.id)
  cards.set(o.id,Object.freeze(o))
}
const byTitle=new Map([...cards.values()].map(item=>[item.title,item]))
if(byTitle.size!==cards.size)throw Error('Повтор названия товара')
const menus={
  relab:relabIds,
  blin:'chicken berryPie curds tea',crepes:'chicken local berryPie tea',pod:'beef potato curd berry',
  local:'local beef sweet berry',bread:'bun loaf pie tea',cakes:'honey sweet waffles coffee',
  coffee:'coffee honey cocoa bun',waffles:'waffles sandwich coffee cocoa',sushi:'sushi cucumber tea lemon',
  pizza:'pizza roman salad lemon',fast:'burger fries sandwich lemon',grill:'grill kebab salad berry',
  canteen:'beet mash salad berry',bistro:'soup mash curds herbs',dining:'ear grill salad herbs',
  bar:'berry fries cheese lemon',sweet:'cream waffles honey cocoa',market:'apple sandwich bun milk',
  stall:'apple jam berry pie',dairy:'milk cheese curds sweet',fresh:'sandwich mash pie berry',
  cheese:'cheese milk curds berry',tea:'tea herbs honey jam',drinks:'berry lemon tea coffee',
  house:'bun poppy loaf herbs', bakes:'poppy pie tea bun', fish:'ear pie herbs sandwich',
  fuel:'coffee sandwich bun lemon',road:'coffee dog baguette lemon',driver:'coffee baguette donut citrus',
  pharmacy:'kit patch pack',simple:'beet beef roman salad',
  takeaway:'roman pie salad berry',
  shawarma:'wrapChicken wrapBig fries berry airan still cola black',
  ice:'cream cone sundae lemon',vegetables:'apple nuts fruit jam',loaves:'loaf poppy bagel bun',
  stand:'coffee pumpkin cocoa bun',cheburek:'cheburek pocket tea berry',
  machine:'coffee cocoa tea',
  silk:'pilaf manti flat tea',hanoi:'pho nem salad lemon',georgia:'knots boat grill herbs',
  sea:'shell ear salad citrus',supper:'ear grill salad cake',chick:'strips fries burger lemon',
  fusion:'sushi pizza cucumber tea',sub:'baguette sandwich salad citrus',rings:'donut coffee cocoa tea',
  deep:'cake pumpkin citrus sandwich',
  riverbank:'beet potato sweet berry',
}
const locations=Object.freeze({
  grocery:'market',produce:'stall',dairy:'dairy',deli:'fresh',bar:'bar',drinks:'drinks',
  fuel:'fuel',pharmacy:'pharmacy',
})
export const carryingLimit=4
export const foodCapacity=g=>carryingLimit+(g.inventory?.['Городской рюкзак']>0?4:0)
function catalogue(t,code,window=false){
  return productIds(t,code,menus[code],window).map(id=>cards.get(id))
}
function menuFor(g){
  const t=g.tenant
  if(!t||!g.room||g.room.suite||g.room.screen)return
  const type=t.type,category=g.room.shop.category
  if(t.name==='Fix Price'&&category==='retail')return 'market'
  if(type==='bar'&&t.name==='ReLab')return 'relab'
  if(type==='fuel'&&g.room.profile?.family==='fuel')return g.room.profile.menu
  if(type==='museum'&&g.room.profile?.family==='sernur')return 'cheese'
  if(type==='tea')return 'tea'
  if(type==='ice_cream')return 'sweet'
  if(type==='beekeeper')return 'tea'
  if(type==='dairy'&&/сыр|семол/iu.test(t.name))return 'cheese'
  if(type==='seafood')return 'fish'
  if(category==='cafe'||category==='bakery'){
    if(type==='events_venue')return
    if(g.room.profile?.menu)return g.room.profile.menu
    const code=foodCode({tenant:t,shop:g.room.shop,scene:g.room.scene,profile:g.room.profile})
    if(code==='simple')return g.room.profile?.line==='take'?'takeaway':'simple'
    if(code==='khleb')return 'house'
    if(code==='favorite'||code==='flour')return 'bakes'
    return cuisine(code)
  }
  return locations[category]
}

export function careMode(tenant){
  if(!tenant||venue(tenant).label!=='Регистратура')return
  if(tenant.type==='optometrist'||/офтальм|зрения|глаз/iu.test(tenant.name))return 'sight'
  if(tenant.type==='dentist'||/стоматолог/iu.test(tenant.name))return 'smile'
  if(tenant.type==='laboratory'||/анализа|инвитро|ситилаб/iu.test(tenant.name))return 'focus'
  return 'pulse'
}

export function cuisineTitle(g){
  if(careMode(g.tenant))return 'Услуги'
  const code=menuFor(g)
  if(code==='pharmacy')return 'Аптечный каталог'
  if(code)return code==='market'||['produce','grocery','fuel','drinks','dairy','deli'].includes(g.room.shop.category)?'Продукты и напитки':'Меню'
}
export function localMenu(g){
  // The main counter closes for lunch while adjoining stalls stay open.
  if(g.room?.profile?.festivalHall&&Number.isFinite(g.minutes)&&closedAt(g,g.door,g.tenant))return []
  const hatch=g.room&&g.door?.streetCounter&&windowMenu(g.tenant)
  return catalogue(g.tenant,hatch||menuFor(g),!!hatch)
}
// In the shared hall each hatch owns its own menu. Validate the original
// tenant and the open station again after the UI has been on screen.
export function stationMenu(g,station){
  if(!station?.seller)return localMenu(g)
  const room=g.room
  if(!room?.objects?.includes(station)||!room.door.tenants.includes(station.seller))return []
  if(station.seller.hallStand&&closedAt(g,room.door,station.seller))return []
  if(g.tenant===station.seller&&((room.profile?.hyper&&station.menu==='supermarket')||
    (room.profile?.code==='light'&&station.menu==='light64')||
    (room.profile?.code==='narod'&&station.menu==='cafeteria')||
    (room.profile?.code==='favorite'&&station.menu==='bakes'))){
    const all=localMenu(g)
    return station.sections?all.filter(o=>station.sections.includes(o.section)):all
  }
  if(room.profile?.code==='cinemaEL'&&g.tenant===station.seller&&station.menu==='cinemaEL')
    return ['popcorn','cola','still','applejuice'].map(id=>cards.get(id))
  if(room.profile?.code==='relab'&&g.tenant===station.seller&&station.menu==='relab')return localMenu(g)
  if(room.profile?.code==='fix'&&g.tenant===station.seller&&station.menu==='fixed')return localMenu(g)
  if(room.profile?.code==='yeti'&&g.tenant===station.seller&&station.menu==='yeti')return localMenu(g)
  if((room.station||room.profile?.family==='mall')&&g.tenant===station.seller&&station.menu==='machine')
    return catalogue(station.seller,'machine')
  if(room.profile?.family==='fuel'&&g.tenant===station.seller&&station.menu==='stand')
    return catalogue(station.seller,'stand')
  if(room.profile?.route!=='court'&&!(room.profile?.separateCafe&&g.tenant===station.seller))return []
  return catalogue(station.seller,station.menu)
}

// A hatch and a normal shop door can share a building. The window does
// not create an interior, move the hero, change the controls or touch the till.
function windowMenu(t){
  if(t?.type==='ice_cream'||t?.name==='Мороженое')return 'ice'
  if(t?.type==='greengrocer')return 'vegetables'
  if(t?.type==='bakery')return 'loaves'
  if(t?.type==='cafe')return 'stand'
  if(t?.name==='Чебуречек')return 'cheburek'
}
export function streetMenu(d,t=d?.tenants?.[0]){
  if(!t||!d?.tenants?.includes(t))return []
  const code=d.shawarma65?'shawarma':d.foodTruck?'takeaway':d.streetCounter&&windowMenu(t)
  return catalogue(t,code,true)
}
export function atStreetCounter(g,d,t=d?.tenants?.[0]){
  const o=d?.foodTruck?d:d?.streetCounter,p=g.player
  if(!o||!p||underFire(g,d)||g.world?.doors?.[d.id]!==d||!d.tenants?.includes(t)||g.room||g.cinema||g.raid||g.photo||
    g.dialogue||g.enemies?.length||g.chase?.active||g.life?.inspection||g.life?.yielding||p.ragdoll||
    p.swimming||p.car||p.scooter||p.boat||p.terrace||p.passenger||p.wheelPass||p.ride?.hero||!(p.hp>0))return false
  const x=p.x-o.x,z=p.z-o.z
  return x*o.nx+z*o.nz>0&&Math.hypot(x,z)<1.86&&Math.abs((p.ground||0)-(o.ground||0))<.32
}
export function streetOrder(g,d,t,id,take=false){
  if(!atStreetCounter(g,d,t))return
  const sale=sell(g,streetMenu(d,t).find(o=>o.id===id),take)
  if(sale)receipt(g,d)
  return sale
}

export function pocket(g){
  const items=[]
  for(const [title,n] of Object.entries(g.inventory||{})){
    const item=byTitle.get(title)
    if(item&&Number.isInteger(n)&&n>0)items.push({...item,n})
  }
  return items
}
export function packed(g){
  return pocket(g).reduce((a,b)=>a+b.n,0)
}

export function nearby(g,room,where=room?.counter){
  const p=g.player
  return !!(room&&g.room===room&&where&&p&&p.hp>0&&!p.car&&!p.ragdoll&&!p.swimming&&
    !room.suite&&!room.alarm&&!g.raid&&!g.cinema&&!g.dialogue&&!g.photo&&
    Math.abs((p.ground||0)-(where.ground||0))<.32&&
    Math.hypot(p.x-where.x,p.z-where.z)<(room.counter===where?1.86:1.55))
}
export function shortfall(g,item,take,table=false){
  if(!item||!Number.isFinite(g.money)||g.money<item.price)return 'Не хватает денег'
  if(take&&packed(g)>=foodCapacity(g))return 'Нет места в рюкзаке'
  if(!take&&item.prep)return 'Только с собой · Нужна готовка'
  if(!item.alcohol&&!take&&!table&&g.player.hp>=100)return 'Здоровье полное'
}
function recover(g,item){
  if(item.alcohol)return 0
  const p=g.player,start=p.hp
  p.hp=Math.min(100,p.hp+item.heal)
  return Math.round(p.hp-start)
}

export function order(g,room,id,take=false,station){
  if(!nearby(g,room,station))return
  if(station&&(!room.objects?.includes(station)||!['dining','screen'].includes(station.station)||station.busy))return
  const item=stationMenu(g,station).find(c=>c.id===id)
  const service=!take&&station?.station==='dining'
  const sale=sell(g,item,take,room,service,station?.seller)
  if(sale&&service)station.serve(g,item)
  return sale
}
function sell(g,item,take,room,service=false,seller=null){
  if(!item||shortfall(g,item,take,service))return
  const key=item.title
  g.money-=item.price
  let gained=0
  if(take)g.inventory[key]=(Number.isInteger(g.inventory[key])&&g.inventory[key]>0?g.inventory[key]:0)+1
  else gained=recover(g,item)
  if(room)g.roomLine?.(room.react?.(service?'wait':'buy',seller))
  g.sound.fx('cash')
  g.save()
  return {item,take,gained}
}

export function prepIssue(g){
  const p=g.player
  if(!p||p.hp<=0||p.ragdoll||p.swimming||p.car||p.scooter||p.boat||p.terrace||p.passenger||p.wheelPass||
    p.ride?.hero||p.y>.02||g.raid||g.cinema||g.dialogue||g.photo||g.combat||g.chase?.active||
    g.enemies?.length||g.room?.alarm||g.life?.inspection||g.life?.wanted||g.life?.pending)return 'Найдите спокойное место пешком'
  if(g.room?.kitchen||g.room?.suite)return
  if(!(g.inventory?.['Походная плитка']>0))return 'Нужна походная плитка или номер'
  if(g.room)return 'Выйдите на улицу для готовки'
}
function consume(g,key,n){
  if(n>1)g.inventory[key]--
  else delete g.inventory[key]
}
export function unpack(g,id){
  const item=cards.get(id)
  if(!item||g.player.hp<=0||g.player.ragdoll||g.raid||g.cinema||g.dialogue)return
  const n=g.inventory[item.title]
  if(!Number.isInteger(n)||n<1)return
  if(item.prep){
    if(prepIssue(g))return
    const meal=cooked.get(id)
    consume(g,item.title,n)
    g.inventory[meal.title]=(g.inventory[meal.title]||0)+1
    g.sound.fx('click')
    g.save()
    return {item:meal,prepared:true,gained:0}
  }
  if(!item.alcohol&&g.player.hp>=100)return
  consume(g,item.title,n)
  const gained=recover(g,item)
  g.sound.fx('click')
  g.save()
  return {item,gained}
}
