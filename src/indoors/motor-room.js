import {vehicleEntry} from '../garage.js'
import {display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {cruiser} from './restaurant-bike.js'
import {sign} from './finish.js'
import {tyre} from './service-wheels.js'
import {showroom} from './motor-showroom.js'
import {aluminium,armchair,bouquet,coffeeStand,graphite,ink,lounge,panorama,posterWall,reception,white} from './motor-fit.js'

const pi=Math.PI,sides=[-1,1]
function appointment(r){
  const {width:w,depth:d,profile:p,kit:k}=r
  const side=w/2,end=d/2,bosch=p.code==='bosch'
  reception(r,'Приём заказов',false,2.536)
  if(side<3.51)return
  const f=display(r,1.015-side,.034,pi/2)
  lounge(r,f,0,0,bosch?0x2d2726:0x656667,18)
  if(w>9.75){
    coffeeStand(r,f,-2.682,0)
    armchair(r,f,2.484,0,bosch?0x29262b:0x364461,17)
  }
  const car=vehicleEntry(bosch?'liftback':'executive')
  posterWall(r,0-side,.355,pi/2,car,2.17)
  const right=display(r,side,-.447,-pi/2)
  right.block(0,.39,3.01,.818)
  right.box(white,0,.378,.42,3.079,.764,.72)
  right.box(graphite,0,.761,.42,3.112,.062,.784)
  right.box(p.accent,0,.524,.787,2.971,.296,.045)
  for(const s of sides)for(let j=0;j<7;j++){
    const u=s*(j*.137+.299)
    right.box(0xd2c7af,u,.972,.331,.121,.355,.318)
    right.box(j%2?white:p.accent,u,.997,.493,.122,.277,.018)
    right.box(j%2?p.accent:white,u,.988,.506,.063,.151,.009)
  }
  for(const s of sides){
    const x=s*(side-2.773)
    k.box(0x747e8a,x,1.552,-end+.066,1.567,1.947,.087)
    k.box(0x83989f,x,1.541,-end+.126,1.517,1.874,.037)
    for(let i=0;i<4;i++)k.box(0xd7d8d1,x,1.064+i*.036,-end+.169,1.527,.018,.016)
    k.box(white,x,1.452,-end+.169,.052,1.795,.071)
  }
  panorama(r,right,0,2.212,.073,2.542,car)
  if(bosch){
    for(const s of sides)for(let i=0;i<3;i++){
      const x=s*(side-1.159)
      k.box(p.accent,x,1.057+i*.448,-end+.11,1.863,.435,.169)
      for(let j=0;j<8;j++){
        const u=x-.81+j*.23,y=.936+i*.448
        k.rod(j%2?0x384455:ink,u,y,-end+.273,.126,.112,.127)
        k.rod(0xedbc41,u,y+.111,-end+.273,.105,.127,.106)
        k.rod(graphite,u,y+.226,-end+.273,.086,.164,.087)
      }
    }
    const a=display(r,side-1.288,end-1.366,pi)
    a.block(0,0,1.996,.458)
    a.box(white,0,.339,0,1.954,.69,.416)
    for(let j=-15;j<=15;j++)a.box(j%2?0x68843f:0x47754c,j*.061,.831,.06*Math.sin(j),.046,.463,.093,0,.12*Math.sin(j))
    bouquet(a,0,.697,-.057)
  }
}

function trailer(r,f,m,canvas){
  const h=canvas?1.79:1.04
  f.block(0,0,3.074,2.081)
  f.block(1.944,0,1.464,1.192)
  f.box(graphite,0,.49,0,2.964,.145,1.581)
  f.box(0x938469,0,.599,0,2.791,.108,1.48)
  for(const s of sides){
    f.box(aluminium,s*1.467,.824,0,.067,.394,1.581)
    f.box(aluminium,0,.822,s*.747,2.992,.394,.072)
    for(let i=0;i<5;i++){
      f.box(0x93989b,s*1.475,.682+.067*i,0,.083,.027,1.582)
      f.box(0x93989b,0,.682+.067*i,s*.756,2.934,.027,.083)
    }
    if(canvas){
      f.box(0x365374,s*1.398,1.344,0,.057,.816,1.575)
      f.box(0x405e7d,0,1.343,s*.741,2.827,.818,.071)
    }
    for(let i=-1;i<=1;i++)f.box(graphite,i*1.441,(h+.437)/2,s*.79,.083,h-.437,.072)
    f.box(white,0,h,s*.808,2.926,.055,.058)
    f.box(0x7d8184,1.783,.369,s*.382,1.75,.073,.086,s*.467)
    f.box(0xae1c1e,-1.524,.462,s*.618,.118,.147,.326)
    tyre(m,f,-.195,.352,s*.921,.693,'z',22)
    f.rod(aluminium,-.195,.352,s*.929,.416,.218,.416,0,0,pi/2)
    f.rod(graphite,-.195,.352,s*1.039,.098,.065,.098,0,0,pi/2)
    for(let i=0;i<7;i++){
      const a=i*2*pi/7
      f.rod(ink,-.195+Math.cos(a)*.147,.352+.147*Math.sin(a),s*1.041,.068,.017,.068,0,0,pi/2)
    }
    f.box(graphite,-.195,.753,s*.93,.639,.054,.336)
    for(const i of sides)f.box(graphite,-.195+i*.429,.599,s*.93,.389,.038,.317,0,-.967*i)
  }
  f.rod(graphite,2.173,.261,0,.082,.496,.082)
  f.box(ink,2.173,.021,0,.231,.041,.201)
  f.box(0xadb3b4,2.609,.398,0,.303,.14,.138)
  if(canvas)f.box(0x516a86,0,1.759,0,2.935,.061,1.601)
}

function bikeShelf(r,f){
  f.block(0,.277,3.154,.632)
  f.box(ink,0,1.165,.071,3.15,2.282,.137)
  for(let i=0;i<3;i++){
    const y=.326+.546*i
    f.box(aluminium,0,y,.344,3.188,.044,.605)
    for(let j=-2;j<=2;j++){
      const color=[0xbe3725,0xd7c6a9,0x67696e,0x334a71][(j+4+i)%4]
      const x=j*.594
      f.rod(ink,x,y+.095,.387,.204,.174,.198)
      f.ball(color,x,y+.217,.377,.363,.379,.413)
      f.ball(ink,x,y+.241,.491,.341,.23,.245)
      f.ball(0x4e6b7b,x,y+.247,.533,.312,.176,.173)
      f.box(color,x,y+.139,.521,.231,.074,.129)
      f.box(white,x,y+.121,.588,.08,.019,.017)
    }
  }
  sign(r,...f.point(0,2.039,.152),2.981,.368,f.yaw,ink,'Экипировка')
}
function parts(r){
  const m=surface(r,'Витрина · '+r.scene.name)
  const {width:w,depth:d,kit:k}=r
  const a=w/2,b=d/2,bike=r.profile.mode==='bike'
  reception(r,bike?'Экипировка  •  Ремкомплекты':'Комплектующие  •  Ремкомплекты')
  if(bike){
    for(const s of sides){
      const f=display(r,s*3.436,-.134,-s*.408)
      cruiser(m,f)
      f.block(0,.713,2.685,1.149)
      f.box(graphite,0,.043,.717,2.683,.08,1.151)
      f.lamp(0xe4f7ff,0,.047,1.299,2.632,.027,.022)
      bikeShelf(r,display(r,s*a,.013,-s*pi/2))
    }
    r.hosts=[{x:2.122,z:2.326,yaw:.785,variant:9,job:'skyline',speed:0}]
  }else{
    for(const s of sides){
      trailer(r,display(r,s*4.897,.138,s*.64+(s===1?pi:0)),m,s===1)
      posterWall(r,s*a,-1.439,-s*pi/2,vehicleEntry(s===1?'pickup':'van'),3.432)
      const f=display(r,s*a,2.271,-s*pi/2)
      f.block(0,.24,2.446,.583)
      f.box(0xaba8a6,0,1.459,.114,2.446,1.929,.113)
      for(let i=-3;i<=3;i++){
        f.box(ink,.329*i,1.1,.29,.098,1.206,.119)
        f.box(graphite,.329*i,1.636,.395,.102,.107,.317)
        f.rod(ink,.329*i,1.769,.533,.072,.264,.072)
        f.ball(aluminium,.329*i,1.913,.531,.119,.123,.119)
      }
      sign(r,...f.point(0,2.199,.204),2.39,.297,f.yaw,r.accent,'Фаркопы')
    }
    r.hosts=[{x:2.258,z:2.847,yaw:.436,variant:8,job:'presenter',speed:0}]
  }
  lounge(r,display(r,a-2.238,1.432-b),0,0,graphite,9)
  coffeeStand(r,display(r,1.024-a,.902-b),0,0)
  m.finish()
}

export function motorRoom(r){
  if(r.profile.mode==='dealer')return showroom(r)
  if(r.profile.mode==='office')return appointment(r)
  parts(r)
}
