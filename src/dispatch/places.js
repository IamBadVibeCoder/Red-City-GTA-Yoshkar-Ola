// Fixed landmarks and surveyed entrances in world metres. Do not retain OSM
// array indices across map builds. The name AND the correct block matter.
export const kittensAt = {
  iriska:[93.4,-245.6,'Ириска'], businka:[59.45,98.7,'Бусинка'],
  dymka:[-604,1298.7,'Дымка'], vasily:[760,-452.1,'Василий'],
  murzik:[752.7,30.1,'Мурзик'], barsik:[1123.4,-262,'Барсик'], sberik:[48.8,1176.2,'Сберик'],
}
const anchors={
  ...kittensAt,
  station:[-616,1370], oldBus:[-418,1535], bus:[2524,991], kitchen:[2238,547],
  opera:[27,111], drama:[99,246], concert:[580,137], city:[765,-455],
  cinema:[108,-499], russian:[765,-88], youth:[-2599,-771], pool:[191,1178],
  arena:[1615,-629], olymp:[577,-690], victory:[-1406,-561], sport:[-924,-826],
  market:[-327,96], gallery:[-177,243], lenin:[-551,194], home:[2436,-477],
  square:[1111,-320], quay:[1235.8,-69.3], stadium:[1090,-605], medici:[910.2,20.8],
  park:[89,-242], cat:[-85,306], museum:[263,442], depot:[-769,-1892],
  mall:[2462,648], stadiumSouth:[311,1278], forest:[1865,884], sixth:[-2120,-1124],
  west:[-3476,-906], builders:[-2855,333], south:[-660,2774],
  med:[-5338,84], ruem:[-8050,274], track:[-8290,-401], chekhov:[-6540,-494],
  sidorovo:[-668,4583], nolka:[835,5122], danilovo:[5547,-2984], semen:[6089,-2257],
  znam:[5753,-1301], east:[3938,-1099], senkino:[1393,-4792], air:[1149,-7220],
  road:[720,-5001], mityukovo:[-4545,2291], krylov:[-3476,2196],
}
const venues={
  notes:[-431,168,'Шоу-техника'], school:[-269,-88,'Школа им. Чайковского'],
  library:[-10,-2,'Национальная библиотека им. С. Г. Чавайна'], shop:[-506,226,'Наши книги'],
  bakery:[-327,49,'Мука и фартук'], honey:[478,-118,'Государевы пекарни'],
  croissant:[-479,1307,'Любимая пекарня'], loaf:[2162,-64,'Хлебница'],
  medLoaf:[-5609,99,'Пекарня Медведевского РайПО'], cafe:[-389,276,'Таза лийза'],
  ice:[380,-100,'Кофейня № 5'], sweets:[-425,-466,'Алёнка'],
  souvenirs:[-102,315,'Марийские сувениры'], bike:[-205,-710,'Стиль Жизни'],
  craft:[308,-45,'Музей народно-прикладного искусства'],
  pattern:[548,-170,'Музей марийской вышивки'], archive:[760,-449,'Музей истории города Йошкар-Олы'],
  postcard:[350,126,'Йошкар-Ола 424000'], ink:[-315,-747,'Сашенька'],
  cheese:[1007,399,'Музей сыра'], light:[272,516,'Люстры'],
  watch:[104,-2,'Каменный цветок'], lens:[-516,165,'Хрусталик'],
  flowers:[1973,-689,'Мечта'], optic:[2499,-29,'Взгляд'],
  projector:[2447,600,'Super8'], eastBooks:[2251,-21,'Хорошие Книги'],
  ruemLibrary:[-8031,98,'Руэмская сельская библиотека'], post:[-8138,92,'Почта России'],
  house:[-5350.5,81.7,'Центр досуга и культуры'], medBooks:[-5439,42,'Наши книги'],
  team:[-18.5,-967.9,'In Team 21'], repair:[-7893,379,'База'],
}
const photographs={
  ...Object.fromEntries(Object.entries(kittensAt).map(([id,[x,z]])=>[id,[x,z,1.14,22]])),
  cat:[-85,306.5,1.38,34], clock:[1007,-370,12,105], angel:[830,41,4,66],
  theatre:[1123,-305,9,90], clocktower:[783,22,17,95], cathedral:[884,117,13,98],
  couple:[1117,-280,3.2,45], bruges:[1241.1,-63,7,64],
  cinema:[105.025,-521.35,4.8,78],
}

function entrance(world,id) {
  const [x,z,name]=venues[id]
  const door=world.near(x,z,10,'doors')
    .find(d=>Math.hypot(d.x-x,d.z-z)<7 && d.tenants.some(t=>t.name===name))
  if (!door) throw Error('Нет входа «'+name+'» около '+x+', '+z)
  return {x:door.x,z:door.z,venue:name}
}

// Use wide public streets where possible, but prefer a connected access
// lane to putting a taxi on another block. Avoid tightly enclosed yards.
function street(world,id) {
  const [x,z]=anchors[id] || venues[id]
  const {main,component}=world.network
  const road=s=>s.r.drive && component[s.a.id]===main && s.r.type!=='track' && s.r.type!=='trunk'
  const broad=s=>road(s) && s.r.width>=5.2 && s.r.type!=='service'
  const found=world.nearest(x,z,105,broad)||world.nearest(x,z,125,road)||world.nearest(x,z,520,broad)
  if(!found)throw Error('Нет дороги у '+id)
  return {x:found.x,z:found.z}
}

function pavement(world,id) {
  const [x,z]=anchors[id] || venues[id]
  const path=world.nearest(x,z,58,s=>!s.r.drive && s.r.type!=='steps')
  if(path && !world.blocked(path.x,path.z,.75))return {x:path.x,z:path.z}
  const {s,t}=world.nearest(x,z,300,s=>s.r.drive)
  const side=((z-s.a.z)*s.dx-(x-s.a.x)*s.dz)<0?-1:1
  const offset=(s.r.width*.5+1.6)*side
  return world.safe(s.a.x+s.dx*t-s.dz*offset,s.a.z+s.dz*t+s.dx*offset,.8)
}

export function objectives(world) {
  const streets=new Map()
  const curb=id=>{
    if(!streets.has(id))streets.set(id,street(world,id))
    return streets.get(id)
  }
  return {
    stop(id,passengers,label) {
      return {...curb(id),kind:'stop',radius:16,label,...(passengers==null?{}:{passengers}),
        action:passengers===0?'Высадить':passengers?'Посадить':'Остановиться'}
    },
    drive(id,deadline,label) {
      return {...curb(id),kind:'drive',radius:25,label,action:'Проехать',...(deadline?{deadline}:{})}
    },
    inspect(id,prop,duration,label,action='Осмотреть') {
      return {...pavement(world,id),kind:'inspect',radius:3.6,label,action,duration,prop}
    },
    enter(id,interaction,label) {
      return {...entrance(world,id),kind:'enter',radius:4,label,interaction,action:interaction==='buy'?'Купить':'Найти'}
    },
    photo(id,target,label) {
      const [x,z,y,radius]=photographs[id]
      // Capture goals use absolute height for both framing and visibility.
      const raised=id==='businka'?{y:y+world.floor(x,z),ideal:4.1,surface:.55}:{}
      return {x,z,y,radius,...raised,kind:'photo',target,label,action:'Сделать снимок'}
    },
  }
}
