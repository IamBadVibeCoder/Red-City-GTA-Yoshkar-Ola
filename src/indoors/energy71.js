import {desk,display} from './retail-fixtures.js'
import {sign} from './finish.js'
import {text} from './press.js'

const white=0xefece7,green=0x26825d,blue=0x286d91,metal=0xa3a5a4,grey=0x575e61

// The headquarters is an administrative reception, not a payment counter.
export function energyOffice71(r){
  const {kit:k,zCounter:z,width:w,depth:d,height:h}=r
  desk(r,0xd4c0a3,0x535656,3.184)
  sign(r,0,.508,z+.393,2.788,.416,0,green,'ТНС энерго','МАРИЙ ЭЛ')
  const f=display(r,0,-d*.5)
  f.box(0xdcd8cd,0,h*.5,.037,w,h,.074)
  f.box(0x447f6e,0,2.047,.113,4.478,1.351,.061)
  f.label('energy-notice',494,151,(c,W,H)=>{
    c.fillStyle='#196a54';c.fillRect(0,0,W,H)
    text(c,'ТНС энерго Марий Эл',W/2,53,W-39,'bold 38px Arial')
    text(c,'Центральный офис',W/2,112,W-46,'28px Arial')
  },0,2.052,.152,4.275,1.261,false)
  for(const s of [-1,1]){
    const x=s*3.235
    f.box(0x6e6257,x,1.127,.116,1.555,2.251,.11)
    f.box(0xb7926c,x,1.111,.176,1.423,2.196,.047)
    f.box(metal,x-s*.585,.973,.222,.134,.043,.082)
    f.box(0xa6babc,x,1.563,.226,.975,.802,.041)
    f.box(white,x,1.558,.251,.051,.825,.015)
    f.box(white,x,1.677,.261,1.006,.049,.015)
    f.box(green,x,2.474,.126,1.315,.153,.064)
    for(const n of [0,1]){
      const u=s*(w/2-.744),a=2.512-n*3.072
      k.box(metal,u,.278,a,.49,.108,2.256)
      for(const q of [-1,1])k.box(grey,u,.144,a+q*.846,.644,.281,.071)
      for(let j=-1;j<=1;j++){
        k.box(0x4a726a,u,.433,a+j*.749,.664,.158,.688)
        k.box(0x548379,u+s*.295,.774,a+j*.749,.141,.641,.684)
      }
      r.block(u,a,.795,2.321)
    }
    const a=display(r,s*w/2,1.316,-s*Math.PI/2)
    a.box(grey,0,1.993,.029,2.921,1.351,.057)
    a.box(white,0,1.998,.064,2.883,1.291,.032)
    a.box(blue,0,2.496,.091,2.838,.201,.028)
    for(let i=0;i<5;i++){
      const u=(i-2)*.547
      a.box(0xd2d8d1,u,1.893,.102,.492,.769,.012)
      a.box(i%2?green:blue,u,2.166,.119,.351,.061,.014)
      for(let j=0;j<5;j++)a.box(metal,u,2.047-j*.095,.117,.363-j*.024,.017,.007)
    }
    a.box(metal,0,1.556,.16,2.653,.107,.079)
  }
}
