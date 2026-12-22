import {board} from './food-supermarket-front.js'
const both=[-1,1]
const silver=0xd4d8d6,metal=0xa1aaaa,black=0x26292a,white=0xf5ebd4
const turn=Math.PI*.5
function pack(k,x,y,z,tone,w=.118,h=.26,d=.09){
  k.box(tone,x,y+h*.5,z,w,h,d)
  k.box(white,x,y+.438*h,z+.001,w+.003,h*.34,d+.003)
  k.box(tone,x,y+.444*h,z+.006,w*.729,h*.177,d)
}
function flask(k,x,y,z,tone){
  k.rod(tone,x,y+.103,z,.096,.206,.096)
  k.rod(white,x,y+.124,z,.098,.067,.098)
  k.flare(tone,x,y+.225,z,.09,.054,.09)
  k.rod(0x9d2622,x,y+.265,z,.051,.035,.051)
}
export function groceriesOnBelt(r,x,z,side){
  const k=r.kit,y=.989
  const u=x+side*.787
  // Small purchases waiting in a line on the conveyor.
  pack(k,u-.115,y,z-.593,0xd78e33,.142,.258,.178)
  pack(k,u-.131,y,z-.827,r.accent,.123,.216,.139)
  flask(k,u+.095,y,z-.819,0x236344)
  flask(k,u+.106,y,z-.688,0x5c8793)
  for(const s of both){
    k.ball(0x84a435,u+.084,y+.084,z-.462+s*.09,.158,.162,.153)
    k.ball(0xc17232,u-.119*s,y+.076,z-.279,.214,.127,.13)
  }
  // Returns bag and small scanner on the opposite side.
  const bag=x-side*.822
  k.box(0xc49b61,bag,.963+.146,z+.771,.294,.292,.194)
  k.box(0x684d2e,bag,1.259,z+.771,.27,.005,.173)
  for(const s of both){
    k.box(0x856942,bag+s*.082,1.311,z+.773,.019,.136,.019)
    k.box(0xf8ebd1,bag,1.127,z+.771+s*.1,.202,.122,.009)
  }
  k.box(0x856942,bag,1.368,z+.771,.177,.019,.019)
  k.box(black,u+side*.126,1.049,z+.732,.192,.117,.257)
  k.lamp(0xa6c8c0,u+side*.126,1.108,z+.724,.122,.013,.124)
  k.box(0x181818,x,2.053,z-.703,.051,.061,.335)
  k.box(metal,x,1.976,z-.597,.051,.166,.039)
}
const red=0xb83325,mustard=0xe6a13d,blue=0x42629f,green=0x7d9d41
const tones=[red,mustard,blue,green,0x855894,0x9d8735,0x126764,0x842113]
function sheet(k,x,y,z,w,d){
  k.box(silver,x,y,z,w,.049,d)
  k.box(0x9f9e96,x,y-.016,z+d*.501,w,.009,.014)
}
function cap(r,key,x,z,index){
  const k=r.kit,w=1.221
  const drinks=key==='drinks'
  for(let i=0;i<4;i++){
    const y=.262+i*.415
    sheet(k,x,y,z+.155,w,.289)
    for(let n=0;n<6;n++){
      const tone=tones[(Math.floor(n/3)+index+i*2)%8],u=x+.184*(n-2.5)
      if(drinks&&i===1)flask(k,u,y+.027,z+.128,tone)
      else if(n!==2||i===0)pack(k,u,y+.026,z+.145-.035*Math.cos(i*n*.45),tone,.139,.249+.037*((i+index)%3),.166)
    }
    for(const s of both)k.box((i===1?0xf9d441:0xffffea),x+s*.231,y,z+.302,.134,.043,.004)
  }
}

