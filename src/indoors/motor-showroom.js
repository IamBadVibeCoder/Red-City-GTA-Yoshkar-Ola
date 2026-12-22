import {vehicleEntry} from '../garage.js'
import {vehicleWidth,vehicleLength} from '../life/math.js'
import {display} from './retail-fixtures.js'
import {sign} from './finish.js'
import {autumn} from './graphics.js'
import {feature,orderStation} from './motor-feature.js'
import {parkedCars} from './motor-model.js'
import {aluminium,bouquet,coffeeStand,graphite,ink,lounge,panorama,posterWall,reception,white} from './motor-fit.js'

const pi=Math.PI,sides=[-1,1]
function windows(r){
  const {width:w,depth:d,height:h,kit:k}=r
  const venetian=r.profile.code==='haval'
  const wing=w/2-1.159,count=Math.max(2,Math.round(wing/2.475)),span=wing/count
  const edge=d/2-.186,height=venetian?3.474:h-.534
  for(const s of sides){
    for(let i=0;i<count;i++){
      const x=s*(1.16+span*(i+.5))
      k.box(graphite,x,h/2,edge+.072,span,h,.113)
      autumn(r,x,.162+height/2,edge-.021,span-.082,height,s)
      k.box(aluminium,x,.132,edge-.031,span,.06,.097)
      k.box(aluminium,x,2.382,edge-.032,span,.053,.065)
      k.box(graphite,x,2.966,edge-.042,.04,1.15,.048)
      if(venetian){
        k.box(0xd0cdc0,x,(h+3.89)/2,edge-.021,span-.082,h-3.937,.049)
        k.box(graphite,x,3.911,edge-.032,span-.06,.054,.072)
        for(let l=0;l<3;l++)k.box(0xe5ddd4,x,4.14+l*.82,edge-.051,span-.16,.018,.02)
      }
    }
    for(let i=0;i<=count;i++)k.box(graphite,s*(1.16+span*i),h/2,edge-.061,.084,h,.157)
  }
  k.box(graphite,0,2.645,edge+.156,2.28,.573,.052)
  k.box(graphite,0,3.111,edge,.045,.67,.085)
  autumn(r,0,3.315,edge-.015,2.21,.804,1)
  if(venetian)k.box(0xa6a7a5,0,(h+3.732)/2,edge,2.25,h-3.735,.081)
}

function beams(r){
  const {width:w,height:h,depth:d,kit:k}=r
  const n=Math.floor(d/5),step=w*.125
  for(let i=0;i<n;i++){
    const z=(i+.5-n/2)*d/n
    k.box(0xa6a5a4,0,h-.154,z,w,.096,.116)
    k.box(0xb9bdbb,0,h-.735,z,w,.079,.087)
    for(let j=0;j<8;j++){
      k.box(0xb6b9b6,(j-3.5)*step,h-.442,z,Math.hypot(step,.58),.059,.063,0,(j%2?1:-1)*Math.atan2(.58,step))
    }
    for(const s of sides){
      k.box(0xcdcecf,s*(w/2-.139),(h-.104)*.5,z,.23,h-.197,.235)
      k.box(graphite,s*(w/2-.139),.163,z,.265,.325,.28)
    }
  }
}

function spots(r){
  const {depth:d,width:w,height:h,kit:k}=r
  const m=Math.round(w/3.125),n=Math.round(d/3.05)
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
    const x=(i+.5-m/2)*w/m,z=(j+.5-n/2)*d/n
    k.box(graphite,x,h-.049,z,.741,.082,.281)
    for(const s of sides)k.lamp(0xeef8fc,x,h-.093,z+.093*s,.704,.015,.068)
  }
  const drop=h*.689,len=Math.min(d*.682,11.38),wide=Math.min(w*.657,14.794)
  for(const s of sides){
    for(let i=-1;i<=1;i++)k.box(graphite,s*wide/2,(h+drop)/2,i*len*.5,.024,h-drop,.024)
    k.box(ink,s*wide/2,drop,0,.097,.113,len)
    k.box(ink,0,drop,s*len/2,wide,.113,.097)
    for(let i=-3;i<=3;i++){
      const x=s*wide/2,z=i*len*.132
      k.rod(ink,x,drop-.128,z,.095,.191,.095)
      k.rod(ink,x,drop-.267,z,.158,.246,.158,0,s*.419)
      k.lamp(0xffebce,x+s*.043,drop-.394,z,.104,.041,.081)
    }
  }
}

