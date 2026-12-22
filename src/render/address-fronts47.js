import survey from '../geo/addresses47.json' with {type:'json'}

const white=0xe7ded0,ice=0xd6d2c8,bronze=0x664a39,red=0xb5593f
const slab={hoodStyle:'slab',hood:0x79726a}
const steel={hoodStyle:'steel',hood:0x624b3e}
// Both arms, including the short returns, have apartment windows.
// Narrow runs of white loggias alternate with exposed red masonry.
const cutbacks=Array.from({length:50},(_,i)=>i)
const loggias=Object.fromEntries(cutbacks.map(i=>[i,[1,4,8,11,15,18,22]]))
const returns={tint:0xaa4b34,stone:0x753a2c,glass:white,courtWindows:cutbacks,loggias,ochre:0xa0523e,door:0x50342e,...steel}
const ash={tint:0xd9d3be,stone:0x953f30,glass:ice,ribbon:true,pipe:0xbe995a,...slab}
const lebed={tint:0xd5cdbc,stone:0x9e4639,panel:true,door:0x833e34,hood:0x767065}
const rose={tint:0xcb9b88,stone:0x905042,glass:0xcbaf9d,panel:true,...slab}
const skirting={tint:0xebdfcc,lower:0xe9afa0,stone:0xb88470,flatCap:0x668875,...slab}
const repeated=(n,f)=>Array.from({length:n},(_,i)=>i).filter(f)
const glazed=repeated(35,j=>j%5===1||j%5===2)
const flats=repeated(30,j=>j%4!==2)
export const fronts47={
  29737:{courtWindows:cutbacks,loggias,tint:0xdacbad,stone:0xbc5f43,glass:ice,lower:0xd3c099,...steel,
    paint46:(_,j,k)=>k&&j%5===2?0xc4784c:0xdacbad},
  29657:returns,29658:{...returns},
  335:ash,336:{...ash},3040:{...ash,glass:undefined,tint:0xcac1a4,stone:0x908676,pipe:0xa98551},
  10568:{...rose,pipe:0xc6a552,paint46:(i,j)=>i===8&&j%6===0?white:0xc28b83},
  5524:{...slab,tint:0xd5c8b7,stone:0x93806e,glass:0xc6c0af},
  659:skirting,6344:{...slab,tint:0xc9ad7e,stone:0xa65741,glass:0xc2b498,panel:true,loggias:{6:[0,1,3,4],2:[0,2]}},
  29870:{tint:0xad936d,stone:0x7d695b,glass:bronze,door:0x56443a,flatCap:0x50443d,
    loggias:{1:flats,2:flats,4:flats,5:glazed},...steel},
  23206:{tint:0xe0c076,stone:0x8c4d33,glass:0xd7b56e,ochre:0xcd9874,sections:4,door:0x876037,...steel},
  1383:{...lebed,paint46:(side,j)=>side===0&&j%5===2?0xa35a49:0xd5cdbc},
  21171:lebed,10510:{...rose},10516:{...rose},
  928:{tint:0xbaa98c,stone:0x867a6b,...slab},
  30581:{tint:0xa65a45,stone:0x877363,glass:0xbb7d4d,ochre:0xcc954c,loggias:{1:flats,3:glazed},
    paint46:(_,j,k)=>k===0?0x99978c:k%8===0||j%6<2?0xd09c53:0xa65a45,...steel},
  30138:{tint:0xdab878,stone:0x775e44,glass:0x8f6957,ochre:0x845d4e,ribbon:true,...steel},
  857:{...skirting,tint:0xf2dda4,hip:0x587160,loggias:{0:[1,5,11],1:[2],2:[1],3:[0,10]}},
  29801:{tint:red,stone:0x87432f,glass:0xd8cbb1,ochre:0xe0ceb0,door:0x6a382f,loggias:{1:glazed},...steel}
}
for(const [id,address] of survey.profiles)if(fronts47[id])fronts47[id].address=address

export function trim47(s,b,m,i,L,h){
  const n=b.id
  if(n===29801&&i===1){
    for(const d of b.porches){
      const u=d.u
      for(const k of [-1,1]){
        s.box(white,u+1.391*k,1.699,.173,.294,3.396,.342)
        s.box(white,u+1.391*k,3.376,.197,.417,.218,.441)
      }
      s.ring(white,u,3.396,.366,1.557,1.243,14,0,Math.PI,.711)
    }
    for(let k=1;k<b.levels;k++)s.rect(white,L/2,.287+k*h,.061,L,.166)
  }
  if(n===3040&&i===11){
    const c=0xb16d50
    for(const u of [L*.146,L*.392])s.rect(c,u,b.h*.55,.071,.52,b.h*.91)
    s.rect(c,L*.269,1.53,.074,L*.25+.493,.56)
  }
  if(n===30138&&L>11&&L<19){
    for(const u of [L*.244,L*.749]){
      s.rect(bronze,u,b.h*.526,.051,L*.413,b.h*.927)
      for(let j=2;j<=b.levels;j+=2)s.rect(0xe5c585,u,h*j,.067,L*.415,.36)
    }
  }
  if(n===23206&&L>12){
    for(const y of [2.41,2.78,3.21])s.rect(0xc28672,L/2,y,.058,L,.125)
  }
  if(n===857){
    for(const [y,height]of [[3.393,.148],[3.605,.171],[3.76,.098],[b.h-.52,.194],[b.h-.31,.158]])
      s.box(white,L/2,y,.104,L,height,.196)
  }
}

// A stairwell shifts the centre of an apartment window. Attach the stucco
// to the actual opening, not to the underlying division of the wall.
export function chavaynaSurround(s,u,y,width,height){
  const w=width*.5+.108,v=y+height*.5-.164
  s.ring(white,u,v,.089,w+.13,w,12,0,Math.PI,.718)
  for(const k of [-1,1]){
    s.rect(white,u+(w+.065)*k,v-.449,.091,.13,.898)
    s.rect(white,u+(w+.065)*k,v,.093,.221,.143)
  }
  s.rect(white,u,v+.192,.096,w*1.908,.078)
  s.rect(white,u,v+.4*w,.099,.075,w*.576)
}
