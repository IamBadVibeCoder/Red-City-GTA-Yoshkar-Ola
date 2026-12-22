export const ticketPrize='Значок «У окна»'
export const stationsWithInk=[
  {index:1,key:'kuyar',label:'Куяр'},
  {index:4,key:'aksamatovo',label:'Аксаматово'},
]
export const inked=n=>Number.isSafeInteger(n)&&n>=0
export const totalInk=t=>Number(inked(t?.kuyar))+Number(inked(t?.aksamatovo))
export function ticketRecord(source){
  if(!source||typeof source!=='object')return
  const destination={}
  for(const stamp of stationsWithInk)if(inked(source[stamp.key]))destination[stamp.key]=source[stamp.key]
  if(inked(source.heard)&&source.heard>0&&source.heard<=63)destination.heard=source.heard
  if(Object.keys(destination).length)return destination
}
