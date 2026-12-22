import {desk,display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'

const ivory=0xeedda9,brick=0xb73b2b,red=0xa42921,lime=0x9aac34,wood=0xb77841,steel=0xc4c6bc
// The gallery shows several private rooms. Use one compact public room
// with the plunge pool and a screened timber cabin on opposite sides.
export function pool70(r){
  const {width:w,depth:d,height:h}=r
  desk(r,0x97562a,0x5e341f,2.139)
  const back=display(r,0,-d*.5)
  for(let i=0;i<11;i++)back.box(i%2?0xa66637:wood,w*((i+.5)/11-.5),h*.5,.029,w/11-.019,h,.049)
  plaque(back,0,2.04,.082,2.994,.495,'САУНА',0x783622,'НА МЕДИЦИНСКОЙ')
  const alley=display(r,-w*.5,0,Math.PI*.5)
  for(let i=0;i<11;i++){
    const u=d*((i+.5)/11-.5)
    alley.box([ivory,red,ivory,lime][i%4],u,h*.5,.048,d/11-.009,h-.083,.078)
  }
  for(const z of [-2.276,.43,2.936])alley.lamp(0xffdf8a,z,2.299,.147,.233,.316,.145)
  const pool=display(r,-w*.5+1.643,.419)
  pool.box(0x994535,0,.358,0,2.774,.741,4.234)
  pool.box(0x16636b,0,.742,0,2.749,.04,4.191)
  for(let i=0;i<14;i++){
    pool.box(i%2?0x338584:0x2d8189,Math.sin(i*3.1)*.349,.769,(i-6.5)*.274,1.714,.01,.054)
  }
  for(const s of [-1,1]){
    pool.box(brick,s*1.356,.823,0,.188,.226,4.332)
    pool.box(brick,0,.823,s*2.087,2.596,.226,.208)
    pool.box(0xd8ae6a,s*1.366,.898,0,.196,.048,4.371)
    for(const x of [.939,1.543])pool.rod(steel,x,1.041,-.973+s*.314,.052,.638,.052)
    pool.box(steel,1.241,1.374,-.973+s*.314,.641,.052,.052)
  }
  for(let i=0;i<4;i++)pool.box(steel,1.572,.189+i*.19,-.973,.142,.054,.691)
  pool.block(.067,0,3.144,4.336)
  const sauna=display(r,w*.5-1.355,-d*.5+1.395)
  sauna.box(0x6a4328,0,h*.5,0,2.588,h-.134,2.685)
  for(let j=0;j<20;j++){
    const tone=[wood,0xbe7d40,0xc38946][j%3]
    sauna.box(tone,(j-9.5)*.129,h*.5,1.349,.123,h-.136,.039)
    sauna.box(tone,-1.298,h*.5,(j-9.5)*.132,.044,h-.136,.127)
  }
  sauna.box(0x6e3e1f,-.187,1.033,1.407,1.026,2.047,.096)
  sauna.box(0x492c1b,-.187,1.063,1.468,.86,1.78,.061)
  sauna.rod(wood,.112,1.031,1.56,.069,.657,.069)
  plaque(sauna,-.18,2.319,1.421,1.104,.247,'ПАРНАЯ',0x714029)
  sauna.block(0,.055,2.678,2.909)
  // Pool table and wall shelving are kept clear of the route to the desk.
  const table=display(r,w*.5-1.681,1.724,Math.PI*.5)
  for(const x of [-.897,.897])for(const u of [-.47,.47])
    table.box(0x7d4924,x,.342,u,.14,.666,.141)
  table.box(0x71351a,0,.695,0,2.386,.177,1.371)
  table.box(0x19735e,0,.789,0,2.199,.035,1.19)
  for(const s of [-1,1]){
    table.box(0xa0562a,1.142*s,.801,0,.089,.133,1.376)
    table.box(0x924822,0,.801,.647*s,2.196,.133,.085)
    for(const x of [-1,0,1])table.rod(0x201e17,x,.858,.589*s,.107,.013,.107)
  }
  for(let j=0;j<7;j++)table.ball([ivory,red,lime,0x345498][j%4],Math.sin(j*3.86)*.732,.852,Math.cos(j*2.56)*.339,.08,.08,.08)
  table.block(0,0,2.386,1.398)
  const right=display(r,w*.5,1.271,-Math.PI*.5)
  right.box(0xcf992e,0,1.338,.027,5.334,2.616,.035)
  for(const y of [1.341,1.912])right.box(0x86501d,0,y,.169,2.964,.065,.258)
}

export function ceilings70(r){
  const {width:w,depth:d,height:h}=r
  desk(r,0xc3b192,0xf0f0ee,2.218)
  plaque(display(r,0,-d*.5),0,1.906,.067,2.563,.67,'ПОТОЛКИ12.РФ',0x24558d,'ЗАМЕР  •  УСТАНОВКА')
  const left=display(r,-w*.5,0,Math.PI*.5)
  const swatches=[0xefdfd3,0xe8ecf1,0x684964,0x849899,0xd19374,0xdedbc8,0x3c4656,0xbca8a0]
  plaque(left,0,2.509,.091,1.748,.329,'ПОЛОТНА',0x254375)
  left.box(0x695a52,0,1.438,.057,3.8,1.55,.091)
  for(const [i,tone] of swatches.entries()){
    const x=(i%4-1.5)*.926
    left.box(tone,x,1.783-.709*Math.floor(i/4),.117,.891,.666,.045)
  }
  const right=display(r,w*.5,0,-Math.PI*.5)
  right.box(0xd0cdc1,0,1.608,.037,3.553,1.518,.11)
  for(const x of [-1.132,0,1.132]){
    right.rod(0x494447,x,1.862,.117,.676,.059,.676,0,0,Math.PI/2)
    right.rod(0xffefca,x,1.862,.168,.597,.047,.597,0,0,Math.PI/2,false)
    right.box(0xe4ddca,x,1.304,.19,.648,.173,.166)
  }
  for(const k of [-1,1]){
    right.box(0x564f42,0,h-.049,1.162+k*.469,3.443,.091,.143)
    right.lamp(0xffefdc,0,h-.103,1.162+k*.469,3.343,.028,.074)
  }
}
