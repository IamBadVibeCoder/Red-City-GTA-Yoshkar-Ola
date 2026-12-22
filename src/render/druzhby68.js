import {peaceChurch,station88} from './druzhby-parish68.js'
import {side,face,sash,soffitLamp} from './academic-base.js'
import {panel} from './retail-base.js'
import {doors,steps,caption} from './venue-parts.js'

const ivory=0xe7ded1,stone=0xc9bead,sill=0xbeb9ad,fog=0x9ca5a5
const red=0x9c5035,clay=0xac6249,shadow=0x564744,iron=0x403832
const white=0xeeeae3,sides=[-1,1]
function strip(w,x,y,z,width,height,count,tile,rail){
  const pitch=width/count
  w.rect(iron,x,y,z,width+.036,height+.086)
  if(!w.detail){
    panel(w,8+tile%8,x,y,z+.023,width,height,fog)
    return
  }
  for(let i=0;i<count;i++){
    const u=x-width*.5+(i+.5)*pitch
    panel(w,8+(i+tile)%8,u,y,z+.028,pitch-.026,height,fog)
    w.rect(i%4||tile%3?white:sill,u-pitch*.5,y,z+.044,.071,height+.062)
  }
  for(const s of sides)w.box(sill,x,y+s*height*.503,z+.047,width+.113,.054,.084)
  if(rail)w.rect(white,x,y+.347,z+.043,width,.052)
}
function loggia(w,u,width,f,h,j){
  const d=.548
  w.box(stone,u,f+h*.5,d*.424,width+.28,h,d)
  w.box(red,u,f+.523,d*.82,width,.974,.247)
  strip(w,u,f+1.86,d+.043,width-.123,1.552,Math.max(3,Math.floor(width/.756)),j,j%5===1)
  w.box(sill,u,f+.982,d+.061,width+.175,.146,.15)
  if(w.detail){
    for(const s of sides)w.box(stone,u+s*(width*.5+.068),f+h*.5,d-.061,.171,h,.29)
    w.box(j%3===0?red:clay,u,f+h-.226,d+.076,width,.451,.114)
  }
}
function tower(w,front){
  const {h}=w.b,base=3.186,rise=(h-base-.371)/5,n=18,pitch=(w.len-.138)/n
  face(w,stone,w.len*.5,(h+base)*.5,0,w.len+.02,h-base,2,.831)
  for(let j=0;j<n;j++){
    const u=.069+pitch*(j+.5),i=j%6
    const wide=front?(i===1||i===4):(i===0||i===5)
    const deck=front?(i===2||i===3):(i===1||i===4)
    if(deck){
      w.box(red,u,(base+h)*.5,.087,pitch-.733,h-base,.246)
      for(const s of sides)w.box(ivory,u+s*(pitch*.5-.183),(base+h)*.5,.121,.348,h-base,.364)
    }
    for(let k=0;k<5;k++){
      const f=base+k*rise
      if(deck)loggia(w,u,pitch-.803,f,rise,j+k*19)
      else if(wide)strip(w,u,f+1.787,.071,pitch-.552,1.511,5,j+7*k,k%3===1)
      else{
        sash(w,u,f+1.684,.064,1.783,1.558,k*4+j,fog)
        if(front||i===2)w.box(clay,u,f+.504,.074,2.1,.731,.164)
      }
    }
    if(!deck){
      w.box(ivory,u,h-.562,.129,pitch+.01,.504,.271)
      w.box(j%3===1?red:stone,u,h-.211,.221,pitch+.024,.245,.178)
    }else w.box(red,u,h-.216,.269,pitch-.187,.447,.712)
  }
  w.box(sill,w.len*.5,h+.057,.176,w.len+.238,.138,.604)
  if(front)for(let k=0;k<3;k++){
    const u=.069+pitch*(3+6*k)
    for(const s of sides){
      const offset=s*pitch*.5
      w.box(ivory,u+offset,h+.439,.182,pitch-.164,.833,.519)
      w.box(stone,u+offset,h+.868,.193,pitch-.095,.103,.691)
    }
    w.box(red,u,h+.619,.267,.53,1.13,.718)
    w.box(sill,u,h+1.182,.271,.638,.118,.872)
  }
}
function tiled(w,l,r,z,c,base,top){
  w.rect(c,(l+r)/2,(base+top)/2,z,r-l,top-base)
  if(!w.detail)return
  const n=Math.max(2,Math.floor((r-l)/.413))
  for(let i=1;i<n;i++)w.rect(0x9c9489,l+i*(r-l)/n,(base+top)/2,z+.006,.013,top-base)
  for(let i=base+.314;i<top;i+=.314)w.rect(0xa19788,(l+r)/2,i,z+.009,r-l,.011)
}
function gate(w){
  const x=26.035,cornice=3.446
  const a=22.48,b=29.59
  w.box(iron,x,2.896,-1.455,b-a,.16,3.051)
  w.box(stone,x,3.164,.035,b-a+.299,.662,.175)
  tiled(w,a-.176,b+.177,.136,0xddd4c6,2.904,3.489)
  w.box(sill,x,2.801,.031,b-a+.507,.112,.29)
  w.batch.quad(stone,w.point(x-3.546,cornice,.106),w.point(x+3.546,cornice,.106),
    w.point(x+.038,5.16,.106),w.point(x-.038,5.16,.106))
  for(const s of sides){
    if(w.detail)for(let i=0;i<8;i++){
      const u=(i+.45)*.442,h=(3.561-u)*.493
      w.rect(0xa39786,x+u*s,cornice+h/2,.12,.021,h)
    }
    const cap=(u,v,d)=>w.point(x+u*s,v,d)
    w.batch.quad(red,cap(0,5.321,.243),cap(3.796,3.521,.243),cap(3.796,3.323,.243),cap(0,5.123,.243))
    w.batch.quad(clay,cap(0,5.322,.241),cap(3.796,3.521,.241),cap(3.796,3.521,-.327),cap(0,5.322,-.327))
    if(w.detail)soffitLamp(w,x+s*2.319,2.801,-1.243,.609,.133)
  }
  w.ring(red,x,3.449,.179,1.391,0,20,0,Math.PI,.687)
  w.ring(white,x,3.453,.184,1.256,0,20,0,Math.PI,.663)
  w.ring(0x61929b,x,3.456,.193,1.159,0,20,0,Math.PI,.631)
  for(let i=-1;i<=1;i++)w.rect(white,x+i*.587,3.773,.209,.041,.656)
  w.box(iron,x,3.425,.111,2.616,.076,.25)
}
function shops(w,bristol){
  const len=w.len
  tiled(w,0,len,.043,bristol?0xe8dfce:ivory,.027,3.114)
  w.rect(0x75524b,len*.5,.255,.077,len,.521)
  for(let i=0;i<5;i++)w.box(clay,len*.5,.616+.555*i,.085,len,.057,.089)
  for(const x of (bristol?[1.834,7.953,11.413,14.689]:[5.118,9.092,12.147,15.292,18.617])){
    strip(w,x,1.547,.136,2.164,1.62,3,14,true)
    if(w.detail&&bristol)for(let j=-4;j<=4;j++)w.rect(iron,x+j*.214,1.546,.221,.024,1.667)
  }
  w.box(sill,len*.5,3.056,.075,len+.15,.222,.294)
  const l=bristol?8.413:15.432,r=bristol?len:22.386,x=(l+r)/2
  const color=bristol?0xae2128:0x9b273a
  w.box(color,x,2.911,.153,r-l,bristol?1.013:.759,.313)
  if(bristol){
    const u=18.86
    const d=w.b.doors.find(d=>d.id===131)
    w.box(0x422830,u,1.383,.146,1.357,2.244,.2)
    doors(w,u,.27,.25,1.189,2.09,0x622932,0x583a34,1)
    if(d.stairs)steps(w,u,d.stairs,false,0x9f846a)
  }
  if(!w.detail)return
  if(bristol){
    caption(w,x,2.932,.332,6.064,.934,'Бристоль','#af2226','#fff9ec')
    w.ring(white,20.172,2.953,.331,.408,0,20)
    caption(w,20.164,2.947,.348,.477,.494,'Б','#eee9db','#ac2024')
  }else{
    caption(w,x+.284,2.942,.327,5.977,.586,'ЗВЕНИГОВСКИЙ','#9e2542','#fff8de')
    w.ring(0xf5c84f,l+.378,2.868,.338,.466,0,18)
    w.ring(0x96253e,l+.378,2.868,.35,.291,0,18)
    caption(w,x,2.389,.168,4.522,.246,'МЯСО    •    КОЛБАСЫ','#2c323b','#f4e3b1')
  }
}
// Narrow planted borders and low flower heads, kept away from the three
// footpaths. A second bed sits in front of the western bank of shop windows.
function border(w,left,right,d,phase){
  if(!w.detail)return
  const len=right-left,n=Math.floor(len/.446),pitch=len/n
  const blooms=[0xe6aa39,0xf6d24a,0xd78c31,0xcd6142]
  w.box(0x6a5939,(left+right)*.5,.008,d,len,.093,.897)
  for(const s of sides)w.box(0x8b8777,(left+right)*.5,.064,d+s*.468,len,.129,.072)
  for(let i=0;i<n;i++){
    const u=left+(i+.5)*pitch
    const v=d+.102*Math.sin(i+phase)
    const h=.29+.089*Math.cos(i*1.317+phase)
    w.cylinder(i%3?0x52632b:0x485a28,u,.033,v,.347,h,.221,5)
    w.cylinder(i%2?0x618039:0x68833c,u+.116,h*.176,v+.216,.218,h,.079,4)
    if((i+phase)%5<3){
      w.cylinder(blooms[(i+phase)%4],u+.067,h*.844,v,.061,.071,.112,5)
      w.cylinder(blooms[(i+2+phase)%4],u-.097,h*.974,v-.093,.043,.053,.085,5)
    }
  }
}

