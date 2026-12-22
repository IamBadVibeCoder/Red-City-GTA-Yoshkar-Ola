// Confirmed changes at the *same* unit. Door/tenant order, POI coordinates
// and the original till ID survive the display name change. See city41-dining.md.
const changes=[
  [845,5336,'Комсомольская улица, 124Д','Старый Амбар','Честер паб','restaurant'],
  [1,2,'Первомайская улица, 109','Терасса','Терраса','cafe'],
]
export const diningRenames=changes.map(([id,,,before,after,type])=>[id,[before,after,type]])
export const diningHours=[
  ['5336,Честер паб','12:00-01:00'],
  ['2,Терраса','Mo-Th,Su 11:00-24:00; Fr-Sa 11:00-01:00'],
  ['28858,Наири','12:00-24:00'],
  ['6228,Театр Вкуса','10:00-22:00'],
  ['29801,Shavi','Mo-Th,Su 11:00-22:00; Fr-Sa 11:00-23:00'],
  ['29801,Вася из Гуанчжоу','Mo-Th,Su 11:00-22:00; Fr-Sa 11:00-23:00'],
  ['29876,Yoma Izakaya','Mo-Th,Su 12:00-23:00; Fr-Sa 12:00-01:00'],
  ['29876,Гастропаб ФрендЫ','Mo-Th 12:00-23:00; Fr-Sa 12:00-24:00'],
  ['2,Пивная Культура','Tu-Th 17:00-24:00; Fr 17:00-02:00; Sa 14:00-02:00; Su 14:00-24:00'],
  ['857,Шкаф','08:00-22:00'],
]
// Кирова, 6 and Чавайна, 35 already have the correct schedule in hours.json.
export function dining41(world){
  for(const [id,building,addr,before,after,type] of changes){
    const d=world.doors[id]
    if(d?.b.id!==building||d.b.addr!==addr)continue
    const t=d.tenants.find(t=>t.name===before&&t.type===type)
    if(t)Object.assign(t,{name:after,tillName:before,addr})
  }
}
