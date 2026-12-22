import {at,campusAt,campusAngle,campusRails,campusLanterns,length,angle,rim,rail,rails,lanterns,flights,letterLine,letterBegin} from '../geo/east-rim.js'
import {toeY,rimY} from '../geo/foreshore.js'
import {Wall} from './masonry.js'

const iron=0x302d2d,pearl=0xfff0d7,granite=0x866e63
const glyph={
  К:['06','32','38'],Р:['06','02','25','53'],А:['61','18','35'],
  С:['20','06','68'],О:['02','28','86','60'],Т:['02','17'],Ж:['08','26','17'],
  И:['06','62','28'],В:['06','02','28','53','68'],Ё:['02','06','35','68'],
  Н:['06','28','35'],У:['04','26']
}
const palette=[0xffd020,0x4abde8,0xfc4736,0x4cc966,0xfdf4de]
// Original line-work for the multi-colour raised festival lettering.
// Read left to right from across the river, parallel to the rail.
function letters(v,detail){
  let x=letterBegin
  for(const [j,key] of [...letterLine].entries()){
    const color=palette[j%palette.length],q=rail-.221
    const pt=i=>[x-.417*(i%3),2.02-Math.floor(i/3)*.875,q]
    if(key!==' '){
      for(const [a,b] of glyph[key])v.bar(color,pt(a),pt(b),.134,4)
      if(key==='Ё')for(const n of [0,2])v.box(color,x-n*.417,2.293,q,.178,.192,.202)
      if(detail)v.box(iron,x-.418,.177,q,.744,.171,.282)
    }
    x-=key===' '?.722:1.324
  }
}
function lamp(v,u,detail){
  const q=rail+.549
  v.cylinder(iron,u,.014,q,.141,.812,.135,7)
  v.cylinder(iron,u,.826,q,.111,4.496,.047,7)
  v.cylinder(iron,u,5.251,q,.142,.609,.043,5)
  for(const k of [-1,1]){
    const x=u+.462*k
    v.bar(iron,[u,4.176,q],[x,4.573,q],.041,5)
    v.cylinder(iron,x,4.521,q,.074,.204,.155,6)
    v.cylinder(pearl,x,4.699,q,.148,.488,.233,6)
    v.cylinder(iron,x,5.174,q,.298,.209,.029,6)
    if(detail)for(const d of [-1,1])v.bar(iron,[x+.124*d,4.708,q],[x+.226*d,5.179,q],.017,4)
  }
}
function fence(v,start,end,detail){
  const n=Math.ceil((end-start)/2.647),pitch=(end-start)/n
  for(const [y,height] of [[.119,.228],[.353,.04],[1.08,.054],[1.18,.084]])
    v.box(y<.15?granite:iron,(start+end)/2,y,rail,end-start+.01,height,y<.15?.448:.058)
  for(let i=0;i<=n;i++){
    const u=start+pitch*i
    v.box(iron,u,.758,rail,.103,1.076,.105)
    if(detail){
      v.cylinder(iron,u,1.264,rail,.095,.132,.068,5)
      v.cylinder(iron,u,1.391,rail,.076,.077,.013,5)
    }
    if(i===n)continue
    for(let j=0;j<4;j++){
      const x=u+(j+.5)*pitch*.25
      v.rect(iron,x,.741,rail,.037,.897)
      if(detail)v.ring(iron,x,.723,rail+.019,pitch*.123,pitch*.11,10,0,Math.PI*2,1.21)
    }
  }
}
function stairs(v,start,end){
  // The movement surface is continuous between tread centres. Quads rather
  // than boxes keep the small height difference below half a step.
  const n=20
  for(let i=0;i<n;i++){
    const a=i*rim/n,d=(i+1)*rim/n,y=toeY+(rimY-toeY)*(i+1)/n+.016
    const p=(u,h,t)=>v.point(u,h,t)
    v.batch.quad(i%2?0xa9a096:0xaca298,p(start,y,a),p(end,y,a),p(end,y,d),p(start,y,d))
    v.batch.quad(0x736861,p(start,y-.171,a),p(end,y-.171,a),p(end,y,a),p(start,y,a))
  }
}
export function archiveQuay(g,x,z,within,detail){
  if(x<735||x>1160||z<154||z>539||!g.world.sites.eastRim)return
  if(x<1035&&z>321){
    const owns=t=>{
      const p=campusAt(t,rail)
      return within(p.x,p.z)
    }
    if(owns(167.449)){
      const p=[{x:927.5,z:463.5},{x:955.9,z:473.7},{x:958.5,z:473.1},{x:967.3,z:459.9},
        {x:975.5,z:447.2},at(18.9,rim+.087),at(-2.801,rim+.087),campusAt(149.1,rim+.197)]
      g.use('paving').horizontal(0xe4d8c8,{p:p.flatMap(q=>[q.x,q.z])},.02,3.588)
    }
    const west=new Wall(g.use('venue'),792.6,389.4,campusAngle)
    if(owns(113.72))stairs(west,108.43,119.14)
    for(const [a,b] of campusRails){
      const n=Math.ceil((b-a)/24)
      for(let i=0;i<n;i++)if(owns(a+(b-a)*(i+.5)/n))fence(west,a+(b-a)*i/n,a+(b-a)*(i+1)/n,detail)
    }
    for(const u of campusLanterns)if(owns(u))lamp(west,u,detail)
    for(let i=0;i<8;i++){
      const lo=18.962+i*19.478,hi=lo+19.478
      if(!owns((lo+hi)/2))continue
      const a=campusAt(lo,14.525),b=campusAt(hi,14.525)
      g.use('paving').strip(0xe4d8c8,a.x,a.z,b.x,b.z,19.045,.013,3.588,.06)
    }
  }
  if(x<875)return
  const owns=u=>{
    const p=at(u,rail)
    return within(p.x,p.z)
  }
  const v=new Wall(g.use('venue'),953,447.4,angle)
  for(const [a,b] of flights)if(owns((a+b)*.5))stairs(v,a,b)
  for(const [a,b] of rails)for(let i=0;i<5;i++){
    if(owns(a+(b-a)*(i+.5)/5))fence(v,a+(b-a)*i/5,a+(b-a)*(i+1)/5,detail)
  }
  for(const u of lanterns)if(owns(u))lamp(v,u,detail)
  if(owns(letterBegin-9))letters(v,detail)
  const n=14
  for(let i=0;i<n;i++){
    if(!owns(length*(i+.5)/n))continue
    const start=i?length*i/n:-2.832,end=length*(i+1)/n
    const d=rim+4.4
    const a=at(start,d),b=at(end,d)
    g.use('paving').strip(0xe4d8c8,a.x,a.z,b.x,b.z,8.805,.017,3.588,.06)
  }
}
