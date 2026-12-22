import {heavyFor} from './heavy-spec.js'

// Wheelbase and silhouette in metres. Steering response, brake force,
// axle balance and rain sensitivity are tuned independently per car.
// Names, colours and the driving figures are fictional.
export const commuters={
  liftback:{title:'Стрижа 16',variant:0,length:4.29,width:1.75,height:1.493,mass:1160,span:2.48,torque:6.69,
    wheel:.313,top:48.6,lock:.61,grip:1.06,turnIn:10.1,damping:9.33,wet:.194,bite:12.98,roll:.85,
    shell:'sedan',sill:.852,z0:-1.22,z1:1.919,za:-.35,zb:.681,pillar:.455,quarter:.803,
    colors:[0xa0a5aa,0x552c36,0x384353,0xddd8d0,0x6a4438,0x365466]},
  wagon:{title:'Турист 112',variant:0,length:4.484,width:1.781,height:1.558,mass:1282,span:2.676,torque:5.34,
    wheel:.324,top:43.1,lock:.569,grip:.989,turnIn:7.91,damping:9.05,wet:.228,bite:11.42,roll:1.236,
    shell:'suv',sill:.864,z0:-1.196,z1:2.09,za:-.488,zb:1.748,pillar:.393,quarter:.728,rails:true,
    colors:[0x802829,0x2d3e4c,0x305846,0x9b9993,0x77919a,0xe4ddca]},
  executive:{title:'Волгарь 31',variant:0,length:4.877,width:1.876,height:1.455,mass:1545,span:2.831,torque:6.14,
    wheel:.341,top:49.52,lock:.555,grip:.968,turnIn:6.89,damping:7.56,wet:.259,bite:11.28,roll:1.42,rear:true,
    shell:'sedan',sill:.87,z0:-1.303,z1:1.528,za:-.601,zb:.935,pillar:.49,quarter:.839,
    colors:[0x181a1b,0x2d2726,0x283842,0xe3e0d9,0x414544,0x501e29]},
  city:{title:'Кроха 11',variant:1,length:3.64,width:1.675,height:1.506,mass:887,span:2.198,torque:5.49,
    wheel:.287,top:37.6,lock:.677,grip:1.044,turnIn:11.43,damping:10.53,wet:.214,bite:12.36,roll:.99,
    shell:'hatchback',sill:.792,z0:-1.009,z1:1.682,za:-.425,zb:1.255,pillar:.518,quarter:.866,
    colors:[0x758a4a,0xa21c28,0x437987,0xbab9af,0xe0c779,0x483e53]},
  touring:{title:'Север 4×4',variant:1,length:4.338,width:1.85,height:1.713,mass:1483,span:2.633,torque:6.07,
    wheel:.365,top:45.23,lock:.585,grip:1.04,turnIn:8.43,damping:9.72,wet:.158,bite:12.05,roll:1.39,allTerrain:true,
    shell:'suv',sill:.996,z0:-1.194,z1:1.981,za:-.537,zb:1.476,pillar:.431,quarter:.734,rails:true,
    colors:[0x3f4548,0x253538,0x6c664f,0x916138,0xb7b9b8,0x771825]},
  sport:{title:'Вихрь GT',variant:1,length:4.055,width:1.832,height:1.441,mass:1113,span:2.495,torque:8.67,
    wheel:.333,top:55.46,lock:.614,grip:1.177,turnIn:12.4,damping:8.49,wet:.297,bite:13.12,roll:.64,rear:true,
    shell:'hatchback',sill:.825,z0:-1.124,z1:1.784,za:-.309,zb:.974,pillar:.594,quarter:.852,
    colors:[0xaf3820,0xb29352,0x234385,0xb5b7c0,0x232226,0x863234]},
}
export function commuter(c){
  if(!c.model||c.cab||c.police||c.variant>1)return
  const spec=commuters[c.model]
  if(spec&&spec.variant===c.variant)return spec
}
export const imports={
  importSedan:{sill:.884,z0:-1.22,z1:1.55,title:'Hanse S4',variant:0,length:4.42,width:1.74,height:1.47,span:2.60,wheel:.305,mass:1190,
    torque:6.11,top:49.4,lock:.604,grip:1.035,turnIn:9.78,damping:9.87,wet:.212,bite:12.81,roll:.935,
    colors:[0xe6e1d8,0xacc2c5,0x862629,0x456888,0xacb2b3,0x272d33,0x705349,0x878a8b]},
  importLux:{sill:.917,z0:-1.38,z1:1.66,title:'Werner K80',variant:0,length:5.08,width:1.9,height:1.49,span:3.07,wheel:.361,mass:2020,
    torque:8.03,top:64.4,lock:.594,grip:1.102,turnIn:7.78,damping:8.18,wet:.203,bite:13.12,roll:.88,rear:true,
    colors:[0x1d1e23,0x292a2b,0x29354a,0x424140,0xe7e5df]},
  importSuv:{sill:.975,z0:-1.23,z1:1.99,title:'Hokari Trail',variant:1,length:4.43,width:1.82,height:1.66,span:2.66,wheel:.352,mass:1550,
    torque:6.47,top:48.6,lock:.602,grip:1.075,turnIn:8.17,damping:10.12,wet:.145,bite:12.53,roll:1.33,allTerrain:true,
    colors:[0xddd8cd,0x455664,0x313431,0x9ea5a8,0x773b35,0x857867,0x4c5561]},
  importExtra:{sill:.925,z0:-1.31,z1:2.13,title:'Nordel V6',variant:0,length:4.76,width:1.82,height:1.51,span:2.76,wheel:.33,mass:1460,
    torque:6.24,top:52.14,lock:.564,grip:1.044,turnIn:8.1,damping:9.43,wet:.182,bite:12.17,roll:1.118,
    colors:[0x607786,0x3b4146,0xcac9be,0x97393e,0x504b3e,0x2a364f,0x9f9e9a]},
}
export function imported(c){
  if(!c.model||c.cab||c.police||c.variant>1)return
  const spec=imports[c.model]
  if(spec&&spec.variant===c.variant)return spec
}
export const carName=c=>heavyFor(c)?.title||imported(c)?.title||commuter(c)?.title||(c.cab?'Такси · Спутник':
  c.police?(c.variant===2?'Заслон · полицейский фургон':'Дозор · патруль'):
  c.model==='pickup'?'Рубеж · пикап':c.model==='retro'?'Жар-птица 03':c.model==='cross'?'Лесник 212':
  ['Спутник 07','Заря 13','Кокшага · фургон','Дозор','Общественный транспорт'][c.variant]||'Легковой автомобиль')
