import {washPlan} from './motor-wash.js'
import {fuelPlan} from './motor-fuel.js'

// The manufacturer on a building identifies the venue. The actual fleet,
// pricing, colours and dashboard names always belong to the game.
const base={family:'motor',mode:'dealer',evidence:'analogue',w:18.4,d:15.8,h:5.54,
  grid:.56,rib:0xb6b8bf,color:0xe9e9ea,accent:0x344454,tiles:0xceccc8,blind:true}
const halls={
  haval:{w:25.4,d:22.3,h:7.46,accent:0x535762,tiles:0x848382,ceiling:0x292a30,
    color:0xf4f3ef,grid:.176,rib:0x4a4b51,linear:true,mezzanine:true,woodSlats:true},
  lada:{w:27.5,d:19.1,h:6.42,accent:0xdd621d,tiles:0xdbd9d3,grid:1.04,beams:true},
  city:{w:23.1,d:17.2,h:6.2,accent:0x12356a,grid:.6,tiles:0xd9d8d5,woodSlats:true},
  pearl:{w:24,d:18.3,h:6.31,accent:0x667873,grid:.27,ceiling:0x404346,rib:0x6b6d70,woodSlats:true},
  graphite:{w:23,d:16.5,h:5.63,accent:0x971d31,grid:.61,linear:true,ceiling:0x2d3034,rib:0x57595d},
  drive:{w:20.9,d:19.5,h:6.67,accent:0x425b66,grid:1.65,beams:true},
}
const drive='touring cross importSuv'
const urban='city liftback sedan wagon hatch cross'
const importCars='importSuv importSedan touring importLux'
const transit='pickup bread lorry tipper van'
const used='liftback hatch sedan retro wagon executive'
function dealer(code,models,details={}){
  return {...base,...halls[code],code,models:models.split(' '),...details}
}

export function motorPlan(door,t){
  if(t?.type==='fuel')return fuelPlan(door,t)
  if(t?.type==='car_wash')return washPlan(door,t)
  if(!['car','vehicle','truck','motorcycle','trailer','car_rental'].includes(t?.type))return
  const n=t.name||'',addr=t.addr||door.b?.addr,loan=/автозалог/iu.test(n)
  if(/бош сервис/iu.test(n)||t.type==='car_rental'||loan)
    return {...base,mode:'office',code:loan?'loan':t.type==='car'?'bosch':'rental',w:11.1,d:8.26,h:3.26,
      tiles:0xd4cdc3,blind:false,grid:.602,accent:loan?0x772931:0x174c8e,evidence:loan||t.type!=='car'?'analogue':'chain'}
  if(t.type==='motorcycle'||t.type==='trailer'){
    const bike=t.type==='motorcycle'
    return {...base,mode:bike?'bike':'trailer',code:bike?'moto':'tow',
      w:bike?14:19.1,d:bike?11.2:13.9,h:4.08,accent:bike?0x963029:0x336299,
      tiles:0xaba7a2,rib:0x8b8b8e,grid:1.15,blind:false}
  }
  if(/haval/iu.test(n))
    return dealer('haval','importSuv touring cross pickup',{evidence:addr==='Ленинский проспект, 6Б'?'hall':'chain',tint:4})
  if(/lada|лада|парус/iu.test(n)){
    if(/парус/iu.test(n))return dealer('lada','wagon sedan cross city hatch',{w:20.88,d:16.5,h:5.58,evidence:'chain'})
    return dealer('lada',urban,{evidence:addr==='Ленинский проспект, 6А'?'archive':'chain',tint:1})
  }
  if(t.type==='truck'&&/^газ/iu.test(n))
    return dealer('drive','van bread lorry tipper',{truck:true,w:26,d:18.7,accent:0x245d91})
  if(t.type==='truck'||/грузов|^газ$/iu.test(n))return dealer('drive',transit,{truck:true,w:26,d:18.7,accent:0x245d91})
  if(/белджи|belgee|volga/iu.test(n))return dealer('city','executive importSuv touring importSedan',{accent:0x354a58,tint:2})
  if(/changan/iu.test(n))return dealer('city','importSedan importSuv touring pickup',{tint:3,evidence:'chain'})
  if(/tenet|chery/iu.test(n))return dealer('graphite','importSuv touring cross',{tint:3})
  if(/jaecoo|лидер/iu.test(n))return dealer('pearl',drive,{tint:3})
  if(/omoda/iu.test(n))return dealer('pearl','importSuv importSedan touring',{accent:0x224b50})
  if(/livan|geely|леон/iu.test(n))return dealer('city',/леон/iu.test(n)?'importExtra importLux wagon city':importCars,
    {accent:0x416788,w:19.9,d:14.8,tint:1})
  if(/^mg$/iu.test(n))return dealer('graphite','sport importSedan importSuv',{w:18.2,d:14.3,tint:5})
  if(/renault/iu.test(n))return dealer('drive','touring importSedan van liftback',{tint:4,accent:0xb88a18})
  if(/маг моторс.*пробегом/iu.test(n))return dealer('standard','importSedan hatch liftback van executive retro wagon')
  if(/кондор/iu.test(n))return dealer('standard',urban,{w:16.66,d:13.29,accent:0x405e4e})
  if(/инкар/iu.test(n))return dealer('standard',used,{w:15.54,d:12.62,h:4.47,accent:0x753323})
  if(/второй хозяин/iu.test(n))return dealer('stock',used,{w:9.24,d:7.39,h:3.2,blind:false,accent:0x584237})
  if(/автосервисцентр/iu.test(n))return dealer('drive','wagon hatch executive van cross')
  if(/select/iu.test(n))return dealer('graphite','importLux importSedan importExtra sport executive retro',{accent:0x71533e})
  return dealer('standard',used)
}
