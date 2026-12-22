import {display,desk} from './retail-fixtures.js'
import {marker} from './restaurant-art.js'

const ivory=0xefe9e1,steel=0xa7a8a9,ink=0x3f4146,claret=0x812d35,oak=0xba916e
const turn=Math.PI*.5

function pallet(f,x,y,z,scale){
  const box=(tone,u,v,t,a,b,c)=>f.box(tone,x+u*scale,y+v*scale,z+t*scale,a*scale,b*scale,c*scale)
  for(const a of [-.333,0,.333]){
    box(0xc9a17c,0,.012,a,1.2,.024,.113)
    for(const b of [-.529,0,.529])box(0xaa7751,b,.059,a,.143,.081,.11)
  }
  for(const a of [-.534,0,.534])box(0xca9e71,a,.108,0,.132,.022,.801)
  for(let j=0;j<5;j++)box(j%2?0xd9ae86:0xe9bc89,0,.132,(j-2)*.169,1.2,.026,.13)
}

function showroom(r,left,right){
  const rack=0x38594f
  marker(left,'ОБРАЗЦЫ ТАРЫ',rack,0,2.447,.066,2.734,.436)
  for(const x of [-1.451,0,1.451])for(const z of [.131,1.015])left.box(rack,x,1.129,z,.07,2.251,.077)
  for(const y of [.196,1.196]){
    left.box(steel,0,y,.562,2.956,.081,1.048)
    for(const a of [-1,1]){
      const x=a*.726
      for(let j=0;j<(a===1?4:3);j++)pallet(left,x,y+.042+j*.15,.561,.991)
      left.box(ivory,x,y+.106,1.101,.397,.185,.022)
    }
  }
  left.block(0,.554,3.019,1.139)
  right.box(oak,0,.768,.617,2.587,.094,1.176)
  for(const k of [-1,1])right.box(ink,k*1.14,.381,.621,.079,.76,1.091)
  right.block(0,.61,2.634,1.26)
  pallet(right,.561,.821,.637,.574)
  for(let i=0;i<5;i++)right.box(i%2?0xf9eed7:0xd9ceb9,-.681,.819+i*.016,.697,.483,.015,.369)
  marker(right,'ОТДЕЛ ПРОДАЖ',rack,0,1.955,.077,2.153,.341)
}

function roadHall(r,left,right){
  left.box(ink,0,1.625,.083,3.528,1.632,.109)
  left.box(0xd6e0d1,0,1.619,.148,3.427,1.516,.03)
  for(let i=0;i<5;i++){
    const u=(i-2)*.601
    left.box(0xfaf6d9,u,1.646,.181,.559,1.184,.036)
    for(let j=0;j<6;j++){
      left.box(j?0x777977:claret,u,2.06-.121*j,.206,.447,j?.02:.047,.018)
    }
  }
  marker(left,'ИНФОРМАЦИЯ',claret,0,2.72,.071,2.26,.352)
  for(const k of [-1,1]){
    const x=2.281*k
    left.box(0x916048,x,1.068,.054,.989,2.132,.071)
    left.box(0x75513e,x,1.056,.107,.844,2.103,.063)
    left.box(steel,x-.285,.983,.16,.181,.045,.086)
    marker(left,k<0?'101':'102',claret,x,1.643,.156,.391,.195)
  }
  for(let i=-2;i<=2;i++){
    const x=i*.626
    right.box(0x4c4947,x,.434,.427,.586,.133,.547)
    right.box(0x594e49,x,.774,.194,.578,.528,.094)
    for(const a of [-.199,.199])right.box(steel,x+a,.217,.437,.046,.434,.457)
  }
  right.block(0,.416,3.126,.641)
  marker(right,'ПРИЁМНАЯ',claret,0,1.986,.092,2.093,.361)
}

export function office75(r){
  const road=r.profile.code==='roads75'
  const {kit:k,width:w,depth:d,zCounter:z}=r
  desk(r,road?0x87523b:0xc38d64,ivory,road?3.358:2.814)
  const back=display(r,0,-d*.5)
  marker(back,road?'МАРИЙ ЭЛ ДОРСТРОЙ':'НОРВУД',r.profile.accent,0,2.157,.068,3.074,.527)
  const left=display(r,-w*.5+.039,.312,turn)
  const right=display(r,w*.5-.035,.329,-turn)
  if(road)roadHall(r,left,right)
  else showroom(r,left,right)
  for(const s of [-1,1])for(let i=0;i<3;i++){
    k.box(i===2?r.profile.accent:ivory,s*.971,1.023+i*.021,z,.335,.021,.254,.075*s)
  }
}
