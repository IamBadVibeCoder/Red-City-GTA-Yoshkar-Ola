import {clockTime} from './timetable.js'

// Two real directions share the same track in this slice of Mari El.
// Departures from Yoshkar-Ola toward Kazan and Yaransk, plus local
// passages in the opposite direction. The continuous 92 km — Lesnaya
// railbus and the separate platform tour are game services only.
// October 2026 profile. See docs/life-timetable.md for sources.
const minute=s=>60*Math.floor(s/100)+s%100
const stops=[
  [[],[1049,1655]],
  [[751,1758],[1054,1659]],
  [[739,1745],[1720]],
  [[704],[1725]],
  [[657],[1732]],
  [[643],[1746]],
  [[636],[]]
].map(directions=>directions.map(times=>times.map(minute)))
const first=minute(636),last=minute(1803)
const tour=[minute(710),minute(1926)]
export const tourHours=tour.map(clockTime).join('–')
export const railTimes=(station,dir)=>stops[station][dir===1?1:0]
export const seasonHours=(station,dir)=>railTimes(station,dir).map(clockTime).join(' · ')
export function railOpen(life,t){
  if(!Number.isFinite(life.minutes))return true
  return t.route.through?life.minutes>=first&&life.minutes<last+1:
    life.minutes>=tour[0]&&life.minutes<tour[1]+1
}

export function boardingTime(g,t,station,dir,eta){
  // If a service has actually arrived, prefer it to a paper timetable.
  // Never skip the night without an explicit press on the departures panel.
  const now=g.minutes
  if(!Number.isFinite(now))return {minutes:eta}
  const through=t.route.through
  const times=through?railTimes(station.index,dir):tour
  const label=through?times.map(clockTime).join(' · '):tourHours
  const active=!t.sleeping&&railOpen(g,t)
  if(active&&!eta)return {minutes:0,label}
  if(!through&&active&&now+eta<tour[1]+1)return {minutes:eta,label}
  let next=times.find(m=>m+1>now)
  const tomorrow=next==null
  next??=times[0]
  return {minutes:Math.max(0,next+(tomorrow?1440:0)-now),label,tomorrow,at:clockTime(next)}
}
