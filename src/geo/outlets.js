// Confirmed branch addresses absent in the source snapshot. Anchor the public
// entrance to an existing shopfront in the same building. A catalogue address
// confirms the premises but not the exact position of its internal counter.
const meat=[
 ['Красноармейская улица, 42','Йола-маркет',296.8,-826.3],
 ['улица Строителей, 19','Йошкар-Ола',-3215.2,-176.5],
 ['улица Анциферова, 8В','Йола-маркет',-1634.6,-1739.2],
 ['бульвар Ураева, 14','Ураевский',1972.5,-689],
 ['бульвар Чавайна, 16','Ананас',1628.6,292.3],
 ['Первомайская улица, 115','Центральный рынок',-356.8,81.4],
 ['Молодёжная улица, 3А','Ozon',4961.3,-2019.4],
]
const dairy=[
 ['улица Машиностроителей, 79','Йола-маркет',-2345,318],
 ['улица Воинов-Интернационалистов, 25В','Радуга',2199,-49],
 ['Красноармейская улица, 118А','Виногранд',-2118,-1161],
 ['улица Сергея Жилина, 3','Йола-маркет',-4602,-442],
 ['Пролетарская улица, 9А','Майатул',576,-1123],
 ['бульвар Ураева, 3','ГастрономЪ',2627,-379],
 ['улица Йывана Кырли, 24','Йола-маркет',-3119,-677],
 ['улица Победы, 11','Ozon',-8123,290],
 ['Пролетарская улица, 34','Магнит',76,-1372],
 ['улица Карла Либкнехта, 80А','Ремзаводский',3495,-378],
 ['улица Свердлова, 49Б','Пятёрочка',-1663,-803],
 ['улица Машиностроителей, 4В','Йола-маркет',-993,-1735],
 ['бульвар Ураева, 14','Ураевский',1972.5,-689],
 ['Первомайская улица, 115','Центральный рынок',-356.8,81.4],
]
const books=[
 ['улица Петрова, 23','Почта России',1972.57,-460.951],
 ['улица Строителей, 13','Йошкар-Ола №424028',-3309.76,-296.468],
 ['улица Машиностроителей, 77','Идеал',-2292.964,289.729],
]
const providers=[['Мир книги','books','mknigi',books],['Акашево','butcher','akashevo',meat],['Семол','dairy','semol',dairy]]
export function addOutlets(world,contains){
 // The tenant and the searchable POI share one object. Keep its original
 // position, type and index for saved jobs that lead to this shop.
 for(const {b,tenants} of world.doors)if(b.addr==='Красноармейская улица, 45'){
   for(const shop of tenants)if(shop.name==='Книжный магазин'&&shop.type==='books')
     shop.name='Хорошие книги'
 }
 const branches=[]
 for(const [name,type,source,addresses] of providers)for(const [addr,anchor,x,z] of addresses){
   const door=world.doors.find(d=>d.b.addr===addr&&Math.hypot(d.x-x,d.z-z)<12&&d.tenants.some(t=>t.name===anchor))
   if(!door||door.b.doors.some(d=>d.tenants.some(t=>t.name===name)))continue
   const shop={name,type,addr,building:door.b.id,estimated:true,source}
   for(const offset of [type==='dairy'?3.2:2.5,1.3,.5,.1]){
     shop.x=+(door.x-door.nx*offset).toFixed(2)
     shop.z=+(door.z-door.nz*offset).toFixed(2)
     if(contains(shop.x,shop.z,door.b))break
   }
   if(!contains(shop.x,shop.z,door.b))continue
   if(world.coverage&&door.tenants.length===1)world.coverage.shared++
   door.tenants.push(shop)
   world.pois.push(shop)
   world.layers.pois.insert(shop,shop.x,shop.z)
   branches.push(shop)
 }
 if(world.coverage){
   world.coverage.listed=branches.length
   world.coverage.named+=branches.length
 }
 return branches
}
