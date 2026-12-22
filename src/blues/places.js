// Fictional POIs are mounted on the existing city in local metres. The
// pedestrian stop is distinct from the vehicle approach, even on a square.
// [id, district, short name, x, z, view, road x, road z, driving heading]
const anchors=[
  ['poi_ruem_garage','loc_ruem','Бокс №47',-7972,204,0,-7972.07,205.26,1.63],
  ['poi_ruem_pvz','loc_ruem','ПВЗ «У Водонапорки»',-8125.31,288.06,1.74,-8131.9,288.23,0.07],
  ['poi_ruem_diner','loc_ruem','Пельменная «Тракт-12»',-7837.3,404.5,0,-7854.34,507.27,1.69],
  ['poi_bruges_office','loc_bruges_embankment','Офис-особняк «Брюгге-Строй»',1244.48,-21.74,-1.4,1252.5,-18.54,0.35],
  ['poi_bruges_pier','loc_bruges_embankment','Лодочный спуск у моста',996,-294,0,1085.6,-333.4,0.36],
  ['poi_bruges_coffee','loc_bruges_embankment','Кофейня «Вафля и Бюджет»',1304,190,0,1301.34,196.86,1.94],
  ['poi_pat_clock','loc_patriarch_square','Балкон часов',1004,-352,0,1026,-427.82,1.92],
  ['poi_pat_terrace','loc_patriarch_square','Смотровая у фонтана',1045,-306,0,1085.6,-333.4,0.36],
  ['poi_pat_parking','loc_patriarch_square','Подземная стоянка (сектор Б)',1135,-364,3.14,1111.79,-363.38,-2.8],
  ['poi_chav_cat','loc_chavayn_boulevard','Бронзовый Йошкин кот',-85.51,307.91,0.35,-98.29,342.47,-1.22],
  ['poi_chav_yard','loc_chavayn_boulevard','Двор-лабиринт за «Юностью»',310,-98,0,301.89,-77.1,1.94],
  ['poi_chav_vinyl','loc_chavayn_boulevard','Лавка «Кассета и Шнур»',566,-56,0,560.63,-41.83,1.93],
  ['poi_krem_gate','loc_kremlin','Северные ворота',647.93,-433.12,0,648.28,-448.1,1.93],
  ['poi_krem_wall','loc_kremlin','Угловая башня',685,-366,0,715.01,-356.7,-2.84],
  ['poi_krem_fair','loc_kremlin','Ряды ремесленников',603,-338,0,597.84,-323.97,1.92],
  ['poi_somb_pool','loc_sombatkhey','Квартал у бульвара Воинов',1807.03,444.18,-2.79,1811.7,431.88,1.93],
  ['poi_somb_bunker','loc_sombatkhey','Подвал «Короба №7»',2310,151,0,2343.2,223.6,0.38],
  ['poi_somb_clinic','loc_sombatkhey','Кабинет доктора Лебедева',1250,693,0,1242.57,698.5,1.93],
  ['poi_9th_ring','loc_ninth_district','Кольцо 9-го',-2767,-514,0,-2740.85,-515.85,3.07],
  ['poi_9th_boxing','loc_ninth_district','Клуб «Ударный»',-2991,-646,0,-2991.3,-662.85,1.55],
  ['poi_9th_pvz','loc_ninth_district','ПВЗ «Без Возврата»',-2954,-704,3.14,-2933.66,-699.66,3.06],
  ['poi_rem_chop','loc_remzavod','Бокс «Перекид-24»',3550.89,-235.55,-0.7,3556,-231.19,0.77],
  ['poi_rem_substation','loc_remzavod','Подстанция №3',3300.05,-378.48,1.4,3303.51,-379.46,-0.74],
  ['poi_rem_crane','loc_remzavod','Двор старого крана',3191.04,-270.15,2.45,3182.19,-279.09,-2.34],
  ['poi_gom_hub','loc_gomzovo','Сортировочный узел «ПВЗ-Сетка»',-1273,-1292.5,0,-1276.16,-1275.94,1.91],
  ['poi_gom_market','loc_gomzovo','Задворки продуктового',-899.5,-1233.25,-1.05,-898.3,-1222.1,-1.21],
  ['poi_gom_garage','loc_gomzovo','ГСК «Запад»',-1069.8,-1489,-1.57,-1073.84,-1488.82,-3.13],
  ['poi_shir_dam','loc_shiryaikovo','Разворот «Подкова»',1209.47,2177.17,-1.18,1223.54,2184.48,-2.7],
  ['poi_shir_boathouse','loc_shiryaikovo','Эллинг старого лодочника',1170,1890,0,1170.15,1895.03,1.54],
  ['poi_shir_bar','loc_shiryaikovo','Рюмочная «Тихий омут»',1083.51,2047.41,-0.35,1091.32,2050.61,0.51],
  ['poi_zvezd_lab','loc_zvezdny','Мастерская «6S & Паяльник»',4378.4,1991.5,1.05,4390.5,2020.16,1.27],
  ['poi_zvezd_field','loc_zvezdny','Пустырь-полигон',4456.49,2182.41,0.35,4461.44,2183.94,2.51],
  ['poi_zvezd_bunker','loc_zvezdny','Контейнер «Холодный кулер»',4404.94,2161.17,-0.65,4401.23,2158.28,0.98],
  ['poi_ber_wash','loc_berezovo','Мойка «Пять минут тишины»',-2603.57,-795.78,-1.75,-2591.7,-796.18,3.07],
  ['poi_ber_hostel','loc_berezovo','Мотель «Зелёная берёза»',-2814.48,-924.54,1.4,-2821.67,-924.28,3.08],
  ['poi_ber_yard','loc_berezovo','Автоплощадка «Честный перекуп»',-2498,-968,0,-2480.67,-958.15,0.52],
  ['poi_ros_glade','loc_sosnovaya_roshcha','Поляна трёх берёз',3865,996,0,3896.03,987.36,2.87],
  ['poi_ros_bunker','loc_sosnovaya_roshcha','Землянка связиста',3518,2721,0,3532.5,2563.2,-0.07],
  ['poi_ros_trail','loc_sosnovaya_roshcha','Срезка на тракт',2375.45,2795.35,1.18,2371.34,2796.95,2.75],
  ['poi_mkt_pawn','loc_central_market','Ломбард «Справедливый»',-318.54,131.23,0.35,-320.75,137.03,1.93],
  ['poi_mkt_shaurma','loc_central_market','Киоск «Усталый лаваш»',-367,102,0,-384.72,95.59,-2.79],
  ['poi_mkt_bus','loc_central_market','Площадка маршруток',-414.21,1514.11,-2.44,-401.56,1505.01,2.43],
  ['poi_rail_locker','loc_rail_station','Камеры хранения (ряд В)',-568,1320,0,-568.7,1309,-1.87],
  ['poi_rail_deadend','loc_rail_station','Грузовой тупик №4',-778,1532,0,-797.71,1514.28,0.92],
  ['poi_rail_buffet','loc_rail_station','Буфет «Ночной скорый»',-701.93,1458.7,2.44,-705.51,1454.28,-2.26],
  ['poi_med_pvz_flag','loc_medvedevo','Флагманский ПВЗ «Трёхэтажный»',-5224.55,-64.7,0,-5223.52,-70.89,1.5],
  ['poi_med_dealership','loc_medvedevo','Автосалон «Волга-Драйв 26»',-5502,99,0,-5543.21,104.29,3.01],
  ['poi_med_cafe','loc_medvedevo','Пиццерия «Второй мост»',-5342,188.5,3.14,-5343.1,178.1,-1.66],
  ['poi_sem_sawmill','loc_semenovka','Старая пилорама',5819.5,-2774.75,-2.09,5822.27,-2776.4,2.61],
  ['poi_sem_strip','loc_semenovka','Прямой участок «Север-4»',6075.97,-2387.18,0.35,6078.82,-2391.12,2.59],
  ['poi_sem_house','loc_semenovka','Коттедж с синей крышей',5907,-2210,0,5859.59,-2176.11,2.52],
  ['poi_kaz_depot','loc_kazan_tract','Склад-терминал «Южные ворота»',4909.4,3013.2,2.5,4898.87,3001.33,.845],
  ['poi_kaz_gas','loc_kazan_tract','АЗС «Дизель и Кофе»',5163,4213,0,5151.94,4216.85,2.81],
  ['poi_kaz_weigh','loc_kazan_tract','Старая весовая',4463,2731,1.76,4452.1,2722.3,-0.59],
  ['poi_kok_camp','loc_kokshaysk_tract','База лесорубов «Седьмой километр»',-1453,6887,0,-1484.1,6869.83,-2.64],
  ['poi_kok_tower','loc_kokshaysk_tract','Старая вышка связи',-1172,6352,0,-1193.47,6340.29,-2.64],
  ['poi_kok_river','loc_kokshaysk_tract','Брод у старого моста',-1308.82,7511.25,2.44,-1324.9,7504.41,0.54],
  ['poi_twr_basement','loc_tower_construction','Паркинг -2',400,1758,0,402.06,1777.18,-2.35],
  ['poi_twr_roof','loc_tower_construction','Вертолётная площадка и стрела крана',388.51,1731.41,-0.35,385.46,1728.63,-2.65],
  ['poi_twr_shaft','loc_tower_construction','Шахта лифта',424.96,1749.15,-0.7,427.15,1769.82,-1.71],
]

