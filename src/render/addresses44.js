import {cityEntries,moreEntries,passageEntries} from '../geo/addresses44.js'

// Only the selected apartment blocks. The two sides of the building often
// differ in their balcony spacing and the position of the heated stairs.
const milk=0xe6e1d4
const west=[1,2,6,7,11,12,16,17]
const recessed=[2,4,6,8,10]
const east=[2,3,7,8,12,13,17,18]
const court=[0,1,6,7,8,9,12,13,14,15,20,21]
const ribbon=(count)=>Array.from({length:count},(_,i)=>i).filter(i=>i%7!==3)
const shops51={0:[0,1,4,5,7,8,11,12],6:[0,3]}
export const addressFronts44={
  29830:{panel:true,tint:0xd9d8cd,stone:0x71443a,glass:0xe8e5dc,base:true,
    door:0x693029,portal:0xa74d39,loggias:{1:ribbon(21),3:ribbon(21),5:ribbon(55),7:ribbon(55)}},
  372:{sections:8,tint:0xeae3d3,stone:0x94826e,glass:0xc2a087,door:0x504b3a,
    loggias:{1:[1,6,11,16,21,26,31,36]}},
  373:{sections:6,tint:0xe7be81,stone:0x963c2b,glass:0xe5ddd4,door:0x655341,
    loggias:{1:[1,5,11,16,21,26]}},
  1106:{tint:0xefeadc,stone:0xa89b80,glass:0x80806d,door:0x56352e,loggias:{0:[1,2,6,7,10,11],2:[3,7,8,12]}},
  13192:{tint:0xddae62,stone:0x773f31,glass:0xd1a777,lower:0xb68c7f,base:true,
    portal:0xa98175,courtWindows:recessed,door:0x603c36,loggias:shops51},
  6254:{tint:0xdcd9d1,stone:0x8e3724,glass:0xd4cdc1,lower:0xf2da8f,door:0x6a483d,
    courtWindows:[0,1,4,8,10,12,13,14],loggias:{1:[0,1,3],10:[0,1,3],12:[0,1,3,4],14:[0,3,4,6]}},
  455:{panel:true,tint:0xc9bd9f,stone:0x868075,glass:0xd0c8b3,door:0x57382d,base:true,
    portal:0xebdfb1,loggias:{5:[0,1,4,5],7:[0,1,5,6,7],9:ribbon(29)}},
  3237:{tint:0xe5b465,stone:0x836261,glass:0xdbc2a1,door:0x644943,lower:0xd6ac6c,base:true,
    courtWindows:[1,3,4,5,7,9,11,13,15,17,19,22,25,26,28,30,35,40,41],loggias:{9:[0,3],13:[0,3],19:[0,3],29:ribbon(19)}},
  742:{sections:4,tint:0xd7d1c5,stone:0x974942,glass:0xd0d5d3,door:0x623d30},
  7844:{sections:4,tint:0xdad7d0,stone:0xc2785d,glass:0xdcdeda,door:0x694234},
  743:{sections:4,tint:0xc8c4b8,stone:0x976b59,glass:0xaca89a,door:0x393e3d,hood:0x6c828e},
  7845:{sections:4,tint:0xd4cfc5,stone:0xbd7653,glass:0xc9c0a9,door:0x40554f},
  7846:{sections:4,tint:0xd6d0c0,stone:0xb56550,glass:0xbacaca,door:0x75463b},
  735:{sections:4,tint:0xddd4bd,stone:0x884237,glass:0xd0c5a5,door:0x513b33},
  511:{sections:4,tint:0xd9cdb9,stone:0x705855,glass:0xb1b5b1,door:0x603e37,
    loggias:{0:west,2:west}},
  369:{sections:4,tint:0xc9bca1,stone:0x918a7f,glass:milk,door:0x48483d,
    rim:0xe9e0ca,loggias:{0:west,2:east}},
  725:{sections:4,tint:0xd9d3ca,stone:0x803e38,glass:0xd4d3cd,hood:0x796b5e,
    pipe:0x786042,loggias:{0:[1,2,6,7,11,12,15,16],2:east}},
  7847:{sections:4,tint:0xe1dacc,stone:0x934e40,glass:0xc2c3c6,door:0x552c24,
    pipe:0x7d6447,loggias:{0:[0,1,5,6,10,11,14,15,19],2:west}},
  543:{panel:true,tint:0xd4d2c8,stone:0x943e35,glass:0xb9b5a8,door:0x584844,
    loggias:{0:court,2:[0,4,5,7,8,12,13],4:court,6:[0,4,5],8:[1,4],10:court,12:[1,2,5,6,9,10,13,14],14:court}},
  13303:{tint:0xcc805c,courtWindows:[2,4,6,8,10,12,14,16,18],stone:0x89857e,glass:0xc47451,ochre:0xe8c586,base:true,
    door:0x512d28,hood:0x5d4034,lower:0xb65a39,rim:0x8c4d34,
    loggias:{0:[0,1,2,5,6,7,8,12,13,14,15,18,19,20,21],6:[0,1,2,3],10:[0,1,2,3],14:[0,1,2,3]}},
  378:{tint:0xd9cbb0,stone:0x71675d,door:0x584036,hood:0x656764},
  10461:{tint:0xe7dcbf,stone:0x8f6954,glass:0xead8ac,courtWindows:recessed,lower:0xcf835f,
    rim:0xc08d50,door:0x493a30,base:true,loggias:shops51},
  11981:{tint:0xf0ebdc,stone:0x8d7060,glass:milk,courtWindows:recessed,lower:0xe3b56c,
    rim:0xcc9b5e,door:0x50342e,base:true,loggias:shops51},
  552:{tint:0xc3674b,courtWindows:[4,5,6],stone:0x774131,glass:0xb95439,ochre:0x953e2b,
    rim:0x7b3228,door:0x673733,base:true,
    loggias:{2:[0,1,2,4,5,6],3:[0,1,2,3,4],6:[0,1,2,3,4],7:[0,1,2,3,4,5]}}
}
for(const [id,address] of [...cityEntries.profiles,...moreEntries.profiles,...passageEntries.profiles])addressFronts44[id].address=address

