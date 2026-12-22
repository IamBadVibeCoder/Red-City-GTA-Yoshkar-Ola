import {weekday,weekend,shortDate} from '../calendar.js'

// Published passage windows at control stops, local time in Yoshkar-Ola.
// [stop along the loop, workdays, Saturdays/Sundays]. A blank means no
// trips, a gap is an actual split shift, not a long headway.
// The route geometry has an arbitrary start; outbound and return stops
// with the same name can be hours apart. See docs/life-timetable.md.
// The municipal roster gives a daily operating window, not per-stop
// passages, for each commercial line. Preserve that granularity.
const daily=[[0,'0600-2200','0600-2200']]
// The network uses first/last operating windows, with breaks where a
// service leaves the road. It does not simulate real minute-by-minute headways.
const clocks={
  '9':[
    [0,'0558-0833 1550-1828',''],[3,'0603-0840 1557-1835',''],
    [6,'0606-0845 1602-1840',''],[9,'0610-0851 1608-1846',''],
    [10,'0615-0856 1613-1851',''],[12,'0620-0901 1618-1856',''],
    [16,'0604-0907 1624-1902',''],[18,'0609-0912 1629-1907',''],
    [21,'0528-0755 1514-1752',''],[24,'0534-0802 1521-1759',''],
    [26,'0538-0806 1526-1804',''],[27,'0541-0809 1529-1807',''],[30,'0546-0815 1535-1813','']
  ],
  '18К':daily,'20К':daily,'30К':daily,'5К':daily,
  '19':[[13,'0700-1900','0700-1900'],[47,'0700-1900','0700-1900']],
  // A single real minute lasts about two seconds in play. Give each
  // isolated departure a five-minute boarding margin on either side.
  '21-С':[[10,'0610-0635 1145-1155 1600-1610',''],[32,'0713-0745 1250-1300 1705-1715','']],
  '14-С':[[0,'0550-1935','0550-1935'],[13,'0615-1955','0615-1955']],
  '4-П':[[28,'0623-1910','0616-1920'],[61,'0605-1808','0600-1813']],
  '15К':[[10,'0610-0710 1000-1200 1630-1915','0730-1730'],[21,'0540-0640 0930-1130 1600-1845','0700-1700']],
  '127К':[[10,'0600-2045','0600-2045'],[22,'0615-2015','0615-2015']],
  '137-П':[[0,'0620-1905','0620-1905'],[10,'0650-1930','0650-1930']],
  '136-П':[[0,'0735-1830','0825-1610'],[15,'0610-1910','0610-1805']],
  '319-П':[[0,'0600-2000','0600-1820'],[10,'0640-2030','0640-1900']],
  '110К':[[0,'0530-1955','0530-1955'],[20,'0600-2035','0600-2035']],
  '102-П':[[0,'0720-1910','0720-1910'],[11,'0620-1950','0620-1950']],
  '115К':[[0,'0650-1900','0650-1900'],[11,'0610-1940','0610-1940']],
  '142-П':[[0,'0700-1930','0700-1735'],[16,'0545-2010','0545-1820']],
  '313-П':[[0,'0710-1745','0710-1745'],[9,'0635-1830','0635-1830']],
  '108-П':[[0,'0725-1730','0725-1730'],[13,'0615-1820','0615-1820']],
  // The final control is the coach station drop-off, not the next
  // outbound departure. Running times between terminals are estimates.
  '174-С':[
    [0,'0530-0540 1740-1750','0530-0540 1740-1750'],[17,'0620-0630 1840-1850','0620-0630 1840-1850'],
    [32,'0710-0720 1940-1950','0710-0720 1940-1950']
  ],
  '184-С':[
    [0,'0525-0535 1720-1730','0525-0535 1720-1730'],[19,'0625-0635 1820-1830','0625-0635 1820-1830'],
    [39,'0725-0735 1920-1930','0725-0735 1920-1930']
  ],
  '124К':[[0,'0500-1740','0500-1740'],[18,'0555-1840','0555-1840'],[37,'0650-1940','0650-1940']],
  '140-П':[[0,'0721-2010','0810-2010'],[14,'0535-2100','0535-2100'],[28,'0615-2150','0615-2150']],
  // Five isolated departures at the coach station and in Bolshiye
  // Shapy. Keep the 5 min boarding margin. Arrival at the station is
  // estimated independently so a return leg cannot run backwards in time.
  '103-П':[
    [0,'0515-0525 0735-0745 1125-1135 1450-1500 1755-1805','0515-0525 0735-0745 1125-1135 1450-1500 1755-1805'],
    [15,'0625-0635 0845-0855 1235-1245 1605-1615 1855-1905','0625-0635 0845-0855 1235-1245 1605-1615 1855-1905'],
    [32,'0725-0735 0945-0955 1335-1345 1705-1715 1955-2005','0725-0735 0945-0955 1335-1345 1705-1715 1955-2005']
  ],
  '138-П':[[0,'0540-2010','0540-2010'],[13,'0545-2000','0545-1810'],[26,'0635-2050','0635-1900']],
  '139-П':[[0,'0600-1840','0600-1750'],[12,'0650-1930','0650-1830']],
  '1К':daily,'22К':daily,'17К':daily,'40К':daily,'21К':daily,
  '1':[
    [0,'0550-2126','0614-2126'],[1,'0552-2128','0616-2127'],
    [11,'0517-2151','0538-2148'],[13,'0517-2151','0541-2151'],
    [14,'0520-2154','0544-2154'],[25,'0538-2114','0602-2114']
  ],
  'М5':[
    [0,'0551-2210','0551-2210'],[9,'0616-2233','0616-2233'],
    [12,'0522-2238','0522-2238'],[21,'0540-2159','0540-2159']
  ],
  '6':[
    [0,'0600-2102','0622-2104'],[18,'0634-2136','0656-2138'],
    [21,'0518-2142','0539-2024'],[34,'0545-2047','0607-2049']
  ],
  '10':[
    [0,'0608-2133','0558-2118'],[10,'0622-2147','0612-2132'],
    [19,'0638-2204','0628-2145'],[21,'0526-2051','0516-2040'],
    [33,'0553-2118','0543-2103']
  ],
  'М11':[
    [4,'0505-2331','0505-2331'],[13,'0525-2308','0524-2308'],[16,'0538-2321','0533-2321']
  ],
  'М12':[
    [5,'0550-2324','0602-2324'],[15,'0525-2259','0525-2259'],[18,'0536-2310','0548-2310']
  ],
  'М2':[
    [3,'0600-2318','0559-2318'],[27,'0603-2303','0602-2303'],
    [30,'0606-2306','0605-2306'],[33,'0613-2313','0610-2313'],[49,'0555-2314','0555-2314']
  ],
  '7':[
    [0,'0548-0856 1536-1920',''],[4,'0556-0904 1543-1928',''],
    [10,'0507-0915 1553-1938',''],[14,'0514-0923 1600-1945',''],
    [17,'0521-0929 1607-1847',''],[19,'0526-0934 1612-1852',''],
    [21,'0531-0939 1617-1857',''],[22,'0535-0944 1621-1901','']
  ],
  'М8':[
    [1,'0539-2309','0539-2309'],[7,'0547-2316','0547-2316'],
    [22,'0548-2316','0550-2316'],[46,'0531-2302','0531-2302']
  ],
  '2А-Б':[
    [7,'0554-2111','0557-2059'],[8,'0555-2112','0558-2100'],
    [9,'0557-2114','0600-2102'],[12,'0550-2137','0553-2152']
  ],
  '2А-А':[
    [11,'0542-2119','0547-2137'],[16,'0552-2129','0554-2127']
  ],
  '3-П':[
    [0,'0558-2140','0612-2134'],[15,'0547-2116','0559-2110'],
    [22,'0601-2130','0613-2124']
  ],
  '6-П':[
    [15,'0550-1921','0613-2008'],[48,'0655-2029','0718-1959'],
    [57,'0553-1944','0613-2011']
  ],
  '7-П':[
    [11,'0554-2058','0550-2104'],[43,'0543-1955','0549-2002']
  ],
  '10-П':[
    [20,'0632-1853','0632-1853'],[22,'0559-1840','0559-1818'],
    [24,'0602-1843','0602-1821'],[42,'0600-1824','0600-1824']
  ],
  '24-П':[
    [30,'0600-2043','0558-2036'],[59,'0601-2104','0601-2059']
  ]
}

