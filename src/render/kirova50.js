import homes from '../geo/kirova50.json' with {type:'json'}

const white=0xeee9db,iron=0x66615b,bronze=0x674734
const all=Array.from({length:44},(_,i)=>i)
const pairs=all.filter(i=>i%5===1||i%5===2)
const strips=all.filter(i=>i%8<6)
const slab={door:bronze,hood:0x938776,hoodStyle:'slab',glass:0xe5ded3,pipe:0xc39d42}
const ochre={...slab,tint:0xd6c6a9,stone:0x914f37,base:true,panel:true,seams:0xb3a38a,
  glass:0xcfb272,sweep:true,flare:white,entryBand:0xd6cbbb}
const pink={...slab,tint:0xb7ad9f,stone:0xb66953,base:true,panel:true,seams:0xaca190,
  glass:0xddd4c6,entryBand:0xbe7359,hood:0x795b57}
const glass={...slab,tint:0xd4c9b3,stone:0x794639,glass:0xf0ebdf,base:true,panel:true}
const courtyard={...slab,tint:0xe1d6ba,stone:0x924e3b,glass:0xc7b48b,hip:0x6a5747,course:0xdcd1ba}
const returnEnds={...pink,
  courtWindows:all,tint:0xaba194,stone:0x75635c,glass:0xa8a199,hood:0x4c4946,entryBand:0x958477,
  seams:0x958a79,pipe:null,loggias:{0:[1],2:[0,1],6:[0,1],11:[1],30:[0],35:[0],41:[0]}}
const redBrick={...slab,tint:0xb6654c,ochre:0xe3bc80,stone:0x975242,door:0x6b3930,hoodStyle:'steel',hood:0x613d36}
const greyBrick={...redBrick,tint:0xbd7662,ochre:0xa96850,stone:0x938880,lower:0x97908c,portal:true,course:0xb4a69e}
const deco={...redBrick,loggias:{1:pairs,3:pairs},tint:0xac5439,course:0xd9a761,ends:true,
  paint46:(_,j,k)=>j%7===1||k>6?0xd9ac68:0xab543e}
const facades={
  550:{...ochre,loggias:{1:pairs,3:strips}},551:{...ochre,loggias:{1:pairs,3:strips}},
  555:{...ochre,loggias:{2:pairs,4:strips}},556:{...ochre,loggias:{1:pairs,3:strips}},
  7828:{...ochre,loggias:{0:pairs,1:pairs,3:strips,6:strips}},
  48:{...ochre,tint:0xcebc9e,loggias:{2:pairs,4:strips}},
  49:{...ochre,tint:0xcebc9e,loggias:{1:pairs,4:strips}},
  53:{...glass,loggias:{1:pairs,3:strips}},
  28873:{...pink,loggias:{1:strips,4:pairs}},28874:{...pink,loggias:{0:pairs,3:strips}},
  3232:{...pink,loggias:{0:strips,2:pairs}},3233:{...pink,loggias:{1:strips,3:pairs}},
  3234:{...pink,loggias:{1:pairs,3:strips,5:strips,7:pairs}},
  3235:{...pink,loggias:{0:pairs,2:strips,4:strips,6:pairs}},
  6485:{...glass,tint:0xd8d3c7,stone:0x735e4e,seams:0xafa08b,loggias:{1:pairs,3:pairs,5:pairs,7:pairs}},
  20315:{...redBrick,tint:0xab6146,stone:0x855047,loggias:{}},
  456:{...courtyard,tint:0xc8bba3,base:true,firstApron:0x497256,loggias:{0:pairs,2:pairs}},
  457:{...courtyard,tint:0xe1d7bd,glass:0xb69877,door:0x593b2e,loggias:{0:pairs,2:pairs}},
  30167:{...redBrick,loggias:{0:pairs,2:pairs},paint46:(_,j)=>j%6<2?0xc57156:0xe2d6c1},
  29871:{...greyBrick,loggias:{0:pairs,2:pairs}},
  26936:{...redBrick,tint:0xc15c43,stone:iron,loggias:{2:strips,6:pairs,9:pairs,11:strips},
    paint46:(_,j,k)=>k===0?0x7e7061:j%6===1?0xd8b972:0xb96048},
  20411:deco
}

const street='улица Воинов-Интернационалистов, '
export const kirovaFronts={
  ...Object.fromEntries(homes.profiles.filter(([id])=>facades[id]).map(([id,address])=>[id,{...facades[id],address}])),
  29761:{...returnEnds,address:street+'19'},
  29762:{...returnEnds,address:street+'21',loggias:{0:[0,1],6:[0,1],35:[1],41:[0]}}
}

// Yellow brick panels and two meanders on the blank end walls.
// These mouldings do not extend into the doorway or across a passage.
export function kirovaTrim(s,b,m,L,floor,port,i){
  if(m.ends&&(i===0||i===2)){
    const y=b.h-5.3
    for(const h of [2.4,2.77,3.8,7.23,7.55,y-2.23,y+2.32])
      s.rect(0xe4b978,L*.5,h,.069,L,.14)
    s.rect(0xd69d5a,L*.5,y,.068,L,4.14)
    for(const sign of [-1,1]){
      const x=L*.5+sign*2.9
      s.rect(0x9d503b,x,y,.078,3.4,3.9)
      s.rect(0xd8aa68,x,y+.08,.087,2.81,3.56)
      s.rect(0xa0563b,x+sign*.52,y+.44,.096,1.77,2.91)
      s.rect(0xdba965,x+sign*.39,y+.68,.104,1.36,2.44)
    }
  }
  if(b.id===26936&&(i===2||i===11)){
    s.rect(0xa5342c,L*.5,3.264,.081,L,.558)
    s.box(0x4f4641,L*.5,2.922,.097,L,.079,.186)
  }
  if(b.id===457&&i===0&&port.length)
    for(const u of port)s.box(0x756551,u,2.703,.497,2.45,.102,1.02)
}