export const points={}, roads={}
for(const [id,zone,label,x,z,yaw,rx,rz,heading] of anchors){
  points[id]={x,z,yaw,ground:0,label,zone}
  roads[id]={x:rx,z:rz,yaw:heading,ground:0,label,zone}
}

export const opening={
  start:{x:-7978,z:214,ground:0,yaw:.57},
  car:{x:-7980,z:209.5,ground:0,yaw:-1.55}
}
export const van={x:-7967.2,z:210.5,ground:0,yaw:1.75,zone:'loc_ruem',label:'Сгоревший фургон'}

// Both models and collision capsules use the same local +Z axis.
export const wreck={x:-7964,z:210.5,yaw:.25}
export const terminal={x:4916,z:3022,yaw:-2.49809}
export const weigh={x:4476,z:2735,yaw:Math.PI}
const loaded=new WeakMap()
function paved(x,z){
  if(x>4890&&x<4940){
    const u=x-terminal.x,v=z-terminal.z
    const depth=-.6*u-.8*v
    return Math.abs(-.8*u+.6*v)<16&&depth>-6&&depth<22
  }
  return Math.abs(x-weigh.x)<8.6&&Math.abs(z-weigh.z+4)<6.2
}
export function setBluesObstacles(world,enabled){
  world.bluesTower=enabled?tower:null
  world.bluesPaving=enabled?paved:null
  const fixed=world.layers?.fixed
  if(!fixed)return
  let bodies=loaded.get(fixed)
  if(!bodies){
    if(!enabled)return
    bodies=[]
    function capsule(x,z,yaw,h,r,height){
      const dx=Math.sin(yaw),dz=Math.cos(yaw)
      const a={x:x-h*dx,z:z-h*dz},b={x:x+h*dx,z:z+h*dz}
      const body={s:{a,b,dx,dz,len:2*h},r,top:height}
      fixed.insert(body,a.x,a.z,b.x,b.z,r+6)
      bodies.push({body,height})
    }
    capsule(wreck.x,wreck.z,wreck.yaw,1.62,.985,2.08)
    capsule(weigh.x,weigh.z,Math.PI/2,1.09,1.39,3.1)
    // Close all four sides and the centre of the warehouse without
    // introducing a duplicate building in the streaming city mesh.
    const {x,z,yaw}=terminal
    for(let i=-4;i<=4;i++)capsule(x+i*Math.sin(yaw),z+i*Math.cos(yaw),yaw+Math.PI/2,14,1.08,7.94)
    loaded.set(fixed,bodies)
  }
  // World can survive multiple starts. A disabled capsule lies below every
  // driving and pedestrian ray, without duplicating it in the fixed grid.
  for(const {body,height} of bodies)body.top=enabled?height:-10
}