const data=new WeakMap()
const minute=value=>Number(value.slice(0,2))*60+Number(value.slice(2))
const read=column=>column?column.split(' ').map(range=>range.split('-').map(minute)):[]
export const clockTime=minutes=>String(Math.floor(minutes/60)%24).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
function compile(line){
  const bus=line.ref==='2А'?line.direction==='через Яна Крастыня'?'2А-Б':'2А-А':line.ref
  const entries=clocks[bus]
  if(!entries||!line.stops?.length)return null
  const control=line.originalStops||line.stops
  const n=control.length
  if(entries.at(-1)[0]>=n)return null
  const stops=new Map()
  const records=entries.map(([i,work,rest])=>({at:control[i].at,ranges:[read(work),read(rest)]}))
  for(const stop of line.stops){
    let before=records.at(-1),after=records[0]
    for(const a of records){
      if(a.at<=stop.at)before=a
      else {after=a;break}
    }
    const distance=(after.at-before.at+line.length)%line.length
    const t=distance?((stop.at-before.at+line.length)%line.length)/distance:0
    // Interpolate intermediate passages by distance along the travelled
    // polyline. Do not shift the operating window when landing exactly
    // on a timepoint. Day type and direction are both part of the key.
    const windows=before.ranges.map((ranges,d)=>ranges.map(([a,b],i)=>{
      const [x,y]=after.ranges[d][i]||[a,b]
      return [Math.round(a+(x-a)*t),Math.round(b+(y-b)*t)]
    }))
    const dropoff=stop===control.at(-1)&&stop.name==='Автовокзал, высадка'
    stops.set(stop,{windows,estimated:t>0||entries===daily||bus==='21-С'||bus==='103-П'||dropoff})
  }
  return stops
}

