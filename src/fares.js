// Named riders reuse their story rig, other customers take an authored
// street outfit. A drop-off that keeps one rider preserves the first seat.
const named={'Соня':5,'Тоня':7,'Грач':6,'Витя Плюс':2,'Лида':3}
const jobs={
  'd03-g1':['Соня'],'d07-g1':[14],'d11-g1':['Тоня'],'d14-g1':[13,20],
  'd14-g4':['Тоня',4],'d17-g1':['Лида',23,15],'d19-g2':[10],
  'd21-g2':['Витя Плюс'],'d23-g5':['Грач'],'d27-g2':[22],
  'd31-g1':['Соня'],'d35-g3':[1,4],'d38-g1':['Витя Плюс'],
  'd41-g1':['Соня'],'d46-g1':[12],'d49-g1':['Грач'],'d53-g2':['Лида'],
  'd54-g2':['Витя Плюс'],'d58-g1':['Лида'],
  'cab-pitch-1':[10],'cab-zero-1':[22,15],'cab-platform-1':[5],'cab-platform-2':[5,8],
  'cab-snow-1':[18,13],'cab-reel-3':[1],'cab-shadow-1':[11],'cab-medley-1':[2,5,21],
  'cab-timer-1':[12],'cab-change-3':[7],'cab-record-2':[20,19],'cab-invoice-1':[4],
  'cab-frosting-1':[10],'cab-wreath-3':[11,16],'cab-ballet-1':[17],
  'cab-europe-1':[18],'cab-front-4':[16],'cab-return-2':[4],'cab-horse-3':[10],
  'cab-geese-1':[20,9],'cab-airmail-1':[14,2],'cab-honey-1':[8],'cab-echo-2':[0,6,16],
  'cab-forest-1':[20],'cab-meter-1':[11],'cab-witness-1':[18],'cab-rings-3':[9],
  'cab-foil-1':[12],'cab-reward-1':[19],'cab-reward-2':[19,5],'cab-receipt-1':[14]
}
const defaults=[3,4,1]
export function fareAt(roster,i){
  const value=roster?.[i]
  if(typeof value==='string'&&Object.hasOwn(named,value))return {variant:named[value],appearance:value}
  return {variant:Number.isInteger(value)&&value>=0&&value<24?value:defaults[i]}
}
export function seatedFares(before,step){
  const seats=jobs[step?.id]
  return Array.from({length:Math.min(3,step?.passengers||0)},(_,i)=>{
    const value=before?.[i]??seats?.[i]
    return (typeof value==='string'&&Object.hasOwn(named,value)||Number.isInteger(value)&&value>=0&&value<24)?value:defaults[i]
  })
}
export function restoreFares(data){
  if(data.fares)return seatedFares(data.fares,data)
  const id=data.campaign?.id?.split('-')[0]
  const matched=id==='d14'&&data.campaign?.choices?.pass===1?'d14-g4':
    id&&Object.keys(jobs).find(k=>k.startsWith(id+'-'))
  return seatedFares(null,{id:matched,passengers:data.passengers})
}
