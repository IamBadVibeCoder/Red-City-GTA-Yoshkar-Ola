import survey from '../geo/addresses46.json' with {type:'json'}

// Keep the exceptionally short, stepped façades of Kirova 17A open.
// A front and a return of the same block can have entirely different bays.
const cream=0xddd8c9,plaster=0xd6cfc0,brick=0xb65a3f,ice=0xd9d7cf
const street=[1,2,6,7,11,12,16,17,21,22,26,27,31,32,36,37]
const court=[1,4,6,9,11,14,16,19,21,24,26,29,31,34,36,39]
const paired=Array.from({length:48},(_,k)=>k).filter(k=>k%6<3)
const narrow=(...sides)=>Object.fromEntries(sides.map(i=>[i,[0,1]]))
const khaki={tint:0xbbaf96,glass:0xcac1b2,stone:0x9e6852,pipe:0xb0924d,base:true}
const soviet={tint:0xe4ddca,lower:0xdec99d,stone:0x874838,panel:true}
const builders={tint:0xbaab93,stone:0x776553,glass:0xc0aa7b,panel:true,pipe:0xba9852,
  loggias:{0:street,1:street,2:court,3:court}}
const razin={tint:0xd9d2c0,stone:0x87493d,glass:ice}
function antsiferova(side,j,k){
  if(side===43||side===49)return brick
  if(k===0)return 0xd19276
  if(k===4)return 0xe7dacc
  if(k===5)return 0xe5dfd4
  return j%4===0?cream:0xcf7a55
}
function kirova(side){
  return [5,13,17,21,25,27,29].includes(side)?0xc66747:0xd9d3c7
}
function krastynya(side,j,k){
  return k>0&&j%6<2?0xa95339:0xd3cbb9
}
export const fronts46={
  1057:{tint:0xd9d3c3,stone:0x834540,glass:ice,courtWindows:[6],loggias:{1:court,2:court,4:[1,2],6:[2,3],8:street,9:street}},
  976:{panel:true,tint:0xc2b89e,stone:0x86513d,glass:cream,loggias:{0:street,2:street},
    door:0x633f31,hoodStyle:'slab',hood:0x96897b},
  29896:{tint:0xdcd3bb,stone:0xa14e3c,glass:0xb26444,rim:0xaa5238,
    courtWindows:[3,5,13,15,17,19,21],loggias:{0:court,1:court,3:[1],13:[1,2],15:[2],17:[1],19:[1],21:[1]}},
  29966:{...khaki,stone:0x643a32,door:0x433737,hoodStyle:'slab',hood:0xc2b9a2,loggias:{0:street,2:street,11:paired,13:paired}},
  6261:{panel:true,tint:0xd0bea1,stone:0x846957,glass:0xd4a250,loggias:{1:paired,3:[1,2],5:[1,2],7:court}},
  20802:{panel:true,tint:0xe9e3d8,stone:0x8e5143,glass:cream,loggias:{2:street,4:court,5:court,7:street}},
  320:{...khaki,stone:0x65554a,firstApron:0x94b6ae,pipe:0xc0a052,door:0x362a27,hoodStyle:'slab',hood:0x9ca9a5,
    loggias:{1:paired,3:street}},
  1085:{...builders,hoodStyle:'steel',hood:0x736c5c,door:0x5a3628},
  1127:{...builders,glass:0xccd0c8,lower:0x978f7d},
  232:{...builders,tint:0xd5c8ae,accentEnd:1,accent:0xd89a7b,glass:ice},
  1107:{...builders,tint:0xccb897,glass:0xd6c691},
  502:{tint:0xe2ddd1,panel:true,stone:0xa59376,glass:cream,pipe:0xb29452,loggias:{0:court,2:street}},
  737:{tint:cream,panel:true,stone:0xb5a58e,courtWindows:[3],endWindow:3},
  5711:{...builders,tint:0xa69b85,glass:0xaba58d},
  1163:{...builders,tint:0xd6cdbc,glass:0xcdc6b3},
  195:{tint:0xd8ceb8,stone:0x8a6c58,glass:ice,loggias:{0:street,2:court}},
  1136:{...builders,tint:0xbbae9d,glass:0xd0c39b,courtWindows:[1]},
  25:{tint:0xc8b288,panel:true,stone:0x94735a,glass:0xd1bb87,base:true,loggias:{3:court,5:paired}},
  1155:{...builders,tint:0xc0ae8e,glass:0xdac99b,stone:0x923f32},
  6280:{tint:0xe0d5be,stone:0x8f6958,glass:cream,courtWindows:[10,12,14],loggias:{6:[1,2],10:[1,2],14:[1,2],28:court,30:court,31:court}},
  6278:{tint:0xd3c5a6,stone:0x845d49,glass:0xc7b598,courtWindows:[12,16,20],loggias:{2:[0,1,2],5:[1,2],6:[1,2],12:[0,1],16:[1,2],20:[1,2]}},
  978:{tiledEnd:0,tint:0xd1bb9c,stone:0x705349,pipe:0xb7924a,glass:0xcc825f,accentEnd:0,accent:0xc47a58,loggias:{1:street,3:court}},
  1119:{...builders,tint:0xaea390,stone:0x71624e,courtWindows:[2]},
  449:{tint:0xcfc3ab,stone:0x8d6250,glass:0xc08773,pipe:0xb0924e,hood:0x664a3e,hoodStyle:'steel',
    loggias:{0:street,2:[0,1,6,7,10,11,15,16,20,21,24,25]}},
  51:{...khaki,loggias:{1:court.filter(j=>j<13),2:street,4:street,9:street,11:street,13:[1,2,3,7,8,10,11]}},
  52:{...khaki,loggias:{3:court,5:court,7:street,9:street}},
  611:{...soviet},612:{...soviet},
  22:{tint:plaster,paint46:krastynya,glass:0xd5d4ce,stone:0x96513a,base:true,
    loggias:{1:[1,2],3:[1,4,9,11],4:[1,3],7:[1,2],8:street,9:street,11:street}},
  23:{tint:0xd1c9b9,glass:0xd8d6cf,stone:0x714439,base:true,loggias:{2:paired,5:paired,7:court,8:court}},
  3057:{...razin,loggias:{0:street,5:[1,2],8:court,14:[1,2],15:street}},
  3058:{...razin,courtWindows:[1,8]},
  993:{tint:0xd6ccbc,stone:0x895248,glass:plaster,loggias:{4:street,2:court}},
  7825:{tint:0xcfc7b3,stone:0x75463a,glass:0xd0cbbc,rim:0x968577,
    loggias:{0:court,1:court,3:street,4:street,5:street}},
  1020:{endColours:{1:0xefdbb5,5:0xdbc2a1},tint:0xc47e67,stone:0x785349,glass:cream,loggias:{0:street,2:court,3:court,4:court,6:street,7:street}},
  21440:{tint:0xc7bba7,stone:0x88564a,lower:0xc78472,courtWindows:[7,9,11]},
  29659:{tint:0xbf6246,ochre:0xa14d33,stone:0xa85946,glass:0xb86347,
    loggias:{0:[1,2],2:street,3:paired,8:court}},
  29993:{tint:0xc7baaa,stone:0x965943,lower:0xc67764,glass:ice,
    loggias:{2:street,8:street,10:court,12:paired,14:[1,2]}},
  23539:{tint:0xc9c0b1,stone:0x8c4e3e,lower:0xb25e42,glass:0xdbd6c9,loggias:{12:[0,1],18:[1],19:street}},
  8674:{tint:0xb85d41,ochre:0x9d462d,stone:0x8c6b5b,glass:0xb15b3e,loggias:{0:court,2:[1,2],3:street,8:paired}},
  7879:{tint:cream,paint46:kirova,stone:0xaeb4b5,glass:0xdbdbd9,door:0x662f25,hood:0x94332d,hoodStyle:'chamfer',
    flush46:[1,7,15,19,23,29],courtWindows:[1,3,5,7,9,11,13,15,17,19,21,23,25,27,29],loggias:narrow(1,7,15,19,23,29)},
  6057:{tint:0xd9cbb1,stone:0xa58c75,glass:0xd2c6af,courtWindows:[0,2,5,8,10,11]},
  3086:{tint:0xd4cbb8,stone:0xa69587,glass:0xa1a79f,courtWindows:[0,1,2,4,5,6,9],
    loggias:narrow(0,1,2,4,5,6,9),hoodStyle:'columns',door:0x6a4832},
  954:{tint:cream,paint46:antsiferova,stone:0xc39c8b,glass:0xd6d2c8,lower:0xc88769,
    hoodStyle:'slab',hood:0xb2a599,pipe:0xaf8a5e,door:0x606067,
    courtWindows:[8,17,23,30,32,37,42],loggias:{1:street,8:street,10:[1,2],30:[1],32:court,37:[1,2,6,7,11],42:[1]}}
}
for(const [id,address] of survey.profiles)if(fronts46[id])fronts46[id].address=address

