import {display,desk} from './retail-fixtures.js'
import {marker} from './essen-displays54.js'
import {bakery,bottle,espresso} from './food-display.js'
import {seat} from './food-seats.js'

const white=0xefece7,blue=0x457dab,steel=0xa7aaaa,black=0x2d2b2e,navy=0x234276
const both=[-1,1],turn=Math.PI/2

function tub(f,x,y,z,id){
  const dark=id%3===0,body=dark?black:white,paint=[0x379353,0x236caf,0xbf4f33,0xea9849,0x913e64][id%5]
  f.rod(body,x,y+.138,z,.219,.276,.219)
  f.rod(paint,x,y+.149,z,.222,.16,.222)
  f.box(white,x,y+.161,z+.106,.134,.056,.013)
  f.rod(body,x,y+.282,z,.158,.066,.158)
  f.rod(dark?0xe9e9e9:black,x,y+.31,z,.199,.042,.199)
}
function nutrition(r){
  const {depth:d,width:w,zCounter:z}=r
  const back=display(r,0,-d*.5)
  back.box(black,0,1.576,.044,w,3.151,.084)
  marker(r,'ГЕРКУЛЕС',0,2.489,-d*.5+.102,2.854,.84,0,0x262d30,'Спортивное питание')
  desk(r,white,steel,2.452)
  for(const s of both){
    const f=display(r,s*w*.5,0,-s*turn)
    const length=d-1.621
    f.box(white,0,1.304,.063,length,2.599,.111)
    f.block(0,.271,length,.541)
    for(let i=0;i<5;i++){
      const y=.272+.469*i
      f.box(white,0,y,.27,length,.055,.541)
      f.lamp(0xe5f0ff,0,y+.406,.379,length-.092,.042,.048)
      const n=Math.floor(length/.298)
      for(let j=0;j<n;j++){
        const u=(j+.5-n*.5)*length/n
        tub(f,u,y+.031,.298,i*3+j+s+1)
        if(!(j%3))f.box(0xd8c470,u,y,.547,.173,.059,.013)
      }
    }
    const a=display(r,s*2.087,z+2.439)
    a.box(white,0,.39,0,.849,.763,1.919)
    a.block(0,0,.858,1.942)
    for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++)tub(a,i*.251,.776,j*.316,i+j+6)
  }
}
function jug(f,x,y,z){
  const water=0x689bcc
  f.rod(water,x,y+.213,z,.346,.421,.346)
  f.rod(0xadc8df,x,y+.214,z,.352,.141,.352)
  for(const s of both)f.rod(0x4c81ab,x,y+.212+s*.157,z,.363,.036,.363)
  f.flare(water,x,y+.468,z,.338,.116,.338)
  f.rod(water,x,y+.538,z,.113,.139,.113)
  f.rod(navy,x,y+.608,z,.14,.044,.14)
}
function waterOffice(r){
  const {width:w,depth:d,kit:k}=r
  desk(r,white,blue,2.45)
  marker(r,'ЦАРИЦА',0,2.112,-d*.5+.083,2.529,.727,0,blue,'ОТДЕЛ ПРОДАЖ')
  const shelf=display(r,-w*.5,.414,turn)
  shelf.box(white,0,1.028,.049,4.117,2.053,.091)
  shelf.block(0,.279,4.118,.564)
  for(let i=0;i<3;i++){
    const y=.108+i*.69
    shelf.box(steel,0,y,.281,4.119,.053,.562)
    for(let j=-4;j<=4;j++)jug(shelf,.428*j,y+.029,.307)
  }
  for(const s of both){
    const f=display(r,w*.5,-.478+1.816*s,-turn)
    f.box(white,0,.581,.281,.522,1.143,.49)
    f.block(0,.28,.539,.55)
    f.box(0x505664,0,.781,.532,.449,.378,.023)
    for(const a of both)f.box(a===1?0x175fa1:0xcf3734,a*.137,.937,.545,.089,.092,.044)
    jug(f,0,1.158,.251)
  }
  for(let i=0;i<5;i++)bottle(k,1.291+i*.222,.01,-d*.5+.284,i)
  r.block(1.71,-d*.5+.292,1.118,.355)
}
function snackBar(r){
  const {width:w,depth:d,zCounter:z,kit:k}=r
  desk(r,0x71915e,white,4.18)
  bakery(r,1.101,1.025,z,1.677)
  espresso(k,-1.433,1.023,z,black)
  const back=-d*.5
  marker(r,'БУФЕТ',0,2.607,back+.128,2.552,.766,0,0xe8a138,'ПИРОЖКОФФ')
  for(const s of both){
    const x=1.626*s
    k.box(0xf7f4e3,x,1.127,back+.183,1.349,2.232,.339)
    k.box(0x577252,x,1.105,back+.359,1.269,1.972,.04)
    r.block(x,back+.222,1.364,.468)
    for(let i=0;i<4;i++){
      const y=.272+i*.451
      k.box(white,x,y,back+.423,1.241,.027,.169)
      for(let a=-2;a<=2;a++)bottle(k,x+a*.22,y+.013,back+.422,i+a+3)
    }
  }
  r.waiting=[]
  seat(r,'canteen',3)
}
export function centuryShop61(r){
  if(r.profile.code==='nutrition61')return nutrition(r)
  if(r.profile.code==='spring61')return waterOffice(r)
  snackBar(r)
}