function east(w){
  w.rect(clay,w.len/2,1.602,.036,w.len,3.204)
  for(let j=0;j<7;j++)w.box(red,w.len/2,.292+j*.414,.034,w.len,.043,.071)
  for(const u of [2.364,5.29,8.096])strip(w,u,1.549,.087,1.778,1.48,2,9,false)
  const d=w.b.doors.find(d=>d.id===130),u=d.druzhby68.u
  w.box(iron,u,1.387,.167,1.366,2.395,.193)
  doors(w,u,.139,.264,1.222,2.131,white,0x747c78,1)
  if(d.stairs)steps(w,u,d.stairs,false)
  if(!w.detail)return
  for(let i=-3;i<=3;i++)w.rect(white,u+i*.157,1.289,.369,.023,2.137)
  caption(w,u,2.748,.164,2.911,.389,'ПАРИКМАХЕРСКАЯ','#444438','#fff7f1')
  caption(w,u,2.365,.298,2.128,.301,'Гармония','#f5e1d0','#973029')
}
function recess(w){
  const len=w.len
  w.rect(0x786355,len/2,1.511,.038,len,3.026)
  for(const d of w.b.doors.filter(d=>d.druzhby68?.i===6)){
    const u=d.druzhby68.u,store=d.id===128
    w.box(iron,u,1.278,.113,store?2.387:1.689,2.489,.186)
    doors(w,u,0,.219,store?1.854:1.323,2.251,store?white:0x714a3a,0x353942,store?2:1)
    if(!w.detail)continue
    if(store){
      caption(w,u,2.522,.243,2.773,.349,'ХОЗМАГИЯ','#e4dfc8','#247347')
      for(let j=-4;j<=4;j++)w.rect(iron,u+j*.218,1.101,.326,.027,2.134)
    }else caption(w,u,2.537,.241,1.824,.274,'МУЛЬТИКОН','#493b30','#ebd9b8')
  }
}
export function druzhbyFront68(g,b,detail){
  if(b.druzhby68.church)return peaceChurch(g,b,detail)
  if(b.druzhby68.fuel)return station88(g,b,detail)
  const p=[...b.p.slice(0,6),...b.p.slice(-2)]
  g.use('plain').horizontal(0x84756a,{p},b.h)
  g.use('plain').horizontal(0x776b59,b,3.108)
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,p,i)
    if(i===2||i===0)tower(w,i===2)
    else{
      face(w,stone,w.len*.5,b.h/2,.001,w.len+.012,b.h,2,.871)
      w.box(red,w.len*.5,1.594,.042,w.len,3.187,.082)
      for(let k=0;k<5;k++)for(const u of [3.681,w.len-3.277])
        sash(w,u,4.871+3.09*k,.043,1.62,1.539,i+k,fog)
    }
  }
  for(let i=0;i<b.p.length/2;i++){
    if(i===1||i===11)continue
    const w=side(g,b,detail,b.p,i)
    face(w,red,w.len*.5,1.594,.016,w.len+.015,3.188,2,.911)
    if(i===0){
      const openings=b.porches.map(p=>p.u)
      for(let j=0;j<18;j++){
        const u=(j+.5)*w.len/18
        if(openings.every(a=>Math.abs(a-u)>2.02))sash(w,u,1.642,.086,1.741,1.57,j,fog,true)
      }
    }
    if(i===2)east(w)
    if(i===4){
      shops(w,false)
      gate(w)
      border(w,5.08,19.92,4.399,2)
      border(w,32.47,44.94,4.379,3)
      border(w,32.36,44.74,1.214,0)
    }
    if(i===6)recess(w)
    if(i===8)shops(w,true)
    if(i===3||i===9){
      tiled(w,0,w.len,.034,ivory,.021,3.097)
      strip(w,w.len*.5,1.545,.108,2.372,1.677,3,12,true)
    }
    if(i===10)for(let j=0;j<3;j++)strip(w,2.382+4.433*j,1.634,.079,2.138,1.739,3,j,true)
  }
}