export function aisleDetails(r,key,x,z,w,len,index,height){
  const k=r.kit,p=r.profile
  const close=Math.abs(x)<4
  // End displays point into the broad cross-aisle. Keep the centre clear.
  if(close||Math.abs(x)<9.2&&z>3){
    cap(r,key,x,z+.019,index)
    r.block(x,z+.146,1.246,.366)
  }
  if(p.code==='warehouse')return
  // Low side rails and real, projecting shelf lips break up flat highlights.
  const count=key==='drinks'?5:6
  const y0=.208,dy=(height-.157)/count
  for(let i=1;i<count;i++)k.box(i%2?0xaaa79c:0xe6e5da,x,y0+i*dy,z-len/2,w+.091,.023,len)
  if(close){
    for(const side of both){
      const u=x+side*(w*.5+.039)
      k.box(black,u,.212,z-len/2,.055,.091,len)
      const n=Math.max(2,Math.round(len/2.5))
      for(let j=0;j<n;j++){
        const v=z-len*((j+.5)/n)
        const y=y0+(2+j%3)*dy
        k.box(0xffcd39,u,y,v,.027,.103,.293)
        k.box(0xf2e5ad,u,y+.04,v,.035,.04,.281)
      }
    }
  }
}
function banner(r,x,z,tone,title){
  const k=r.kit,h=r.height,y=3.186
  for(const s of both)k.box(metal,x+1.86*s,(h+y)/2,z,.028,h-y,.028)
  k.box(tone,x,y,z,4.522,.829,.117)
  board(r,title,x,y,z+.062,4.42,.753,tone)
}
export function identity(r,front){
  const {kit:k,width:w,height:h,profile:p}=r
  if(p.code==='smart'){
    for(const s of both){
      const u=s*(w/2-.133)
      k.box(p.accent,u,3.027,0,.112,.943,r.depth)
      for(let i=-1;i<=1;i++)board(r,'smart   ·   выгодно',u-s*.077,3.092,i*r.depth*.311,5.654,.762,p.trim,-turn*s,0x153768)
    }
  }
  if(p.code==='magnit'){
    const tone=0x293d54
    for(const s of both){
      const x=s*3.36,z=front-2.704
      for(const a of both){
        k.box(0xe4c89e,x+a*1.066,2.124,z,.039,1.469,.047)
        r.block(x+a*1.066,z,.096,.087)
      }
      k.box(tone,x,2.653,z,2.93,.693,.154)
      board(r,s>0?'СВЕЖИЕ ОВОЩИ':'ЧАЙ И СЛАДКОЕ',x,2.65,z+.079,2.729,.631,tone)
    }
  }
  if(p.code==='eurospar'){
    for(const s of both)for(const z of [front+.268,-r.depth/2+5.52]){
      const x=s*4.156
      k.box(0xb59068,x,h*.5,z,.482,h,.432)
      r.block(x,z,.477,.441)
      // Broad arches above the fresh counters, in warm tones.
      for(const a of both){
        k.box(0xb59068,x+.452*a,h-.987,z,.889,.383,.442,0,a*.835)
        k.box(0xb59068,x+1.138*a,h-.568,z,.919,.286,.442,0,a*.268)
        k.box(0xb59068,x+1.866*a,h-.376,z,.844,.174,.453)
      }
    }
  }
  if(p.code==='warehouse'||p.code==='smart'){
    for(const s of both){
      const x=s*(3.36+1.5*(w/2-7.256)/(p.lines-1)),z=front+.889
      k.box(0x896e45,x,.095,z,1.813,.161,1.136)
      r.block(x,z,1.819,1.136)
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        const u=x+(j-1.5)*.436,y=.329+i*.306
        k.box(0xbb9a69,u,y,z,.425,.299,1.103)
        k.box(0x986837,u,y,z,.073,.301,1.119)
        k.box(0xffecd5,u+.09,y+.034,z+.558,.101,.084,.013)
      }
      banner(r,x,z,p.code==='smart'?p.accent:0x9e231c,s>0?'Товары недели':'Выгодная упаковка')
    }
  }
}
