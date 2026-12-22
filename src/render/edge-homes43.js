import survey from '../geo/edge-homes43.json' with {type:'json'}
import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'

const lime=0xe6e1d3
const nolka={tint:0xd9cfaf,stone:0x744e3d,door:0x61554a,glass:0x7d9d97,nolka:true}
const porch={tint:0xe5ded0,stone:0x594138,door:0x49332e,hood:0x42322e,glass:0xe4e0d9,
  tower:true,panel:true,base:true,fullGlass:true,lower:0x806454,pier:0xb96b42}
const blue={...porch,pier:0xbe7047,film:0x4c7197}
const yellow={...porch,pier:0xbf764c,film:0xadb064}
const red=0xc74422

export const edgeFronts={
  1327:{tint:0xd9d3bb,stone:0x815541,glass:lime,panel:true,base:true,door:0x573f34,
    loggias:{11:[1,2,6,7,10,11,15,16,20,21]}},
  18967:{...nolka,hip:0x75554a,glass:lime,loggias:{3:[0,1,4,5,8,9]}},
  18996:{...nolka,loggias:{1:[0],5:[0]}},
  18997:{...nolka,loggias:{1:[0],5:[0]}},
  19001:{...nolka,loggias:{1:[0,6]}},
  19002:{...nolka,loggias:{1:[0,7]}},
  23166:{...blue,lower:0x75635a,pier:0xb78652,portal:0x4c4136},
  29813:{...blue,portal:red},
  29810:{...blue,portal:red,band:true},
  29811:{...yellow,portal:red,band:true},
  29812:{...blue,portal:red,band:true},
  29926:{...yellow,portal:red,band:true},
  30253:{...porch,portal:0x4e3229},
  30254:{...porch,portal:0x4e3229}
}
for(const [id,address] of [...survey.profiles,...survey.polevaya.profiles])edgeFronts[id].address=address

// Keep paint aligned to bays in both levels of detail. Most long façades
// repeat a pair of apricot panels between darker spandrels and glass.
export function edgePaint(m,j,k,section){
  if(k===0)return m.band&&section?0xa9a6a0:m.lower
  if(k===1&&m.portal===red)return m.band&&section?0xd4d0c7:m.lower
  if(j%7===1||j%7===2)return m.pier
  return m.tint
}

export function edgeTrim(s,b,m,L,floor,port,i,step){
  if(m.nolka){
    if(b.levels!==2||L<5)return
    for(const y of [floor+.23,floor+.46,b.h-.695,b.h-.44])
      s.rect(0xb4a58c,L/2,y,.027,L,.096)
    return
  }
  if(!m.tower||b.party?.[i])return
  const n=Math.round(L/step)
  if(L<4)return
  for(let j=0;j<n;j++){
    if(j%7!==0&&j%7!==4)continue
    for(let k=2;k<b.levels;k++)
      s.rect(0x916e59,step*(j+.5),b.h-k*floor+.071,.012,step*.652,.782)
  }
  if(m.band&&port.length){
    const width=b.doors.some(d=>d.tenants.length)?4.2:L
    if(width===L)s.rect(red,L/2,3.257,.082,L,.631)
    else for(const u of port)s.rect(red,u,3.257,.082,Math.min(width,2*u,2*(L-u)),.631)
  }
  if(b.id===23166)for(const u of port){
    for(let k=1;k<b.levels;k++){
      const y=b.h-(b.levels-k)*floor
      const width=Math.min(3.24,step*.94,2*u,2*(L-u))
      s.box(0xb76a32,u,y+.431,.476,width,1.047,.118)
      s.box(0x93492b,u,y-.069,.291,width,.144,.577)
      for(const sign of [-1,1])s.box(0x884a2b,u+sign*(width/2-.038),y+.458,.24,.082,.98,.46)
    }
  }
  if(m.film&&L>8)for(const h of [2.043,2.214])
    s.rect(m.tint,L/2,h*floor,.027,L,.131)
}

// Five staircase bays at Polevaya 4 have full-width continuous white
// parapets, including directly over the doors. The ground-floor side
// panels flank each entrance, leaving the central approach unobstructed.
export function polevayaFourFront(g,b,e,detail,face){
  const {length:L,x,z,angle}=e
  const district=new Wall(g.use('district'),x,z,angle)
  const trim=detail?new Wall(g.use('details'),x,z,angle):null
  const axes=b.porches.filter(p=>p.i===13).map(p=>p.u).sort((a,b)=>a-b)
  if(axes.length!==5)return false
  const base=.705,f=(b.h-base)/5
  const body=(tile,c,u,y,d,w,h,ao=1,light=0)=>face(district,tile,c,u,y,d,w,h,ao,light)
  body(7,0x7a4d39,L/2,base*.5,.014,L,base,.517)
  function pane(u,y,width,seed,projection=0){
    const glazed=projection>0
    const h=glazed?1.801:1.602,w=width*(glazed?.938:.673)
    body((glazed?30:20)+seed%10,0xf3efe4,u,y,projection+.031,w,h,1,seed)
    if(!trim)return
    trim.rect(0xece7da,u,y-h*.5-.057,projection+.043,w+.12,.097)
    if(glazed)for(const side of [-.49,0,.49])
      trim.rect(seed%6===0?0x967456:0xe7e2d9,u+w*side,y,projection+.065,.061,h)
  }
  for(let k=0;k<5;k++){
    const y=base+k*f
    body(2,0xd7d2bd,L/2,y+f*.5,0,L,f,k?.97:.66)
    let last=0
    const free=end=>{
      const len=end-last
      const count=Math.max(1,Math.round(len/3.08))
      for(let j=0;j<count;j++){
        const step=len/count,u=last+step*(j+.5)
        if(step>=1.97)pane(u,y+.484*f,Math.min(3.5,step),residenceSeed(b.id,13,Math.round(u),k))
        if(trim&&j)trim.rect(0x958877,u-step*.5,y+f/2,.032,.038,f)
      }
    }
    for(const u of axes){
      const half=3.651
      free(u-half)
      for(const side of [-1,1]){
        const gap=k?.021:1.159
        const w=half-gap,centre=u+side*(half-w*.5)
        const seed=residenceSeed(b.id,13,Math.round(centre),k)
        const out=.758,paint=seed%9===1?0xd3cdbf:0xebe9df
        body(5,paint,centre,y+.586,out,w,1.173)
        pane(centre,y+2.061,w,seed,out)
        body(5,paint,centre,y+f-.079,out,w,.163)
        if(trim){
          const a=u+half*side
          trim.batch.quad(0xada99d,trim.point(a,y,0),trim.point(a,y,out),
            trim.point(a,y+f,out),trim.point(a,y+f,0))
          trim.rect(0xc2bdb2,centre,y+.071,out+.016,w,.137)
          for(const j of [-.25,.25])trim.rect(0xbab5a8,centre+w*j,y+.586,out+.023,.025,1.087)
        }
      }
      last=u+half
    }
    free(L)
    if(trim)trim.rect(0xa19785,L*.5,y+f-.043,.018,L,.056)
  }
  if(trim)trim.box(0x958877,L*.5,b.h-.04,.075,L,.126,.226)
  return true
}