function panel(r){
  const {depth:d,width:w,height:h,kit:k,accent:c,profile:p}=r
  const back=-d/2
  const span=Math.min(w*.584,13.21)
  k.box(p.woodSlats?0xe1e0df:0xe6e1d6,0,1.658,back+.023,span,3.306,.044)
  for(const s of sides){
    if(p.woodSlats){
      const size=(span/2-2.751),slats=Math.floor(size/.083)
      for(let j=0;j<slats;j++)k.box([0x9d7152,0xa37e60,0x966948][j%3],s*(2.76+j*.083),1.622,back+.084,.066,3.227,.076)
    }else{
      const length=w*.5-2.67
      for(const y of [2.26,2.357])k.box(c,s*(w/2-length/2),y,back+.187,length,.079,.082)
    }
  }
  if(p.mezzanine){
    k.box(0xb8b9b9,0,3.571,back+1.53,w,.381,3.06)
    k.lamp(0xfff0d7,0,3.348,back+2.996,w-.04,.042,.034)
    for(let i=0;i<16;i++){
      const x=w*((i+.5)/16-.5)
      k.box(i%3?0x4c5b62:0x657277,x,5.377,back+.083,w/16-.051,3.159,.087)
      k.box(aluminium,x-w/32,4.302,back+3.035,.037,1.14,.058)
      if(i%4===0){
        k.box(white,x,5.158,back+1.01,.167,3.035,.27)
        k.lamp(0xfff3e8,x,6.964,back+1.336,1.137,.025,.27)
      }
      k.box(0x9caaaf,x,4.037,back+3,w/16-.02,.53,.071)
    }
    for(let j=0;j<4;j++)k.box(aluminium,0,4.431+.12*j,back+3.045,w,.034,.041)
  }else if(h>4.25){
    k.box(graphite,0,3.638,back+.104,span,.326,.175)
    k.lamp(0xfff7f1,0,3.471,back+.146,span-.105,.035,.065)
  }
}

function place(r,v,x,z,theta,paint,rows){
  const c=Math.abs(Math.cos(theta)),s=Math.abs(Math.sin(theta)),w=vehicleWidth(v.shape),l=vehicleLength(v.shape)
  const span=w*c+l*s,deep=l*c+w*s
  // Five short blockers follow the display angle, keeping the corners open.
  for(let i=-2;i<=2;i++){
    const a=i*l/5
    r.block(x+a*Math.sin(theta),z+a*Math.cos(theta),w*c+l*.2*s+.066,l*.2*c+w*s+.066)
  }
  if(!v.spec.axles){
    const fx=Math.sign(x)*Math.max(2.23,Math.abs(x)-Math.min(span*.388,1.128)),fz=z+deep*.5+.317
    if(fz<r.depth*.5-.85){
      const f=display(r,fx,fz,-.374)
      f.block(0,0,.456,.343)
      f.box(graphite,0,.025,0,.374,.043,.257)
      f.box(aluminium,0,.552,0,.093,1.027,.049)
      f.box(ink,0,1.166,0,.511,.367,.061)
      sign(r,...f.point(0,1.17,.039),.463,.319,f.yaw,graphite,v.name,v.type)
    }
  }
  rows.push({x,z,theta,paint,v,y:.019})
}

