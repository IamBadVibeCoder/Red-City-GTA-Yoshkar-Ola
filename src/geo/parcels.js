// The same chain can be mapped under a Cyrillic or Latin sign, and
// shop=* can still describe a previous tenant. Keep original spellings
// for the address book. Never infer a pickup point from "Маркет" alone.
const names=new Map([
  ['5Post','fivepost'],['Пункт выдачи','neutral'],['Сайт покупок','local'],['Авито','avito'],['Lamoda','lamoda'],
  ['Wildberries','wb'],['Вайлдберриз','wb'],['Вайлдберрис','wb'],
  ['Ozon','ozon'],['Озон','ozon'],['СДЭК','cdek'],['CDEK','cdek'],
  ['Яндекс Маркет','yandex'],['Яндекс.Маркет','yandex'],['Yandex Market','yandex'],
  ['Магнит Маркет','magnit'],['Boxberry','boxberry'],['Боксберри','boxberry'],
  ['Онлайн Трейд','trade'],['Онлайн Трейд.ру','trade'],['Onlinetrade.ru','trade']
])
const compact=s=>s.toLowerCase().replace(/[«»"\s.–—-]/gu,'')
const folded=new Map([...names].map(([name,value])=>[compact(name),value]))
const aliases={
  local:'сайтпокупок sitepokupok',avito:'авито avito',lamoda:'ламода lamoda',
  wb:'wildberries вайлдберриз вайлдберрис валберис wb вб',ozon:'ozon озон',
  cdek:'сдэк сдек cdek',magnit:'магнитмаркет magnitmarket',
  boxberry:'boxberry боксберри',yandex:'яндексмаркет yandexmarket',
  trade:'онлайнтрейд onlinetrade',fivepost:'5пост файвпост постамат'
}
export function parcelBrand(tenant){
  const literal=typeof tenant==='string'
  const name=literal?tenant:tenant?.name
  if(!name)return null
  const known=names.get(name)
  if(known)return known
  // Distinguish the outpost on Zarubina from unrelated Yandex offices.
  if(!literal&&tenant.type!=='outpost'&&tenant.type!=='parcel_pickup'&&
     tenant.type!=='post_office'&&tenant.type!=='convenience')return null
  const key=compact(name).replace(/^(?:пунктвыдачизаказов|пвз)/u,'')
  if(key==='yandex'||key==='яндекс'||key==='wb'||key==='вб'){
    if(!literal&&tenant.type!=='outpost'&&tenant.type!=='parcel_pickup')return null
    return key==='wb'||key==='вб'?'wb':'yandex'
  }
  return folded.get(key)??null
}
export function parcelTags(name){
  return 'пвз выдачазаказов маркетплейс '+(aliases[parcelBrand(name)]??'')
}
// Match the old POI as well as both coordinates. Door ids and ordering
// can change when a fresh map gains new entrances. "neutral" retains a
// playable place when the old operator closed without a confirmed successor.
const changes={
  boxberry:[
    [1703.5,505.4,'Яндекс Маркет'],[-5220.4,-57.9,'Яндекс Маркет'],
    [-2350.7,-1317.8,'Яндекс Маркет'],[2616.3,-559.5,'Яндекс Маркет'],
    [307.1,-604.8,'Сайт покупок'],[-3343.2,-205.6,'Сайт покупок'],[-1209.1,-245,'Сайт покупок'],
    [-579.4,192.9],[1717.1,-775.9],[2434.6,742.9],[717.1,-689.2]
  ],
  yandex:[[-291.1,-1011.4,'Lamoda'],[-1646.3,-1311.2,'Авито'],[-610.6,731.5,'Яндекс Маркет']],
  cdek:[[639.6,-465.1],[5014.1,-2112.6],[2246.1,647.2]],
  magnit:[[-4678.6,-554.9],[-9.9,-642.8],[-2182.5,-1140.2],[1823.1,-170.8],[-1727.4,-1300.4]]
}

export function indexParcels(pois){
  // In particular OSM node 3217717727 still says shop=convenience.
  // Change only the matched organisation, never every door of the block.
  for(const t of pois){
    const brand=parcelBrand(t)
    if(!brand)continue
    t.type='outpost'
    const change=changes[brand]?.find(([x,z])=>Math.abs(x-t.x)<.09&&Math.abs(z-t.z)<.09)
    if(change&&(!change[2]||change[2]!==t.name)){
      t.formerParcel=t.name
      t.name=change[2]||'Пункт выдачи'
    }
  }
}
