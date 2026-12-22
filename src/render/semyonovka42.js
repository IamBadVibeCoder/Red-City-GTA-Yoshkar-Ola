import {residenceSeed} from './home-lights.js'

// The street and courtyard faces use the edge indices of the actual footprints.
// Keep the two-storey blocks distinct from the newer glazed apartment blocks.
const peach={tint:0xe9b596,stone:0x9b8270,hip:0x686058,door:0x4f5356,rim:0x8c7661}
const mint={hip:0x797470,stone:0x8b7b68,door:0x40655d,glass:0xb8c9ca,pipe:0x716359}
const older={
  1775:{...mint,address:'Интернатская улица, 8',tint:0xc2bfa5,loggias:{1:[4]}},
  1799:{...mint,address:'Интернатская улица, 6',tint:0xb3b6a4,loggias:{0:[3,7]}},
  1807:{...mint,address:'Интернатская улица, 4',tint:0xcabd9c,loggias:{1:[3]}},
  1851:{...peach,address:'Советская улица, 7'},
  1876:{...peach,address:'Советская улица, 3',tint:0xd9cdb6},
  1923:{...peach,address:'Советская улица, 5',tint:0xd8ad99},
  1958:{...peach,address:'Советская улица, 1',tint:0xe9bca6},
  1884:{address:'Советская улица, 1А',tint:0xd3c5a5,stone:0x866755,gable:true,roof:0x6d6157},
  30588:{address:'Интернатская улица, 7А/1',tint:0xbf7654,stone:0x79492f,ochre:0xd89a5c,rim:0x966848,door:0x5d352d,loggias:{}},
  1938:{address:'Интернатская улица, 10',tint:0xc8beac,stone:0x923f31,ochre:0xbeb39b,glass:0xc0b8a8,
    base:true,rim:0x666059,door:0x514537,loggias:{0:[3,4,7,8,11,12]}},
  30190:{address:'Советская улица, 3А',tint:0xd6c6ab,stone:0x77746b,lower:0x908780,rim:0x726857,
    glass:0xcfbb95,door:0x394751,loggias:{1:[0,2,3,7,8,11]}},
  29677:{address:'Интернатская улица, 2',tint:0xc17453,stone:0x5b4b42,lower:0x574744,ochre:0xe69d61,
    glass:0xd8895d,door:0x4b3631,loggias:{1:[1,2,3,4,6,7,8,9,11,12,13,14],3:[1,2,5,6,10,11,14,15]}}
}
export const semyonovkaFronts=older

function pediment(s,u,y,half,d,roof){
  const p=[u-half,y,d],q=[u,y+1.57,d],r=[u+half,y,d]
  s.batch.quad(0xb9ae9e,s.point(...p),s.point(...r),s.point(...q),s.point(...q))
  for(const a of [p,r]){
    const [l,h]=a===p?[p,q]:[q,r]
    s.batch.quad(roof,s.point(...l),s.point(...h),s.point(h[0],h[1],-1.6),s.point(l[0],l[1],-1.6))
    s.bar(roof,a,q,.078,4)
  }
  s.rect(0x564f45,u,y+.536,d+.03,1.34,.439)
  for(let j=0;j<3;j++)s.rect(0x998e7c,u,y+.392+j*.128,d+.05,1.351,.036)
}

export function semyonovkaTrim(s,b,m,L,floor,i,step){
  if(b.id===1938&&i===0){
    for(const n of [4,12])pediment(s,n*step,b.h-.08,step*1.08,.96,0x564c44)
    for(const n of [5.38,10.35])s.box(0xad5840,n*step,b.h+.427,-1.23,.736,1.13,.53)
  }
  if(b.id===29677&&L>45){
    for(let j=1;j<=3;j++){
      const u=(j*5+.5)*step
      s.box(0x865544,u,(b.h+floor)*.5,.419,.253,b.h-floor+.57,.897)
    }
  }
}

// Sovetskaya 3A, viewed from the street. Preserve the glass corner and
// the six recessed stacks when switching to the less detailed mesh.
export function aviator(wall,s,b,L,face,detail){
  const width=L*.284,step=(L-width)/6,H=b.h,floor=(H-.36)/b.levels
  const frame=0x5c554e,transom=0x37383b
  s.rect(0x514b45,L/2,H/2,0,L,H)
  s.rect(0x6a6258,L*.5,.38,.023,L,.76)
  s.rect(0xbba68b,L*.5,H-.11,.068,L,.22)
  for(let k=0;k<b.levels;k++){
    const fy=.36+floor*k
    for(let j=0;j<6;j++){
      const variant=(17*k+3*j)%10
      const u=width+(j+.5)*step,light=residenceSeed(b.id,3,j,k)
      const open=k>1&&(variant===4||variant===8||variant===5)
      const d=k===0?.054:detail?.875:.075
      const y=fy+floor*.681
      if(detail&&k>0)s.box(0x95836b,u,fy+.065,.47,step,.13,.98)
      s.rect(k===0?0x837b70:0xddc79c,u,fy+.638,d,step,1.245)
      s.rect(0xae9e87,u,fy+floor-.106,d,step,.212)
      if(detail)s.rect(0x958166,u,fy+1.25,d+.023,step,.057)
      if(open){
        s.rect(0x312c27,u,y,.063,step,1.706)
        if(detail)face(wall,20+variant,0x726660,u-.72,y,.085,1.41,1.378,.73,light)
      }else{
        face(wall,30+variant,0xfffcf6,u,y,d+.038,step-.171,floor-1.465,.97,light)
      }
    }
    const glass=width/9,lower=k===0
    s.rect(lower?0xd4c9b2:transom,width*.5,fy+floor*.5,.072,width,floor)
    for(let j=0;j<9;j++){
      const u=glass*(j+.5)
      const tone=[0x8496a1,0x71808d,0x887f7c,0x606d78,0x919a9f][(j+3*k+Math.floor(j/3))%5]
      if(!lower||j%3!==0)s.rect(lower?0x384551:tone,u,fy+floor*.52,.112,glass-.069,floor-.204)
      if(!detail)continue
      s.rect(transom,u,fy+floor*.68,.14,glass,.062)
      if(lower&&j%3===0)s.box(0xede6d9,u,fy+floor*.5,.108,.358,floor,.2)
    }
    if(detail&&k)s.box(0x363539,width*.5,fy+.013,.14,width,.171,.171)
  }
  for(let j=0;j<=6;j++){
    const u=width+j*step-(j===6?.117:0)
    if(detail)s.box(frame,u,H*.5,.488,.234,H,.991)
    else s.rect(frame,u,H*.5,.164,.234,H)
  }
  if(detail)s.box(0xc9bca6,width*.5,floor+.37,.39,width,.147,.803)
}
