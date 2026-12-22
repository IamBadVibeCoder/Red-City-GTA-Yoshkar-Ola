import {display,desk} from './retail-fixtures.js'
import {marker} from './essen-displays54.js'
import {text} from './press.js'

const white=0xefe9e1,chrome=0x8e8f91,steel=0x5c5d5e,black=0x28282a
const orange=0xf66b17,red=0xc1302f,gold=0xf5c62a,green=0x339046,blue=0x18447d,teal=0x30aeb1
const turn=Math.PI/2,both=[-1,1]
const colors=[gold,green,blue,teal,red,0xeca323,0x704790]

export function torgUnitPlan(d,t){
  if(d.b?.addr!=='Первомайская улица, 113')return
  const p={evidence:'hall',blind:true,linear:true,tileSpan:1.75,tiles:0xbbb2a7,
    color:0xeeebe4,grid:.588,ceiling:0xf2eee3,rib:0xb5b3b0}
  if(t.name==='DNS Technopoint')return {...p,family:'tech',code:'technopoint58',
    w:8.82,d:14.71,h:3.72,kind:'pickup',base:white,accent:orange,grid:.23,ceiling:0x46474c,rib:0x737577}
  if(t.name==='Лайк Парк')return {...p,family:'play58',code:'like58',
    w:15.28,d:19.1,h:3.91,color:gold,tiles:0x78b247,accent:green}
}

function terminal(f,u,kind){
  const v=.457
  f.box(steel,u,.042,v,.554,.078,.678)
  f.box(orange,u,.589,v,.451,1.128,.391)
  f.box(white,u,.864,v+.216,.319,.195,.061)
  f.box(black,u,.873,v+.247,.256,.066,.028)
  f.box(black,u,1.453,v,.521,.733,.354)
  f.box(white,u,1.458,v+.189,.476,.676,.043)
  for(let i=0;i<5;i++){
    f.box([blue,orange,teal,steel,blue][i],u,1.689-i*.115,v+.218,.377,.071,.019)
    f.box(white,u+.11,1.689-i*.115,v+.229,.087,.013,.008)
  }
  f.lamp(0xa6eae9,u,1.104,v+.201,.29,.028,.021)
  f.label(kind,168,26,(g,W,H)=>{
    g.fillStyle='#eeeae4';g.fillRect(0,0,W,H)
    text(g,kind,W/2,H/2,W-6,'bold 17px sans-serif',blue)
  },u,2.01,.086,1.115,.183)
}
export function technopoint58(r){
  const {width:w,depth:d,height:h,zCounter:z,kit:k}=r
  desk(r,white,orange,3.985)
  const back=display(r,0,-d*.5+.013)
  back.box(orange,0,h-.54,.036,w-.042,.89,.053)
  marker(r,'DNS   |   TECHNOPOINT',0,h-.563,-d*.5+.1,4.611,.734,0,orange)
  for(const s of both){
    const f=display(r,s*(w*.5-.041),0,-s*turn)
    f.box(orange,0,h-.54,.022,d-.08,.891,.051)
    f.box(steel,0,.109,.037,d-.078,.211,.065)
    f.box(0xc9cdd0,0,.248,.021,d-.073,.062,.047)
    const tag=s===1?'ТЕРМИНАЛЫ':'САМОСТОЯТЕЛЬНАЯ ПРОВЕРКА ТОВАРА'
    marker(r,tag,...f.point(0,h-.53,.094),s===1?3.046:7.263,.491,f.yaw,orange)
    const bank=display(r,s*3.093,z+.532)
    bank.block(0,.19,1.763,1.121)
    for(let i=0;i<=6;i++){
      const y=.126+i*.358
      bank.box(steel,0,y,0,1.711,.041,.684)
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.406
        bank.box([white,0xc2905e,orange,black][(j+i)%4],x,y+.175,.056,.365,.303,.474)
        bank.box(white,x,y+.193,.299,.259,.18,.019)
        for(let q=0;q<3;q++)bank.box(steel,x,y+.223-q*.043,.313,.178,.017,.007)
      }
    }
    for(const a of both)bank.box(chrome,a*.847,1.277,0,.045,2.496,.694)
    if(s===1){
      for(const [j,label] of ['ОФОРМЛЕНИЕ','ОПЛАТА','ВЫДАЧА'].entries())terminal(f,(j-1)*1.272,label)
      f.block(0,.43,3.286,.87)
      for(let j=0;j<4;j++){
        const x=2.375+.77*j
        f.box(orange,x,.412,.474,.741,.311,.726)
        f.box(orange,x,.781,.198,.748,.746,.19,0,0,-.116)
        for(const a of both)f.box(steel,x+a*.275,.124,.482,.065,.247,.519)
      }
      f.block(3.564,.436,3.151,.894)
    }else{
      for(let i=0;i<5;i++){
        const x=(i-2)*1.862
        f.box(white,x,.931,.401,1.856,.074,.804)
        f.box(orange,x,.889,.815,1.854,.122,.037)
        f.box(white,x,.448,.12,1.824,.887,.171)
        for(const s of both){
          f.box(orange,x+.879*s,.451,.389,.044,.911,.701)
          f.box(white,x+.199*s,1.327,.062,.19,.132,.052)
          f.rod(black,x+.199*s,1.327,.089,.073,.017,.073,0,0,turn)
        }
        f.box(steel,x,1.028,.432,.806,.051,.568)
      }
      f.block(0,.428,9.33,.856)
    }
  }
  for(const s of both)for(let j=-5;j<=5;j++){
    k.box(steel,1.542*s,h-.093,j*1.164,.832,.126,.816)
    k.lamp(0xfffdf1,1.542*s,h-.17,j*1.164,.777,.061,.752)
  }
}

