import records from './hours.json' with {type:'json'}
import {cityDate,weekday} from '../calendar.js'
import {diningHours} from './dining41.js'
import {cosmeticHours} from './cosmetic-shops41.js'
import {suburbHours} from './suburb-venues41.js'
import {venue} from '../indoors/venues.js'

const days=['su','mo','tu','we','th','fr','sa'],short=['Вс','Пн','Вт','Ср','Чт','Пт','Сб']
const clocks={residential:'24/7',police:'24/7',station:'24/7',hotel:'24/7',fuel:'24/7',
  government:'Mo-Fr 08:30-12:30,13:30-17:30',school:'Mo-Sa 08:00-18:00',
  office:'Mo-Fr 09:00-18:00',bank:'Mo-Fr 09:00-18:00; Sa 09:00-14:00',
  gallery:'Tu-Su 10:00-18:00',theatre:'10:00-22:00',medical:'Mo-Fr 08:00-20:00; Sa 09:00-15:00',
  parcel:'09:00-21:00',grocery:'08:00-22:00',drinks:'09:00-22:00',bar:'16:00-02:00',
  gym:'07:00-23:00',cafe:'09:00-23:00',mall:'10:00-22:00',garage:'09:00-19:00',
  bakery:'07:30-20:00',pharmacy:'08:00-21:00',temple:'07:00-19:00',pawn:'09:00-20:00'}
const custom=new Map([
  ...diningHours,
  ...cosmeticHours,
  ...suburbHours,
  ['10453,Высота','24/7'],
  ['106,ВкусВилл','08:00-21:00'],
  ['29836,Максавит','Mo-Fr 08:00-21:00; Sa-Su 08:00-20:00'],
  ['29836,ЭкспрессОкна','Mo-Fr 09:00-19:00; Sa-Su 09:00-17:00'],
  ['3080,Победа','08:00-21:00'],['12760,Победа','08:00-21:00'],
  ['19212,Победа','08:00-20:00'],['23164,Победа','08:00-21:00'],
  ['29730,Победа','08:00-20:00'],['30929,Победа','08:00-21:00'],
  ['18598,ReLab','Mo-Th,Su 18:00-04:00; Fr-Sa 18:00-06:00'],
  ['13216,Мост','Mo-Th,Su 12:00-23:00; Fr-Sa 12:00-01:00'],
  ['7404,Руэмская Амбулатория','Mo-Fr 08:00-12:00,13:00-17:00'],
  ['7404,Мои Документы','Mo-Th 08:00-12:00,13:00-17:00; Fr 08:00-12:00'],
  ['7404,Почта России','Tu-Fr 09:00-13:00,14:00-18:00; Sa 09:00-18:00'],
  ['9644,Куярская средняя школа','Mo-Fr 08:00-17:00; Sa 08:00-13:00'],
  ['29040,Эссен','08:00-23:00'],['12656,Лента','07:00-24:00']
])
const memo=new Map(),businesses=new WeakMap()
const week=10080
const hour=m=>String(Math.floor(m%1440/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0')
function toMinutes(value){
  const [h,m]=value.split(':').map(Number)
  return h>24||m>=60||h===24&&m>0?NaN:h*60+m
}
// Deliberately parse only complete recurring weekly schedules. Split lunch
// breaks, wrap weekends and let overnight shifts finish on the following day.
function parse(spec){
  if(spec==='24/7')return []
  const slots=[]
  for(const entry of spec.toLowerCase().split(';')){
    const parts=entry.trim().replace(/\s*([-,:])\s*/g,'$1').replace(/^ph,mo-su\s|^mo-su,ph\s/,'').split(/\s+/)
    const active=new Set()
    if(parts.length===1)days.forEach((_,i)=>active.add(i))
    else if(parts.length===2){
      for(const rule of parts[0].split(',')){
        if(!/^[a-z]{2}(-[a-z]{2})?$/.test(rule))return null
        const [from,to=from]=rule.split('-'),a=days.indexOf(from),b=days.indexOf(to)
        if(a<0||b<0)return null
        for(let i=0;i<=(b+7-a)%7;i++)active.add((a+i)%7)
      }
    }else return null
    const shifts=parts.at(-1)
    if(shifts==='off'||shifts==='closed')continue
    for(const range of shifts.split(',')){
      if(!/^\d\d?:\d\d-\d\d?:\d\d$/.test(range))return null
      const [a,b]=range.split('-').map(toMinutes)
      if(!Number.isFinite(a+b)||a===1440)return null
      for(const d of active)for(const w of [-week,0,week])
        slots.push([w+d*1440+a,w+d*1440+b+(b<=a?1440:0)])
    }
  }
  if(!slots.length)return null
  const lines=[]
  for(const [a,b] of slots.sort((l,r)=>l[0]-r[0])){
    const last=lines.at(-1)
    if(last&&last[1]>=a)last[1]=Math.max(last[1],b)
    else lines.push([a,b])
  }
  return lines.length===1?[]:lines
}
export function schedule(spec){
  if(!memo.has(spec))memo.set(spec,parse(spec))
  return memo.get(spec)
}
export function businessHours(t){
  if(businesses.has(t))return businesses.get(t)
  const spec=t.branchHours||custom.get(t.building+','+t.name)||records[t.x+','+t.z+','+t.name]
  const exact=spec&&schedule(spec)
  const inferred=t.type==='hospital'||t.type==='dormitory'?'24/7':
    t.type==='nightclub'?'20:00-05:00':clocks[venue(t).category]||'09:00-20:00'
  const result={listed:!!exact,rule:exact?spec:inferred,lines:exact||schedule(inferred)}
  businesses.set(t,result)
  return result
}
export function weeklyStatus(lines,day,minutes){
  if(!lines.length)return {open:true,label:'Круглосуточно'}
  const dow=weekday(day),mid=dow*1440,now=mid+minutes
  const [a,b]=lines.find(([,end])=>end>now)
  const open=a<=now,when=open?b:a,offset=Math.floor((when-mid)/1440)
  const time=(offset===0||open&&offset===1?'':offset===1?'завтра, ':short[(dow+offset)%7]+', ')+hour(when)
  return {open,wait:open?0:a-now,time,label:open?'Открыто до '+time:'Откроется '+time}
}
export function venueHours(t,state){
  if(t.publicBath49){
    const month=cityDate(state.day).getUTCMonth()
    if(month>=5&&month<9)return {...weeklyStatus(schedule('Fr 13:00-21:00; Sa-Su 10:00-21:00'),state.day,state.minutes??0),listed:true}
  }
  const {listed,lines}=businessHours(t)
  return {...weeklyStatus(lines,state.day,state.minutes??0),listed}
}
export function closedAt(g,door,t){
  if(!t||t.type==='residential'||!door?.tenants?.length&&!door?.retailEntry)return null
  const q=g.goal
  if(q?.kind==='enter'&&(q.venue===t.name||q.venue==='Автобусная касса'&&t.type==='bus_station')&&
    [door,door.retailEntry?.door,door.alternate!=null&&g.world.doors[door.alternate]].some(d=>d&&Math.hypot(d.x-q.x,d.z-q.z)<8))return null
  const info=venueHours(t,g)
  return info.open?null:info
}
export function waitingBlocked(g){
  if(g.life.pending||g.life.wanted||g.life.inspection)return 'Сначала разберитесь с полицией'
  if(g.enemies.length||g.raid||g.chase?.active||g.remaining||g.practice||g.cabJob)return 'Завершите срочное дело'
  if(g.passengers)return 'Пассажиры ждут у машины'
}
