import {frontage,listedBranches,movePoint} from './branches.js'

// Each tuple starts with the exact address of a historic save. The new
// bank point belongs to the south wing of the same number 5. The remaining
// points stay on their original building polygons.
export const earlierPolevayaShops=[
  [634,[-5315.045,-508.359,'Совкомбанк','bank']],
  [635,[-5319.944,-480.629,'Аварийный комиссар','company']],
  [638,[-5307.387,-351.657,'Россельхозбанк','bank']],
  [643,[-5671.199,-454.423,'Пятёрочка','supermarket']],
  [1920,[-5697.495,-493.955,'Победа','convenience']],
  [1921,[-5665.585,-495.517,'Гриль-маркет','fast_food']],
  [1923,[-5826.248,-488.704,'Ozon','outpost']]
]
const moves=[
  [634,1323,2,2.532,'sovcom','Mo-Fr 09:00-13:00,13:30-18:00',7],
  [635,1322,15,8.576,'auto','24/7',5],
  [638,1327,1,2.156,'rural','Mo-Fr 09:00-12:00,13:00-17:00',6],
  [643,1339,2,46.699,'five','08:00-22:00',2],
  [1920,23164,2,29.415,'victory','08:00-21:00',1],
  [1921,23164,2,77.671,'grill','24/7',1],
  [1923,23165,0,53.54,'ozon','09:00-21:00',2]
]
const addresses={'1А':12624,'3':13316,'5':1322,'13':1339,'15А':23164,'19А':23165}
const spans={victory:32,meat:14.11,mag:10,cos:10,five:10.18,wb:7,red:7,tooth:3.298,rural:1.923,sovcom:2.387}
const listings=[
  ['4','bloom4','7цветик','florist','07:30-21:00',0,5.721,1],
  ['19','bloom19','7цветик','florist','24/7',0,4.405,1],
  ['3','arts','Медведевский районный дом детского творчества','educational_institution','Mo-Fr 08:00-17:00',0,3.396,2],
  ['1А','tooth','Медведевское стоматологическое отделение','dentist','Mo-Fr 07:00-19:30; Sa 08:00-13:00',9,21.02,2],
  ['5','office','Медведевский отдел Росреестра','government','Mo-Fr 08:30-12:30,13:30-17:30',15,2.635,5],
  ['13','hair','Парикмахерская','hairdresser','Mo-Fr 08:30-18:30; Sa 08:30-14:00',3,2.85,2],
  ['13','tailor','Мастерская по ремонту одежды','tailor','Mo-Sa 09:00-13:30,14:00-18:00',2,56.118,2],
  ['15А','wb','Wildberries','outpost','08:00-22:00',2,42.15,1],
  ['15А','red','Красное&Белое','alcohol','09:00-22:05',2,54.89,1],
  ['15А','beer','Медведевское','alcohol','10:00-22:00',2,64.876,1],
  ['15А','max','Максавит','pharmacy','08:00-21:00',2,71.182,1],
  ['19А','cos','М.Косметик','chemist','08:30-20:00',2,74.575,1],
  ['19А','mag','Магнит','supermarket','24/7',2,60.067,1],
  ['19А','ym','Яндекс Маркет','outpost','09:00-21:00',2,44.812,1],
  ['19А','cloud','Tasty Cloud','tobacco','10:00-22:00',2,39.857,1],
  ['19А','cake','Сдобново','confectionery','08:00-20:00',2,29.647,1],
  ['19А','draft','Пивоман','alcohol','10:00-22:00',2,49.804,1],
  ['19А','tap','Полторашка','pub','11:00-22:00',2,24.38,1],
  ['19А','yard','Дачный дворик','hardware','Mo-Fr 08:00-18:00; Sa-Su 08:00-16:00',2,19.07,1],
  ['19А','health','Здравсити','pharmacy','08:00-20:00',2,34.78,1]
]

// The waiting shelters are already present in the transport layer.
// The enclosed kiosks behind them are missing from the source export.
function kiosks(w,box){
  const row={}
  for(const [number,x,z,width,depth,angle] of [
    ['4',-5333.34,-380.111,7.621,6.525,1.462],
    ['19',-5840.417,-528.684,7.28,6.57,Math.PI-.055]
  ]){
    const c=Math.cos(angle),s=Math.sin(angle)
    const p=[[-1,0],[1,0],[1,1],[-1,1]].flatMap(([u,v])=>[
      +(x+u*width*c*.5+v*s*depth).toFixed(3),+(z+u*width*s*.5-v*c*depth).toFixed(3)])
    const b={id:w.buildings.length,p,...box(p),addr:'Полевая улица, '+number,estimated:true,h:3.74,
      type:'retail',levels:1,doors:[],porches:[],roofShape:'flat',poleShell:'bloom'+number}
    row[number]=b.id
    w.buildings.push(b)
    w.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
  }
  return row
}
export function polevayaVenues(w,box,contains){
  const stores=[]
  const group=w.sites.polevayaStores=[]
  const mark=(d,key,i,hours,n)=>{
    const t=d.tenants[0]
    t.branchHours=hours
    t.poleUnit=key
    d.b.poleGround=true
    d.poleShop={key,i,n,spread:spans[key]??4.21}
    group.push(d)
  }
  for(const [id,bid,i,u,key,hours,n] of moves){
    const d=w.doors[id],b=w.buildings[bid]
    const before=earlierPolevayaShops.find(q=>q[0]===id)[1]
    if(!b||d?.tenants.length!==1||b.addr!==d.b.addr||Math.hypot(d.x-before[0],d.z-before[1])>.004)continue
    const t=d.tenants[0]
    if(t.name!==before[2]||t.type!==before[3])continue
    const p=frontage(w,b,i,u)
    if(!p)continue
    const {x,z,nx,nz}=p,a=+(x-nx*2.35).toFixed(3),c=+(z-nz*2.35).toFixed(3)
    if(!contains(a,c,b))continue
    if(d.b!==b){
      d.b.doors.splice(d.b.doors.indexOf(d),1)
      b.doors.push(d)
    }
    movePoint(w.layers.doors,d,{x,z,nx,nz,b,estimated:true})
    movePoint(w.layers.pois,t,{x:a,z:c,building:b.id,estimated:true,savedTill:[t.x,t.z,t.name].join('|')})
    mark(d,key,i,hours,n)
  }
  const yola=w.doors[1922]
  if(yola?.b.id===23165&&yola.tenants[0]?.name==='Йола-маркет')
    mark(yola,'meat',2,'Mo-Sa 08:00-13:00,13:30-20:00; Su 08:00-13:00,13:30-19:30',1)
  const vet=w.doors[1546]
  if(vet?.b.id===13148&&vet.tenants[0]?.type==='veterinary')vet.tenants[0].branchHours='Mo-Fr 08:00-12:00,13:00-17:00'
  if(w.sites.frontier42?.firstDoor==null)return stores
  const arts=w.buildings[13316]
  if(arts?.p[0]===-5240&&arts.p[1]===-441.5)
    Object.assign(arts,{poleShell:'arts',addr:'Полевая улица, 3',type:'school',h:4.513,levels:1,roofShape:'flat'})
  const ids={...addresses,...kiosks(w,box)}
  for(const [num,key,name,type,hours,i,u,n] of listings){
    const [t]=listedBranches(w,contains,[[name,type,'polevaya43',[[ids[num],'Полевая улица, '+num,i,u]]]])
    if(!t)continue
    mark(w.doors.at(-1),key,i,hours,n)
    stores.push(t)
  }
  return stores
}