export function like58(r){
  const {width:w,depth:d,height:h,zCounter:z,kit:k}=r
  desk(r,green,white,2.746)
  marker(r,'ЛАЙК ПАРК',0,2.2,-d*.5+.129,4.353,1.272,0,green)
  const f=display(r,-w*.5+.073,.473,turn)
  f.block(0,2.043,9.042,4.18)
  f.box(green,0,.423,2.065,8.967,.821,4.083)
  for(const a of both)f.box(blue,4.236*a,.812,2.052,.5,.432,4.072)
  f.box(0x4fb244,0,.839,4.027,8.46,.415,.374)
  for(let i=0;i<24;i++)for(let j=0;j<11;j++){
    const seed=i*73+j*41+i*j*139
    const u=(i-11.5)*.318,v=2.012+(j-5)*.294
    f.box(colors[seed%7],u,.946+.177*Math.sin(seed),v,.35,.384,.35,seed%5*.31,
      (seed%11-5)*.111,(seed%13-6)*.126)
  }
  for(let i=-5;i<=5;i++)for(let j=0;j<3;j++)
    f.box(green,i*.744,1.47+j*.678,.039,.159,.116,.107,i*.179,.27*i)
  marker(r,'LIKE  ПАРК',...f.point(0,2.021,.17),3.29,1.383,turn,green)
  const walls=display(r,w*.5-.052,.619,-turn)
  walls.box(0x2d553f,0,2.03,.026,10.719,3.564,.062)
  for(let i=-3;i<=3;i++)walls.box(blue,i*1.73,2.074,.136,.096,3.638,.136)
  walls.block(0,1.902,10.411,3.877)
  for(let i=-2;i<=2;i++){
    const x=i*2.013
    walls.box(green,x,.403,1.911,2.004,.771,3.732)
    walls.box(black,x,.78,1.884,1.753,.059,3.156)
    for(const s of both)walls.box(white,x+s*.698,.815,1.901,.032,.008,2.732)
    walls.box(red,x,.816,1.895,.393,.009,.048)
    walls.box(red,x,.816,1.895,.049,.008,.386)
  }
  for(let j=-3;j<=3;j++)for(const x of [-5,0,5]){
    k.box(steel,x,h-.14,j*2.247,.76,.129,.728)
    k.lamp(0xfff7ee,x,h-.214,j*2.247,.711,.024,.682)
  }
}
