import {arena,sectionPoint,columnPositions,openEnds,endProfile} from '../geo/druzhba.js'
import {Wall,tube} from './masonry.js'

const ivory=0xf5f2e7,cream=0xeeddb7,limestone=0xcec7b6,edge=0x9d9b91,iron=0x454c53
const blue=0x235baa,roof=0x275797,back=0x21385a,red=0xb72d43,shadow=0x574e48
const lettering=[
  [17,27,21,21,17,17,17], // М
  [14,17,17,31,17,17,17], // А
  [30,17,17,30,16,16,16], // Р
  [17,17,19,21,25,17,17], // И
  [17,17,19,21,25,17,17], // Й
  [0,0,0,0,0,0,0],
  [14,17,1,15,1,17,14], // Э
  [7,9,9,9,9,9,17] // Л
]
export function seatColor(q,u,j){
  if(q.west)return j<3||j>=9&&j<12?red:ivory
  if(q.name==='mariel'&&Math.abs(u)<24.61){
    // One colour per pair of adjoining shells. The breve is on row 11.
    const col=Math.floor(u+23.5),k=Math.floor(col/6),bit=col%6
    const code=j===10&&k===4?14:lettering[k]?.[8-j]??0
    return bit>=0&&bit<5&&(code&(16>>bit))?ivory:0x2257a0
  }
  return j<3?red:j<8?ivory:blue
}
function spectatorRows(g,q,detail){
  const batch=g.use('plain'),cap=q.rows*q.rise
  const pt=(f,t,h)=>{
    const {x,z}=sectionPoint(q,f,t)
    return [x,h,z]
  }
  const span=(color,t,y,d,h,dark=1)=>batch.quad(color,pt(0,t,y),pt(1,t,y),pt(1,d,h),pt(0,d,h),undefined,dark)
  const l=q.u1-q.u0
  if(q.passage){
    span(0x454849,0,-.08,0,cap+.1)
    span(0xc9c1ad,0,cap,1,cap)
    return
  }
  const tread=q.depth/q.rows
  const flights=q.aisle?2:1,step=tread/flights
  const n=q.seats
  for(let j=0;j<q.rows;j++){
    const t=j*tread,h=(j+.5)*q.rise
    for(let i=0;i<flights;i++){
      const lo=t+i*step,hi=lo+step,y=h+(i-.5*(flights-1))*q.rise/flights
      span(q.aisle?limestone:edge,lo,j+i?y-q.rise/flights:-.15,lo,y,.54)
      span(q.aisle?0xe0d5bf:0x878782,lo,y,hi,y,.91)
      if(q.aisle&&detail)span(ivory,lo,y+.006,lo+step*.115,y+.006)
    }
    if(q.aisle)continue
    // Keep an unbroken colour field in distant tiles. At arm's length
    // split both the seat and the curved back into individual shells.
    const letter=q.name==='mariel'&&Math.abs((q.u0+q.u1)*.5)<25.5
    const count=detail||letter?n:1
    const start=t+tread*.485,hinge=t+tread*.889,rim=t+tread*.996
    const bottom=h+.306,top=h+.745
    if(detail&&l>1)span(iron,hinge,h,hinge,bottom,.58)
    for(let i=0;i<count;i++){
      const f=(i+(detail?.051:0))/count,F=(i+(detail?.949:1))/count
      const color=seatColor(q,q.u0+(i+.5)*l/count,j)
      batch.quad(color,pt(f,start,bottom+.041),pt(F,start,bottom+.041),pt(F,hinge,bottom),pt(f,hinge,bottom),undefined,.84)
      batch.quad(color,pt(f,hinge,bottom),pt(F,hinge,bottom),pt(F,rim,top),pt(f,rim,top),undefined,.53)
    }
  }
  span(edge,q.depth,cap-.217,q.depth,cap)
  span(limestone,q.depth,cap,q.wall,cap)
  span(q.west?cream:back,q.wall,cap,q.wall,q.height,.5)
  if(q.west)span(roof,q.wall,q.height,1,q.height)
  if(!q.main){
    span(cream,1,-.15,1,q.height,.66)
    span(edge,1,.04,1,.69,.76)
    span(roof,1.005,q.height-.307,1.005,q.height+.076)
    const p0=pt(0,0,0),p1=pt(1,0,0)
    const r0=pt(0,1,0),r1=pt(1,1,0)
    const angle=Math.atan2(r1[2]-r0[2],r1[0]-r0[0])+(q.west?0:Math.PI)
    const w=new Wall(batch,(r0[0]+r1[0])/2,(r0[2]+r1[2])/2,angle)
    const len=Math.hypot(r1[0]-r0[0],r1[2]-r0[2])
    if(q.west&&len>2.36){
      const windows=Math.floor(len/2.36)
      for(let j=0;j<windows;j++){
        const u=(j+.5)*len/windows-len/2
        w.rect(ivory,u,3.21,.054,1.83,3.73)
        w.rect(0x395270,u,3.21,.076,1.61,3.51)
        w.rect(0x71879c,u,4.4,.091,1.61,1.02)
        w.rect(ivory,u,3.21,.1,.075,3.55)
        w.rect(ivory,u,3.87,.1,1.65,.093)
      }
    }
    if(l>2){
      w.box(q.west?ivory:edge,-len/2,q.height*.5,.135,.275,q.height,.342)
      if(!q.west&&detail)w.bar(edge,[-len/2,.6,.243],[len/2,q.height-.65,.243],.095,4)
    }
    if(q.west&&q.aisle&&l>1.6){
      const p=new Wall(batch,(p0[0]+p1[0])/2,(p0[2]+p1[2])/2,Math.atan2(q.uz,q.ux))
      p.box(blue,0,.114,.176,l,.038,.278)
    }
  }
  if(!q.west){
    // Clear the front row, bearing the full cantilever on the rear frame.
    span(roof,-.064,9.53,1.017,8.94)
    span(0x778497,-.064,9.361,1.017,8.765,.85)
    span(ivory,-.064,9.046,-.064,9.558)
    span(0x193966,-.052,8.851,-.052,9.089)
    if(l>1.3){
      const n=Math.ceil(l/4.46)
      for(let i=0;i<n;i++){
        const f=i/n,a=pt(f,.932,8.45),b=pt(f,-.052,9.16)
        tube(batch,edge,a,b,.124,.095,4)
        if(detail){
          tube(batch,limestone,pt(f,.91,7.53),pt(f,.42,8.824),.085,.064,4)
          tube(batch,limestone,pt(f,.98,8.991),pt(f,-.056,9.589),.074,.074,4)
        }
      }
    }
  }
}
function glass(w,u,y,v,width,h,door){
  w.rect(ivory,u,y,v,width+.192,h+.192)
  w.rect(0x243b53,u,y,v+.027,width,h)
  w.rect(0x48677f,u,y+h*.148,v+.043,width-.1,h*.626)
  for(const k of [-1,0,1])w.rect(0xe4e4dc,u+k*width*.25,y,v+.067,.06,h)
  w.rect(0xc9cece,u,y+h*.204,v+.071,width,.067)
  if(door){
    w.rect(0x49596a,u,y-h*.102,v+.101,1.722,h*.798)
    for(const k of [-1,0,1])w.rect(ivory,u+k*.846,y-h*.102,v+.138,.066,h*.794)
    w.rect(ivory,u,y+h*.29,v+.139,1.744,.078)
    for(const k of [-1,1])w.box(0xd0d5d4,u+k*.125,y-.44,v+.181,.041,.508,.096)
  }
}
function entrance(g,b,detail){
  const [x,z,X,Z]=b.p.slice(4,8)
  const w=new Wall(g.use('plain'),(x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x))
  const L=Math.hypot(X-x,Z-z)
  w.box(cream,0,4.88,-3.96,L,10.06,7.92)
  w.box(0x958782,0,.379,.017,L,.906,.066)
  w.box(roof,0,9.882,-3.97,L+.54,.47,8.855)
  w.box(cream,0,11.44,-4.21,16.33,4.48,8.42)
  w.box(roof,0,13.599,-4.05,16.8,.58,9.24)
  for(const k of [-1,1]){
    w.bar(blue,[k*8,12.129,.052],[k*27.9,10.069,.052],.262,4)
    w.batch.quad(cream,w.point(k*8,9.98),w.point(k*27.9,9.98),w.point(k*27.9,10.1),w.point(k*8,12.144))
    w.box(ivory,k*(L/2-.301),4.813,.094,.571,9.71,.343)
    for(let j=0;j<6;j++)w.rect(0xc8bb9e,k*30,1.35+j*1.467,.101,4.48,.033)
  }
  // Three circular cross windows, set above the central double-height portico.
  for(const u of [-5.192,0,5.192]){
    w.ring(ivory,u,10.969,.09,1.828,0,24)
    w.ring(0x254972,u,10.969,.136,1.617,0,24)
    w.ring(0x487799,u,10.969,.143,1.563,0,18,0,Math.PI)
    w.rect(0xe5e2d4,u,10.969,.161,3.247,.097)
    w.rect(0xe5e2d4,u,10.969,.162,.09,3.244)
  }
  w.box(edge,0,8.089,.961,54.89,.187,2.25)
  w.box(ivory,0,8.351,.962,54.5,.399,2.245)
  w.box(ivory,0,4.05,.081,52.4,.402,.271)
  w.rect(back,0,4,.013,51.25,8)
  for(let i=-6;i<=6;i++){
    const u=i*3.91
    glass(w,u,1.79,.157,3.437,3.507,true)
    glass(w,u,6.057,.157,3.459,3.42,false)
  }
  for(const u of columnPositions){
    w.cylinder(ivory,u,.249,1.34,.476,7.48,.386,detail?14:7)
    w.box(limestone,u,.125,1.34,1.051,.339,1.051)
    w.box(ivory,u,7.844,1.34,1.167,.357,1.167)
    if(detail)for(const y of [.365,7.458,7.58])w.cylinder(ivory,u,y,1.34,.532,.11,.532,12)
  }
  for(const k of [-1,1]){
    for(let j=0;j<6;j++){
      w.cylinder(0x919597,k*(13.9+j*2.965),0,3.68,.041,12.04,.034,5)
    }
  }
  const pub=new Wall(w.batch,arena.x,arena.z,arena.angle)
  pub.box(cream,2.941,7.574,82.04,65.27,4.656,3.649)
  pub.box(blue,2.941,9.94,81.876,66.1,.443,5.533)
  pub.box(0x3d5a77,2.941,7.981,80.03,64.87,2.674,.625)
  pub.box(0x8c9daa,2.941,8.728,79.7,64.77,.825,.055)
  for(let i=-20;i<=20;i++)pub.box(ivory,2.941+i*1.604,7.964,79.657,.083,2.683,.067)
  pub.box(cream,2.941,11.24,82.98,16.383,4.139,2.936)
  pub.box(roof,2.941,13.482,82.71,16.92,.563,3.76)
  pub.box(0x3f6282,2.941,11.748,81.417,15.1,2.27,.252)
  for(let i=-4;i<=4;i++)pub.box(ivory,2.941+i*1.842,11.748,81.245,.085,2.274,.082)
  const tunnel=new Wall(w.batch,b.p[28],b.p[29],arena.angle+Math.PI)
  tunnel.box(0xb9ac9c,0,2.744,0,5.24,5.729,.12)
  tunnel.rect(0x242833,0,1.925,.087,4.58,3.86)
  glass(tunnel,0,1.566,.113,2.583,3.028,true)
  g.sign('В раздевалки',...tunnel.point(0,4.351,.181),-tunnel.sin,tunnel.cos,4.152,.746,'#16355c')
  for(const k of [-1,1]){
    pub.box(0xbfb9ad,2.897+k*2.554,2.898,73.43,.167,5.876,13.892)
    for(let i=0;i<9;i++)pub.box(iron,2.897+k*2.554,6.297,66.624+i*1.659,.069,1.052,.069)
    pub.box(ivory,2.897+k*2.554,6.781,73.43,.091,.087,13.879)
  }
}
export function arenaFacades(g,b,detail){
  const west=b.stadiumStand==='west'
  if(west)entrance(g,b,detail)
  const batch=g.use('plain')
  for(const [id,i,j] of openEnds){
    if(id!==b.id)continue
    const {at,t,h}=endProfile(b,i,j)
    const p=(f,y)=>{
      const a=at(f)
      return [a.x,y,a.z]
    }
    const a=west?.806:.902,y=west?6.72:8.83
    batch.quad(cream,p(0,-.146),p(t,-.146),p(t,h+.26),p(0,.26))
    batch.quad(cream,p(t,-.146),p(1,-.146),p(1,h+.26),p(t,h+.26))
    batch.quad(cream,p(a,h+.26),p(1,h+.26),p(1,y),p(a,y))
    if(!west)batch.quad(roof,p(-.064,9.08),p(1,8.46),p(1,8.94),p(-.064,9.562))
    for(const level of [.32,.99]){
      tube(batch,ivory,p(0,level),p(t,h+level),.059,.059,5)
      tube(batch,ivory,p(t,h+level),p(a,h+level),.059,.059,5)
    }
    for(let n=0;n<11;n++){
      const v=n*t/10,d=h*n/10
      tube(batch,iron,p(v,d+.177),p(v,d+1.013),.036,.036,4)
    }
  }
}
export function arenaSectors(g,within,detail){
  if(!g.world.sites.druzhba)return
  for(const q of g.world.sites.druzhba.parts)if(within(q.x,q.z))spectatorRows(g,q,detail)
}