function consultation(r,f){
  f.block(0,0,2.363,1.711)
  f.box(white,0,.774,0,2.377,.054,.819)
  for(const s of sides){
    f.box(graphite,s*.993,.384,0,.096,.763,.768)
    f.box(graphite,s*.681,.417,.698,.479,.136,.439)
    f.box(ink,s*.681,.661,.876,.473,.496,.061,0,0,.141)
    for(const u of sides)for(const v of sides)f.box(graphite,s*.681+u*.181,.202,.683+v*.176,.031,.402,.031)
  }
  f.box(ink,.458,.832,0,.359,.044,.23)
  f.box(graphite,.458,.936,.034,.068,.25,.055)
  f.box(ink,.458,1.114,.061,.638,.341,.055)
  f.box(white,.027,.819,.032,.24,.033,.299,.123)
  bouquet(f,-.774,.812,-.06,.394)
}

export function showroom(r){
  const {width:w,depth:d,profile:p,kit:k}=r
  const a=w/2,b=d/2
  const large=w>=15.1&&d>=12.29
  reception(r,'Сервис  •  Запчасти',p.woodSlats,large?4.521:2.527)
  const list=p.models.map(vehicleEntry)
  if(!large){
    posterWall(r,0-a,.057,pi/2,list[0])
    orderStation(r,a-1.15,-.097,-pi/2)
    if(w>7.72)lounge(r,display(r,1.135-a,-.146,pi/2),0,0,0x665040,15)
    return
  }
  windows(r)
  panel(r)
  if(p.beams)beams(r)
  if(p.linear)spots(r)
  const hv=p.code==='haval'
  if(hv){
    for(let i=-1;i<=1;i++)k.box(0xc9bbab,i*7.9,.004,0,1.77,.009,d)
  }
  const x=-Math.min(5.368,Math.max(4.698,a-3.58)),z=b>8.22?.164*b:0
  const hero=feature(r,x,z)
  const rows=[]
  const one=list[1],two=list[2],three=list[3]
  const firstX=p.truck?6.512:Math.min(5.79,a-2.23)
  const angle=p.truck?pi+.254:pi+.408
  place(r,one,firstX,p.truck?-b*.38:-1.787,angle,one.palette[4]??one.shape.color,rows)
  if(w>21.01){
    const next=p.truck?list[3]:two
    place(r,next,a-2.612,-1.89,pi-.077,hv?0xe6e5df:next.shape.color,rows)
  }
  if(d>15.37&&!p.truck){
    const back=three||two
    place(r,back,x-1.058,-b+2.096,pi*1.487,hv?0x95222c:back.shape.color,rows)
  }
  if(d>19.71&&w>24&&three){
    place(r,one,x-4.418,1.96,pi+.05,0xf2eee6,rows)
  }
  parkedCars(r,rows)
  const area=display(r,a-1.419,b-2.634,-pi/2)
  lounge(r,area,0,0,hv?0xb99b7c:p.code==='graphite'?0x756b69:0xe1d8c6,w>20?17:24)
  const consult={x:2.179,z:-1.146,yaw:1.885,speed:0,job:'presenter',variant:8}
  r.hosts=[consult,{x:3.331,z:-.022,yaw:-.89,job:'skyline',variant:r.seed%2?3:12,speed:0}]
  if(w>20.7&&d>15.2){
    consultation(r,display(r,4.331,-b+1.532))
    coffeeStand(r,display(r,a-1.278,-b+1.634,-pi/2),0,0)
  }
  const side=display(r,0-a,-.412,pi/2)
  panorama(r,side,0,Math.min(2.625,r.height*.471),.12,Math.min(d*.418,6.772),hero)
  if(d>14.1)posterWall(r,a,2.862,-pi/2,one,4.736)
  if(w>22){
    panorama(r,display(r,a-3.308,-b),0,1.963,.317,4.063,hero)
    panorama(r,display(r,3.586-a,-b),0,2.374,.317,3.861,two)
  }
}