export function addressTrim44(s,b,m,L,floor,port,i,step){
  const h=b.h
  const joint=(k)=>h-(b.levels-k)*floor
  if(b.id===29830&&L>60){
    for(const u of port)s.rect(0xa34b38,u,1.56,.024,4.059,3.126)
    for(let k=1;k<b.levels;k++)s.rect(0xebe6d7,L/2,joint(k),.035,L,.221)
  }else if(b.id===373&&i===1){
    for(const u of port)s.rect(0xd88668,u,h*.5,.02,step*1.72,h)
  }else if(b.id===1106&&L>30){
    for(let k=0;k<b.levels;k++)s.rect(0xe4c479,L/2,joint(k)+.533,.016,L,.537)
  }else if(b.id===6254&&i===14){
    s.rect(0xbb5434,L/2,(h+floor)/2,.025,L*.272,h-floor)
    for(const u of port){
      s.rect(0xf7de8a,u,1.642,.026,3.879,3.29)
      s.box(0x774e36,u,3.254,.111,3.88,.153,.334)
    }
  }else if(b.id===3237&&L>4.5){
    const red=[4,9,13,19,25,28,30,35,40].includes(i)
    for(const k of [1,2])s.rect(0xede4d9,L/2,joint(k)-.103,.022,L,.504)
    if(red){
      s.rect(0xb1847c,L/2,h*.5,.019,L,h)
      for(let k=0;k<b.levels;k++)s.rect(0xf4eee2,L/2,joint(k)+.713,.027,L*.21,.437)
    }
  }else if(b.id===511&&!port.length&&L>60){
    // Red courses run between windows, to either side of the glazed bays.
    for(let k=1;k<b.levels;k++)for(let j=0;j<20;j++){
      if(m.loggias[i]?.includes(j))continue
      const u=(j+.5)*step
      for(const dir of [-1,1])for(const dy of [-.087,.087])
        s.rect(0x9b5142,u+dir*step*.398,joint(k)+1.62+dy,.019,step*.204,.122)
    }
  }else if(b.id===369){
    for(let k=1;k<b.levels;k++)s.rect(0xeee4cc,L*.5,joint(k)-.063,.021,L,.291)
  }else if(b.id===7847){
    // A red and cream brick surround frames a stack of stairwell windows.
    for(const u of port){
      for(const sign of [-1,1]){
        const v=u+sign*1.173
        s.rect(0x985446,v,h*.5,.032,.411,h)
        for(let j=1;j<h/.603;j++)s.rect(milk,v,j*.603,.037,.411,.077)
      }
      for(let k=1;k<b.levels;k++)for(const dz of [0,.456])
        s.rect(0x915244,u,joint(k)+dz-.407,.031,1.653,.351)
    }
  }else if(b.id===543&&L>19){
    for(let j=1;j<Math.round(L/step);j++)if(!port.some(u=>Math.abs(u-j*step)<1.17))
      s.rect(0x877b72,j*step,h*.5,.019,.027,h)
    for(let k=1;k<b.levels;k++)s.rect(0x867b72,L/2,joint(k),.018,L,.043)
  }else if(b.id===13303){
    // The parking side has a brick plinth with narrow pale string courses.
    // The entrance walls are recessed between the taller glazed stacks.
    if(L>1.87)for(let k=1;k<b.levels;k++){
      s.rect(0xe4c286,L/2,joint(k)-.152,.031,L,.728)
      if(!port.length&&k<=2)for(const d of [0,.264])s.rect(0xe4c286,L/2,joint(k)-.691-d,.033,L,.057)
    }
    for(const u of port){
      for(const v of [u-1.42,u+1.42])s.box(0xac573d,v,1.611,.276,.269,3.222,.554)
      s.box(0xb56344,u,3.115,.281,3.13,.584,.596)
      s.box(0x5c4235,u,3.431,.323,3.197,.084,.701)
    }
  }else if(b.id===552){
    // Dark narrow bonded rows at the plinth and projecting red corner piers.
    if(L>5.1)for(const u of [.349,L-.349]){
      s.box(0xad4d35,u,h*.5,.099,.6,h,.251)
      for(let k=0;k<b.levels;k++)for(const j of [0,.5])
        s.rect(0x813722,u,joint(k+j),.24,.595,.063)
    }
    for(let k=1;k<b.levels;k++)s.rect(0xd0bfa1,L*.5,joint(k)-.06,.029,L,.09)
  }else if((b.id===10461||b.id===11981)&&L>4.5){
    for(const k of [3,4,8,9])s.rect(0xe2ba75,L/2,joint(k)-.143,.023,L,.351)
    if(i===1||i===11){
      for(let k=1;k<b.levels;k++)s.rect(0xd6ac60,L/2,joint(k)+.574,.086,.937,.767)
    }
  }
}
