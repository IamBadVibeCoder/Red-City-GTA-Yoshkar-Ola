// The week starts from the same autumn Friday on every device. Local
// time zones, including clocks changing in October, do not move a shift.
const origin=Date.UTC(2026,9,2),start=new Date(origin).getUTCDay()
const labels=['Вс','Пн','Вт','Ср','Чт','Пт','Сб']
const months=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек']
const dayNumber=d=>Number.isSafeInteger(d)&&d>=0&&d<=9e7?d:0
export const cityDate=day=>new Date(origin+86400000*dayNumber(day))
export const weekday=day=>(start+dayNumber(day))%7
export const weekend=day=>(weekday(day)+1)%7<2
export function shortDate(day){
  const d=cityDate(day)
  return labels[d.getUTCDay()]+', '+d.getUTCDate()+' '+months[d.getUTCMonth()]
}
