import homes from '../geo/municipality48.json' with {type:'json'}

const white=0xe7e2d7,cream=0xe4ddc6,iron=0x5d554f,red=0x9b493b
const slab={hoodStyle:'slab',hood:0x9b9082}
const metal={hoodStyle:'steel',hood:0x584e45,door:0x574033}
const stone={...slab,tint:0xd3cbbd,stone:0x987567,glass:0xd6d0c0,panel:true}
const milky={...metal,tint:0xd9d3c4,stone:0x88564a,glass:0xe5e0d7}
const yellow=0xb89746
const kir={...stone,tint:0xc9baa1,stone:0x827566,glass:0xc3b087,pipe:yellow,base:true,
  sweep:true,flare:white,hood:0x675945,entryBand:0xdac095,door:0x5c362a}
const chav={...stone,tint:0xcebc95,stone:0x8e7563,hood:0x713b33,glass:0xafb17e,base:true,
  sweep:true,flare:cream,entryBand:0x92745d}
const street={...stone,tint:0xd3cdbf,stone:0x88473f,hood:0xbb8071,glass:white,pipe:yellow}
const returns=Array.from({length:44},(_,i)=>i)
const lob={...milky,courtWindows:returns,tint:0xd7d3c7,stone:0x834c3a,glass:0xe1dfd7,
  paint46:(_,j,k)=>j%5===1&&(k===0||k===1||k===4)?0xbc7355:0xd7d3c7}
const side=(n,v)=>Array.from({length:n},(_,i)=>i).filter(v)
const everyPair=side(80,j=>j%5===1||j%5===2)
const wide=(n,c=everyPair)=>Object.fromEntries(Array.from({length:n},(_,i)=>[i,c]))
const row=wide(120)
const linked=wide(120,side(80,j=>j%3!==2))
const facades={
  988:{...stone,hood:0xb78a78,pipe:yellow,glass:white,loggias:row},
  199:{...milky,stone:0x787264,glass:cream,loggias:row},
  3222:{...milky,tint:cream,stone:0x776a57,ochre:0xb86445,glass:white,loggias:row,
    paint46:(_,j)=>j%5===0?0xb86445:cream},
  29764:{...chav,loggias:linked},29765:{...chav,loggias:linked},
  6303:{...stone,tint:0xcec2b1,glass:0xdfd7c2,ribbon:true},
  29961:{...stone,tint:0xbcb2a2,stone:0xae5e49,loggias:row},
  842:{...metal,tint:0xb46248,stone:0x928879,glass:white,ochre:0xa94e39,loggias:linked},
  29907:{...milky,tint:0xe4dfd5,loggias:row},
  1152:{...stone,pipe:yellow,loggias:row},
  1019:{...stone,tint:0xd6d3c6,stone:0xa25034,entryBand:0x578790,loggias:row},
  1016:{...stone,tint:0xc1bba8,stone:0x885452,entryBand:0x56828c,pipe:yellow,loggias:row},
  995:{...stone,tint:0xbbb5ab,stone:0x837166,loggias:row},
  6251:{...kir,loggias:linked},6252:{...kir,loggias:linked},6253:{...kir,loggias:linked},
  450:{...stone,tint:0xbac7a9,stone:0x884437,seams:0xc78558,loggias:row},
  727:{...stone,tint:0xd2cfc3,stone:0x948878,loggias:row},
  29747:{...metal,tint:0xab6042,stone:0x7f5a46,glass:cream,ochre:0xb45f43,course:cream,loggias:row},
  840:{...milky,tint:0xe5d9bb,stone:0x78513a,course:0xc49b56,loggias:row},
  370:{...milky,tint:0xded7c6,stone:red,loggias:row},
  6262:{...stone,tint:0xccc8bb,stone:0x897262,glass:0xbe9a64,flare:cream,loggias:linked},
  6268:{...stone,tint:0xdad7ca,stone:0x8c423d,loggias:row},
  21029:{...lob,loggias:row},21026:{...lob,loggias:row},21030:{...lob},
  21041:{...milky,address:'улица Воинов-Интернационалистов, 26',tint:cream,stone:0x714338,
    courtWindows:returns,loggias:row,paint46:(_,j)=>j%5===3?0xab5d41:cream},
  21042:{...milky,tint:0xe5ddcb,stone:0x714338,door:0x603834},
  302:{...milky,stone:0xb87763,loggias:row},
  5901:{...milky,tint:cream,stone:0x965742,hood:0x4c7055,loggias:row,
    paint46:(_,j)=>j%5===4?0xbb6046:cream},
  323:{...stone,tint:0xbcbdb9,stone:0x843d32,glass:white,loggias:row},
  635:{...milky,tint:0xc9957d,ochre:0xb45d46,loggias:row},
  1069:{...stone,tint:0xd1c4aa,stone:red,loggias:row},
  253:{...stone,tint:0xcfc3ab,pipe:yellow,loggias:row},
  1154:{...stone,tint:0xcec1aa,pipe:yellow,loggias:row},
  1091:{...street,loggias:{...row,2:[...everyPair,28,29]}},1101:{...street,loggias:row},
  1161:{...stone,tint:0xc0bcb2,stone:0x81453e,glass:cream,loggias:row},
  547:{...stone,tint:0xcabea7,stone:0x885745,entryBand:0xc8b7ae,pipe:yellow,
    glass:0xac9683,flare:white,base:true,loggias:row}
}

for(const [id,address] of homes.profiles)if(facades[id])facades[id].address=address
export {facades as municipalFronts}

// Paint one curved end on each side of an entire balcony stack.
// An isolated bay has two narrow returns, a pair shares one pattern.
// Stay below the sill using the existing details batch.
const tapered=[[0,1.08],[.14,.91],[.24,.61],[.30,.16],[.31,.025]]
const sweep=[[0,1.11],[.16,1.08],[.27,.85],[.34,.49],[.36,.046]]
export function paintedSlab(s,m,u,fy,d,width,sign,pair){
  const y=fy+.013,z=d+.057,curve=m.sweep?sweep:tapered
  const w=width*(pair?1.47:1)
  let a=u+sign*width*.498,h=curve[0][1]
  for(let i=1;i<curve.length;i++){
    const [x,t]=curve[i],b=u+sign*(width*.498-x*w)
    const l=sign>0?b:a,r=sign>0?a:b
    const lh=sign>0?t:h,rh=sign>0?h:t
    s.batch.quad(m.flare,s.point(l,y,z),s.point(r,y,z),s.point(r,y+rh,z),s.point(l,y+lh,z))
    a=b
    h=t
  }
}

export function municipalTrim(s,b,m,L,floor,port,step){
  if(m.entryBand)for(const u of port)for(const k of [-1,1])
    s.rect(m.entryBand,u+k*1.17,1.399,.061,.49,2.788)
  if(m.seams&&L>=4)
    for(let j=1;j*step<L-.1;j++)s.rect(m.seams,step*j,b.h*.522,.044,.094,b.h*.942)
  if(m.seams||m.course)for(let k=1;k<=b.levels;k++)
    s.rect(m.seams||m.course,L*.5,b.h-(b.levels-k)*floor-.225,.057,L,m.course?.19:.106)
}