function stopClock(line,stop){
  if(!line)return null
  if(!data.has(line))data.set(line,compile(line))
  const table=data.get(line)
  return table?.get(stop)??table?.get(line.stops[0])
}

// The late Russian Kukmor and early Azanovo trips run Monday through Saturday.
const dayType=(line,day)=>line.ref==='319-П'||line.ref==='140-П'?+(weekday(day)===0):+weekend(day)

// Test fixtures and tools checking the geometry of every direction can
// run without a game clock. A live game always supplies minutes.
export function runsAt(life,line,stop,advance=0){
  if(!Number.isFinite(life.minutes))return true
  const record=stopClock(line,stop)
  if(!record)return true
  const time=life.minutes+advance
  const minutes=Math.floor(time%1440)
  const day=(life.day||0)+Math.floor(time/1440)
  const ranges=record.windows[dayType(line,day)]
  for(let i=0;i<ranges.length;i++)if(minutes>=ranges[i][0]&&minutes<=ranges[i][1])return true
  return false
}

export function passage(life,line,stop){
  const record=stopClock(line,stop)
  if(!record)return null
  const day=life.day||0,minutes=life.minutes??990
  const ranges=record.windows[dayType(line,day)]
  const open=runsAt(life,line,stop)
  const timetable=ranges.map(([a,b])=>a===b?clockTime(a):clockTime(a)+'–'+clockTime(b)).join(' · ')
  const result={open,timetable,estimated:record.estimated,wait:0}
  if(open)return result
  for(let d=0;d<7;d++){
    const arrivals=record.windows[dayType(line,day+d)]
    for(const [a] of arrivals){
      const wait=d*1440+a-minutes
      if(wait>0){
        result.wait=wait
        result.next=clockTime(a)
        result.when=d===0?'Сегодня':d===1?'Завтра':shortDate(day+d)
        return result
      }
    }
  }
  return result
}

export function scheduledTrip(life,legs){
  let advance=0
  for(const leg of legs){
    if(leg.kind==='ride'){
      if(!runsAt(life,leg.line,leg.from.stop,advance))return false
      advance+=(leg.seconds+24)*.47
    }else advance+=leg.distance/1.94*.47
  }
  return true
}