// These posts follow the two collidable rails bounding the stair.
export function lebedyevaCanopy(w,half,h,depth){
  const y=h+2.665,c=0xdfc9a7
  for(const a of [-half,half]){
    w.box(c,a,y*.5,depth-.18,.199,y,.268)
    w.box(0x95816e,a,.167,depth-.18,.218,.334,.294)
    w.box(c,a,y-.184,depth*.5,.205,.317,depth)
  }
  w.box(c,0,y,depth*.5,2*half+.458,.19,depth+.436)
  w.box(0x5b534b,0,y+.116,depth*.5,2*half+.519,.076,depth+.519)
  w.box(0xcab495,0,y-.18,depth+.076,2*half+.449,.225,.161)
}

// Loggias on the short, staggered faces are already included in the OSM
// outline. Their glazing lies on the outer plane, without another extrusion.
export function trim46(w,b,m,side,length,floor){
  if(m.accentEnd===side&&m.tiledEnd!==side&&length>5){
    const y=b.h*.54,h=b.h*.88
    w.rect(m.accent,length/2,y,.142,length*.446,h)
    if(b.id===232)w.rect(m.tint,length/2,y-.14,.158,length*.082,h-.43)
  }
  if(b.id===978&&side===0){
    // Cream ceramic tiles, brick-red central panel and the return of
    // the yellow utility pipe on the blind end facing Yyvana Kyrli.
    const gas=0xe6b851
    w.box(gas,length*.48,2.42,.258,length*.96,.093,.086)
    w.box(gas,length*.96,1.31,.258,.083,2.3,.09)
    for(let n=0;n<6;n++)w.box(0x67543b,.48+n*2.35,2.42,.208,.056,.23,.118)
    w.rect(0x514b44,length*.77,.56,.154,1,.374)
    for(let n=0;n<6;n++)w.rect(0x867c69,length*.77-.445+n*.178,.56,.168,.044,.36)
    for(const a of [.284,.716]){
      w.rect(0x8e7562,length*a,b.h*.569,.16,.091,b.h*.735)
      w.rect(0xecdfc6,length*a+.051,b.h*.569,.163,.052,b.h*.735)
    }
  }
  if(m.flush46?.includes(side)){
    const width=length-.25,center=length*.5
    for(let k=1;k<b.levels;k++){
      const y=b.h-k*floor,frame=0xe0ded3
      w.rect(m.glass,center,y+.544,.136,width,1.103)
      w.rect(k%3===0?0x5a5750:0x495056,center,y+floor*.64,.141,width,floor*.52)
      w.rect(frame,center,y+1.106,.151,width,.076)
      w.rect(frame,center,y+floor-.12,.151,width,.088)
      const n=k<4?4:3
      for(let j=0;j<=n;j++)
        w.rect(frame,.125+j*width/n,y+floor*.637,.16,.053,floor*.537)
    }
  }
  if(b.id===3086&&(side===2||side===4)){
    // Ventilation grilles and a low plinth in the otherwise blank return.
    for(let u=1.2;u<length-1.6;u+=3.21){
      w.rect(0x5b5042,u,.541,.146,.748,.329)
      for(let j=-2;j<=2;j++)w.rect(0xaca190,u+j*.12,.537,.147,.025,.298)
    }
  }
}
