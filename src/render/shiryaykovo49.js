import homes from '../geo/shiryaykovo49.json' with {type:'json'}

const warm=0xded7c8,white=0xe6e1d6,yellow=0xc59335
const slab={hoodStyle:'slab',hood:0x958876,door:0x524639}
const panel={...slab,tint:0xd6c6af,stone:0x79675b,panel:true,glass:warm,pipe:0xb98d3c}
const silicate={...slab,tint:0xd8d2c1,stone:0x924939,glass:white}
const bays=Array.from({length:36},(_,j)=>j)
const pairs=bays.filter(j=>j%5===1||j%5===2)
const razina={...panel,tint:0xd3c2a9,stone:0x7d6859,seams:0xb5a89a,
  glass:0xcfaa58,entryBand:0xd9cdb5,loggias:{0:pairs,2:pairs}}
const firstBlocks={...silicate,stone:0x75463b,hip:0x826157,glass:0xe9e3dd,course:0xbba18a,loggias:{0:[1,4,7],2:[1,4,7]}}
const wooden={...slab,tint:0x675046,stone:0x5e5e56,glass:0xe3e3d6,hip:0x796f63,loggias:{}}
const facades={
  3016:{...firstBlocks,tint:0xe4cfad,hip:0x856049,stone:0xab8363},
  317:{...firstBlocks,tint:0xd9bf9f,stone:0x9b624c,loggias:{2:[2,4,7]}},

  3012:{...firstBlocks,tint:0xd9c2a0,stone:0x9a5637,glass:0xb97844,loggias:{1:[1,4,7],3:[1,4,7]}},
  3024:{...firstBlocks,tint:0xe1ccb2,hip:0x776659,pipe:yellow,loggias:{0:[1,3,7]}},

  3008:{...firstBlocks,tint:0xe5d9c7},
  3027:{...silicate,tint:0xd9bf82,stone:0xa5795a,loggias:{},hip:0x756e5f},
  3062:{...silicate,tint:0xddc79f,stone:0x92755b,loggias:{},hip:0x904537},
  3018:{...firstBlocks,tint:0xd7c199,stone:0x854639,glass:0xa67051,hip:0x686865},
  3013:{...firstBlocks,tint:0xeddda8,glass:0xebe6d9},
  3034:{...firstBlocks,tint:0xe5d3b9,glass:0xae6756},
  3021:{...silicate,tint:0xc2c4b4,stone:0x576b66,loggias:{},hip:0x85837d},
  3032:wooden,
  3031:{...firstBlocks,tint:0xd9c7aa,stone:0x986857,glass:0x795948,hip:0x77736a},
  3019:{...silicate,tint:0xf0dda1,stone:0x807468,loggias:{},flatCap:0x9b896d},
  6257:{...wooden,tint:0x675648},
  30210:{...silicate,tint:0xc2b7a9,stone:0x8c8178,pipe:yellow,loggias:{[-2]:pairs,0:pairs,11:bays,12:pairs,13:pairs,14:pairs}},
  318:{...razina,glass:0xb9a57c,hood:0x887661},
  319:{...razina,tint:0xcbbcaa,hood:0x97826a},
  321:{...panel,tint:0xe5dfcf,stone:0x904339,glass:0xd7d3c9,loggias:{0:[1,2,6,7],1:pairs,3:bays,4:bays,5:bays,7:pairs}},
  3022:{...silicate,tint:0xcec4af,stone:0xa04735,door:0x606468,pipe:yellow,loggias:{1:pairs}},
  6260:{...panel,tint:0xc5b6a0,stone:0x9b6855,glass:0xd2cabb,loggias:{1:bays,3:pairs,5:pairs,7:bays}},
  314:{...silicate,tint:0xe0d5be,loggias:{0:pairs,2:pairs}},
  374:{...silicate,tint:0xd0c3ac,stone:0x846b58,loggias:{0:pairs,2:pairs}}
}

export const shiryaykovoFronts=Object.fromEntries(homes.profiles.map(([id,address])=>
  [id,{...(facades[id]??silicate),address}]))