// The existing OSM footprint has its own street-level collision. Roof
// actors keep an explicit elevation to avoid snapping people in the street
// onto the deck. Use the same transform for rendering and edge barriers.
const tx=407.325,tz=1742.85,angle=Math.atan2(16.2,30.6)
const cos=Math.cos(angle),sin=Math.sin(angle)
function deck(u,v,yaw,label){
  return {x:tx+u*cos-v*sin,z:tz+u*sin+v*cos,ground:70,yaw:angle+yaw,zone:'loc_tower_construction',label}
}
export const tower={
  x:tx,z:tz,angle,height:70,
  exit:points.poi_twr_shaft,
  lift:deck(11,0,-Math.PI/2,'Строительный лифт'),
  pad:deck(-5.4,0,Math.PI/2,'Вертолётная площадка'),
  inside(x,z){
    const dx=x-tx,dz=z-tz
    return Math.abs(dx*cos+dz*sin)<=17.3&&Math.abs(dz*cos-dx*sin)<=9.1
  },
  blocked(x,z,r,y=0){
    const dx=x-tx,dz=z-tz
    const u=dx*cos+dz*sin,v=dz*cos-dx*sin
    const outside=Math.abs(u)>17.3+r||Math.abs(v)>9.1+r
    if(y&&outside)return false
    if(y&&y<=70)return true
    if((!y||y<73.54)&&Math.abs(u-15.06)<1.62+r&&Math.abs(v)<2.33+r)return true
    if((!y||y<86)&&Math.abs(u+14)<1.13+r&&Math.abs(v-6)<1.13+r)return true
    return (!y||y<71.1)&&(Math.abs(u)+r>=17||Math.abs(v)+r>=8.79)
  }
}
