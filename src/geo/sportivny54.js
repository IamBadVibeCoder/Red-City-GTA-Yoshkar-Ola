import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {installWings,refreshWingDoors} from './wings46.js'

// Position numbers from the Sportivny plan, not postal house numbers.
// The first and last vertex of each high wing are the full party wall.
// Both projected annexes also appear on the builder's August photographs.
const sites=[
  [30204,1778.1,-618.1,8,4.2,
    [1768.8,-682.6,1761.9,-662.2,1754.1,-639.4,1751.1,-640,1744.3,-620.1,
     1757.4,-615.7,1764.2,-635.6,1767.8,-634.8,1775.8,-658.3,
     1778.1,-657.5,1779.6,-662.1,1784.7,-660.4,1785.3,-662.1,
     1917.6,-617.3,1922.1,-630.6],
    [1924.6,-637.9,1771.2,-689.8]],
  [30062,1894.6,-520.1,9,6.2,
    [1847.8,-522.9,1850.2,-525.9,1870.2,-518.4,1886.7,-512.1,1889.1,-518.4,
     1891.2,-517.7,1905,-550.3,1900.8,-552.7,1908.2,-572.4,1909.4,-572.3,
     1919.1,-598,1903.7,-603.9,1894,-578.2,1895.3,-577.3,1887.9,-557.6,
     1892.1,-555.2,1884.6,-535.5,1884.1,-530,1875.1,-531.2,1855.1,-538.8],
    [1855.1,-542.2,1820.2,-555.4,1812.9,-536.1]]
]

export function sportivnyFootprints(w){
  for(const [id,x,z,position,low,high,tail] of sites){
    const b=w.buildings[id]
    if(b?.p[0]!==x||b.p[1]!==z||b.type!=='construction'||b.h!==43.9||
       b.p.length!==12||(b.parts?.length&&!(position===9&&b.parts.length===1&&b.parts[0].h===low))||b.doors?.length||b.porches?.length)continue
    b.p=[...high,...tail]
    b.sportPosition=position
    b.parts=[{h:b.h,p:high.slice()},{h:low,p:[...high.slice(-2),...tail,...high.slice(0,2)]}]
  }
}

function siteWings(w,box){
  for(const [id,,,position,low,high] of sites){
    const b=w.buildings[id]
    if(b?.sportPosition!==position)continue
    const n=high.length/2-1
    const outer=Array.from({length:b.p.length/2},(_,i)=>i)
    installWings(b,box,[id,43.9,high[0],high[1],[
      [43.9,[],[...outer.slice(0,n),-2]],
      [low,[],[...outer.slice(n),-1]]
    ]])
  }
}

// The August site photographs show compacted construction ground
// rather than a lawn. Leave both existing public driveways intact.
function siteGrit(w){
  if(w.buildings[30204]?.sportPosition!==8||w.buildings[30062]?.sportPosition!==9)return
  const e=edge([1771.2,-689.8,1924.6,-637.9],0)
  const point=(u,d)=>[e.x+u*e.nz+d*e.nx,e.z-u*e.nx+d*e.nz]
  const strip=(u,t,v,z)=>{
    const count=Math.ceil((t-u)/8.45)
    for(let i=0;i<count;i++){
      const left=u+(t-u)*i/count,right=u+(t-u)*(i+1)/count
      courtApron(w,{material:'grit',p:[...point(left,v),...point(right,v),...point(right,z),...point(left,z)]})
    }
  }
  strip(-3,163,13,77.7)
  // Two offsets around the refuse-collection lane and the short parking row.
  strip(71.1,163,77.7,94.7)
  strip(63.65,163,94.7,129)
}

const boulevard='бульвар 70-летия Победы в Великой Отечественной Войне, '
export const sportHomes=[
  [23138,boulevard+'4Б',9,3,[
    [23,11.46,null],[23,28.56,null],[24,4.13,6652],[24,20.71,null],
    [24,37.81,6653],[24,59.1,6654],[24,80.38,6655],[24,100.45,6656]
  ]],
  [23676,boulevard+'8',9,2,[
    [2,9.92,null],[2,29.8,null],[2,50.56,null],
    [5,6.19,6793],[7,9.91,6792],[7,29.97,6791]
  ]],
  [23126,boulevard+'7Б',9,3,[[2,13.65,6650],[2,34.23,6651]]],
  [19133,boulevard+'6А',10,3,[[1,30.25,6550],[1,9.67,6549]]],
  [23215,'улица Воинов-Интернационалистов, 32Б',9,3,[[9,10.16,6738],[9,31.25,6739]]],
  [23109,boulevard+'6',9,2,[[11,2.74,null],[15,2.8,6645]]],
  [21031,boulevard+'7А',10,1,[[18,2.61,null]],5],
  [30037,'улица Петрова, 21',9,2,[[15,12.65,null]]],
  [23673,'улица Петрова, 20/1',10,2,[[3,10.67,6790]]],
  [299,'бульвар Ураева, 9А',10,2,[[1,2.1,3276],[1,20.2,3277]]]
]

export function sportivny54(w,box){
  siteWings(w,box)
  siteGrit(w)
  if(!w.sites.uraeva53||w.sites.sportivny54)return
  // The mapped loggia line of Uraeva 9A was inset by the same 4.4 m
  // at both numbered doors. Correct the face after the legacy ID pass.
  const panel=w.buildings[299]
  if(panel?.p[2]===2235&&panel.p[3]===-525.1&&panel.p[4]===2267.6){
    const e=edge(panel.p,1),a=e.point(0,4.4),c=e.point(e.length,4.4)
    panel.p=panel.p.slice()
    panel.p.splice(2,4,a.x,a.z,c.x,c.z)
    Object.assign(panel,box(panel.p))
  }
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:sportHomes},'sport54')
  const b=w.buildings[30037]
  if(b.suburbHome!=='sport54')return
  b.year=1998
  refreshWingDoors(b)
  w.sites.sportivny54={first,count:w.doors.length-first}
}
