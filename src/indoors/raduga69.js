import {display} from './retail-fixtures.js'
import {text} from './press.js'
import {nameplate} from './beauty-signs.js'
import {marker} from './beauty-stock.js'

const ink=0x17171c,white=0xf6f1e7,blue=0x233666
const rainbow=[0xe04536,0xf7873b,0xf0cd42,0x6dad4f,0x4399ca,0x863496]
export function radugaLights(room){
  const {kit:k,width:w,depth:d,height:h,profile:p}=room
  const n=Math.max(2,Math.round(w/2.63)),m=Math.max(2,Math.round(d/2.12))
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const x=w*((i+.5)/n-.5),z=d*((j+.5)/m-.5)
    k.box(0x9b9792,x,h-.025,z,.655,.049,.655)
    k.lamp(p.glow,x,h-.053,z,.607,.012,.607)
  }
  // The down-tilted display hangs over the end of the left rack.
  const f=display(room,-2.16,d/2-3.04,.37)
  const y=h-.418
  f.box(ink,0,h-.136,0,.043,.272,.048)
  f.box(ink,0,y,0,.869,.499,.065,0,0,.128)
  f.box(0x29303c,0,y,.034,.795,.43,.024,0,0,.128)
  for(const [j,c]of rainbow.entries())f.box(c,(j-2.5)*.11,y,.066,.108,.073,.014)
  const rear=display(room,0,room.zCounter-1.94)
  for(const [j,c]of rainbow.entries())rear.box(c,(j-2.5)*.41,2.14,.239,.418,.092,.057)
}

export function radugaBay(f,p,stock,s,i,n,width){
  const men=s<0&&i===0
  const pressed=s>0&&i===0
  const body=men?blue:ink
  const title=men?'MEN      MEN      MEN':pressed?'MAKE UP':i===1&&s<0?'ДЛЯ ДОМА':s<0?'ДЛЯ ВОЛОС':'УХОД'
  f.box(body,0,1.205,.072,width,2.41,.148)
  f.box(body,0,.173,.216,width,.346,.407)
  f.block(0,.239,width+.019,.487)
  for(const k of [-1,1])f.box(body,k*(width*.5-.026),1.237,.236,.052,2.372,.447)
  nameplate(f,{...p,trim:body},0,2.343,.447,width,.298,title,true)
  const count=pressed?5:4
  const kind=s>0?'care':i===1?'home':men?'scent':'soap'
  for(let j=0;j<count;j++){
    const y=.351+j*1.848/count
    f.box(body,0,y,.289,width,.049,.426)
    f.box(0x474853,0,y,.511,width,.047,.021)
    if(pressed)f.lamp(white,0,y+.318,.37,width-.072,.014,.051)
    if(pressed&&j===2)stock.makeup(f,0,y+.028,.402,Math.floor((width-.21)/.19))
    else{
      const amount=Math.max(3,Math.floor((width-.165)/(kind==='home'?.201:.165)))
      for(let q=0;q<amount;++q){
        const x=(q-(amount-1)*.5)*(width-.134)/amount
        const hue=(i+3*j+(q>>1))%8
        if(pressed||(!men&&(q+j)%6<2))stock.carton(f,x,y+.027,.346,kind,hue)
        else stock.bottle(f,x,y+.027,.354,kind,hue)
        if(q%2===0)marker(f,x,y,.53,hue,kind)
      }
    }
  }
}
