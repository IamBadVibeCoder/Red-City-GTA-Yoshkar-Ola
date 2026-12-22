import {shoeShop} from './friends68.js'
import {beeEntry} from '../geo/friends68.js'
import {caption,doors} from './venue-parts.js'
import {panel} from './retail-base.js'

const iron=0x3c2a2a,pale=0xf5ebd6
function flower(w,u,y,d,c,r=.076){
  for(let i=0;i<5;i++){
    const a=1.256637*i
    w.ring(c,u+Math.cos(a)*r*.681,y+Math.sin(a)*r*.681,d,.47*r,0,6)
  }
  w.ring(0xffdf7c,u,y,d+.013,r*.37,0,6)
}

// A small painted calavera on the burgundy mesh shutter, made with the
// street geometry batch. The flower garland continues over the door.
function mural(w,u){
  const bone=0xf8e8d0,black=0x30292b,d=.157
  w.ring(bone,u,1.54,d,.645,0,20,0,Math.PI*2,1.102)
  w.rect(bone,u,1.1,d,.868,.518)
  w.ring(bone,u,0.858,d,.434,0,12,Math.PI,Math.PI*2,.454)
  for(const s of [-1,1]){
    w.ring(black,u+s*.273,1.6,d+.013,.181,0,12,0,Math.PI*2,1.09)
    w.ring(black,u+s*.04,1.256,d+.016,.065,0,8,0,Math.PI*2,1.479)
    w.ring(black,u+s*.434,1.153,d+.017,.146,0,10,Math.PI*(s>0?.5:-.5),Math.PI*(s>0?1.5:.5))
  }
  w.rect(black,u,0.971,d+.025,.612,.028)
  for(let j=-3;j<=3;j++)w.rect(black,u+j*.083,0.978,d+.031,.018,.116)
  if(!w.detail)return
  for(let j=-3;j<=3;j++)flower(w,u+j*.163,2.091-.016*j*j,.205,[0xa3514c,0x885942,0xc08b47,0x985e6b][Math.abs(j)],.129)
}
function terrace(w,x){
  const fuchsia=0xb7546a,yellow=0xf2bc48
  w.box(iron,x,.243,.687,5.118,.474,.636)
  for(let k=0;k<4;k++){
    w.box(yellow,x,.135+.117*k,1.011,5.164,.106,.064)
    w.box(k===1?0xe9a737:yellow,x,.53,.391+.172*k,5.147,.071,.169)
  }
  for(const u of [-2.56,-.92,.94,2.56]){
    w.box(fuchsia,x+u,.438,1.047,.042,.846,.039)
    w.box(fuchsia,x+u,.852,.647,.044,.045,.821)
  }
  w.box(fuchsia,x,.855,.269,5.145,.052,.054)
  for(let k=0;k<2;k++)w.box(yellow,x,.689+k*.132,.273,5.122,.12,.064)
}
function sangrita(w){
  const wine=0x752d2c,s=54.426
  w.rect(0x482828,50.804,1.368,.083,9.23,2.666)
  for(const u of [47.445,49.962,52.414]){
    w.rect(wine,u,1.312,.097,2.33,2.505)
    w.rect(iron,u+1.191,1.332,.115,.132,2.623)
    if(w.detail)for(let k=-8;k<=8;k++)w.rect(0x502725,u+k*.125,1.279,.114,.019,2.408)
  }
  w.box(0x4c2624,s,1.235,.123,1.446,2.474,.136)
  w.rect(0x873437,s,1.211,.209,1.238,2.348)
  panel(w,8,s,1.507,.219,1.069,1.288,0x755652)
  w.box(0xcc9b5b,s-.463,1.021,.285,.054,.327,.072)
  for(const u of [s-.656,s+.656])w.box(0x475637,u,1.219,.279,.112,2.432,.139)
  w.box(0x425932,s,2.395,.259,1.424,.143,.157)
  mural(w,50.475)
  terrace(w,49.897)
  for(let k=0;k<3;k++)w.rect(0x666260,51.683,2.977+k*.211,.358,6.664,.052)
  for(let k=0;k<16;k++){
    const u=48.77+k*.369
    w.bar(0x12bddd,[u,k%2?2.667:2.878,.489],[u+.369,k%2?2.878:2.667,.489],.067,5)
  }
  if(!w.detail)return
  caption(w,51.71,3.257,.506,5.382,.628,'С А Н Г Р И Т А','#692f2d','#ffe9b0')
  caption(w,51.85,2.404,.317,4.412,.371,'МЕКСИКАНСКАЯ ЕДА И НАПИТКИ','#872426','#ffd6b1')
  caption(w,47.976,1.526,.22,.545,.692,'МЕНЮ','#d9844c','#4f2321')
  for(let k=0;k<23;k++){
    const off=k<9?-.65:k>13?.65:-.65+(k-9)*.325
    flower(w,s+off+Math.cos(2.414*k)*.043,k<9?.148+k*.252:k>13?.184+(22-k)*.251:2.386,.381,
      k%3?0xfffbeb:0x9dae66,.069)
  }
}
export function barWindow66(w,i,glazing){
  if(i===4){
    if(w.b.friends68){shoeShop(w,glazing);return true}
    glazing(w,22.633,32.957,2.546,0xc3b89e,.311)
    w.box(0x34483d,27.792,2.685,.159,5.515,.516,.203)
    if(w.detail)caption(w,27.792,2.687,.284,4.668,.463,'О Б У В Ь','#34483d','#fffcdf')
  }else if(i===5){
    glazing(w,33.093,36.662,2.492,0xcac0b2,.338)
    w.rect(0xddd2bb,38.522,1.389,.102,3.663,2.683)
    doors(w,w.b.friends68?beeEntry:38.29,.032,.144,1.483,2.224,pale,0xb5c6cb)
    w.box(0x282628,38.292,2.879,.194,4.447,.884,.352)
    for(let k=0;k<3;k++)w.ring(k===1?iron:0xffd64d,36.629,2.877+.104*k,.432+k*.011,.27-.044*k,0,14)
    if(w.detail)caption(w,38.596,2.874,.433,3.008,.718,'билайн','#282628','#faf8ec')
  }else if(i===6){
    glazing(w,40.392,41.692,2.466,0xbba77e,.391)
    glazing(w,42.982,46.269,2.466,0xbba77e,.391)
    doors(w,42.342,.04,.148,1.308,2.394,pale,0x947f68,1)
    w.box(0xd0c8b7,43.406,2.696,.146,5.93,.44,.319)
    w.box(0xb03727,42.997,2.594,.283,2.717,.053,.155)
    if(w.detail){
      caption(w,42.985,2.974,.383,3.954,.804,'Смена','#e8dfcb','#c83824')
      caption(w,42.356,1.545,.214,.788,.209,'ВХОД','#282420','#ecbd68')
      for(let j=0;j<14;j++){
        const x=42.978+j*.242
        w.bar(iron,[x,2.558,.298],[x+.121,2.524+.038*(j%3),.308],.015,4)
        w.rect(j%3?0xb53128:0xdcb67f,x,2.432-j%3*.037,.377,.151,.208)
      }
    }
  }else if(i===7)sangrita(w)
  else if(i===8){
    glazing(w,55.926,58.848,2.474,0x7d9bac,.231)
    for(let j=0;j<4;j++)w.rect(0x185895,55.924+j*.963,1.39,.176,.052,2.225)
    if(w.detail)caption(w,57.309,1.977,.216,1.067,.591,'КОПИ ЦЕНТР','#e5dfcd','#333638')
  }else return false
  return true
}
