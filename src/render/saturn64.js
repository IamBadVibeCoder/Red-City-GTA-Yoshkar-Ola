import {stock} from './retail-base.js'
import {caption,doors,glint} from './venue-parts.js'

const dark=0x252b36,blue=0x36557b
const white=0xf5f2e7,iron=0x585856,steel=0xa9a9a8
const red=0xc23525,rose=0xb45c54
const both=[-1,1]

function shopPlate(w,u,y,z,width,height,text,bg,ink='#fff7e0'){
  if(w.detail)caption(w,u,y,z,width,height,text,bg,ink)
}
function roses(w,x){
  if(!w.detail)return
  const bloom=(u,y,i)=>{
    const shade=[0xe8a1b7,0xf6cee0,rose,0xbd658d,0xf9dae3][i%5]
    w.ring(shade,x+u,y,.443+(i%3)*.008,.111+(i%3)*.022,0,6)
    w.ring(i%2?white:0xd77991,x+u+.027,y-.025,.465+(i%3)*.008,.058,0,5)
  }
  for(const s of both)for(let i=0;i<18;i++)bloom(s*(1.178+.095*Math.sin(i*3.764)),2.68-i*.079,i)
  for(let i=0;i<23;i++)bloom((i-11)*.097,2.638+.073*Math.cos(i*2.821),i)
}
function wave(w,u){
  for(const dir of both)for(let j=0;j<3;j++){
    const y=3.116+.095*j
    let a=[u+dir*1.042,y,.274]
    for(let i=1;i<=9;i++){
      const b=[u+dir*(1.042+i*.127),y+.036*Math.sin(i*1.295),.274]
      w.bar(j===1?0x4783b1:0x295a91,a,b,.022)
      a=b
    }
  }
}

function doorBand(w,x,d){
  const key=d.saturn64.key,side=w.id%2===1,front=w.id===2
  const sign=d.tenants[0].name,whiteInk='#faf9f2'
  const color=key==='pair'?'#9ee72e':key==='tools'?'#ffede8':whiteInk
  const width=key==='tools'?6.78:key==='wave'?2.062:key==='flowers'?4.82:
    key==='rental'?3.637:side?3.161:4.229
  if(side){
    w.box(dark,x,1.43,.101,3.763,2.844,.164)
    w.box(iron,x,2.674,.537,3.943,.107,1.208)
  }
  w.rect(iron,x,.042,.113,2.584,.083)
  doors(w,x,.044,.138,2.204,2.397,dark,0x748c96)
  w.rect(dark,x,2.589,.126,2.28,.301)
  if(!w.detail)return
  for(const s of both){
    w.rect(steel,x+s*.126,1.028,.227,.047,.495)
    w.rect(white,x+s*.451,1.692,.208,.346,.317)
    w.rect(dark,x+s*.451,1.757,.214,.284,.054)
    w.rect(steel,x+s*.451,1.648,.214,.249,.031)
  }
  if(key==='wave'){
    wave(w,x)
    for(const s of both){
      w.rect(white,x+s*1.615,1.514,.212,.851,.626)
      w.rect(blue,x+s*1.615,1.503,.22,.711,.245)
    }
  }
  if(key==='flowers')roses(w,x)
  if(key==='tools'){
    w.rect(0xb22a31,x+1.575,1.452,.225,1.039,1.126)
    shopPlate(w,x+1.575,1.452,.234,1.013,1.113,'Ви','#bb2524')
    for(let i=0;i<3;i++)shopPlate(w,x-1.643,1.837-.347*i,.211,1.277,.268,['ДОМ','ДАЧА','РЕМОНТ'][i],'#2c3539')
  }
  if(front&&key==='barber')shopPlate(w,x,3.861,.147,3.257,.33,'BARBERSHOP','#283039')
  shopPlate(w,x,side?3.185:3.214,.239,width,.652,sign,'#252b36',color)
  if(!front&&!side&&d.tenants.length>1){
    const t=d.tenants[1]
    shopPlate(w,x,2.558,.223,1.586,.248,t.name,key==='rental'?'#f7d137':'#333639',key==='rental'?'#222627':whiteInk)
  }
}

// The approach from the highway is a continuous curtain wall framed by
// red metal. The row on the opposite side opens onto a separate car park.
export function saturnFront64(w){
  const {b,width:L,id:i}=w,h=b.h,side=i%2===1,n=Math.round(L/1.524)
  w.box(0xb4b7ba,0,h*.5,-.137,L+.04,h,.281)
  if(side){
    if(i===1){
      w.rect(0x303540,0,1.71,.011,L,3.407)
      w.rect(0x191f28,0,.235,.025,L,.456)
    }
    for(let j=1;j<n;j++)w.rect(0x92979b,L*(j/n-.5),h*.5,.014,.017,h)
    for(let y=.572;y<h;y+=1.028)w.rect(0x878d91,0,y,.014,L,.022)
    w.box(red,0,h-.136,.068,L,.226,.255)
  }else{
    w.rect(dark,0,3.069,.023,L-.074,6.13)
    w.rect(0x383c47,0,3.275,.033,L-.12,.989)
    for(let j=0;j<n;j++){
      const span=L/n,x=L*((j+.5)/n-.5)
      glint(w,x,4.889,.047,span-.021,2.138,j%3?0x738596:0x8192a3)
      glint(w,x,1.53,.042,span-.021,2.525,j%3?0x657277:0x66767a)
      if(!w.detail)continue
      w.rect(dark,x-span*.5,3.069,.066,.044,5.866)
      w.rect(0x21272f,x,4.362,.064,span,.058)
      w.rect(0x293443,x,1.02,.067,span,.044)
      // A few sections show product shelves through the glass.
      if(j%6===1||j%6===4)stock(w,x,.071,span-.089,.401,2.497,i===2?2:6)
    }
    w.rect(0x222836,0,.257,.081,L,.285)
    w.rect(0x192331,0,2.861,.078,L,.091)
    w.rect(0x1d2125,0,3.77,.079,L,.064)
    w.box(red,0,6.116,.153,L+.076,.259,.442)
    w.rect(0xa6a7a5,0,6.509,.036,L,.591)
    for(const s of both)w.box(red,s*(L*.5-.155),3.051,.15,.365,6.184,.432)
    if(w.detail){
      for(const x of [-10.625,.048,10.994]){
        const mid=Math.abs(x)<.1,right=x>0
        for(const s of both)w.box(iron,x+s*1.084,7.012,-.091,.057,.66,.054)
        const title=mid?'САТУРН':right?'ВСЕИНСТРУМЕНТЫ.РУ':'КРАФТ'
        shopPlate(w,x,7.393,-.025,mid?5.403:right?6.317:4.491,mid?.974:.714,title,'#d4d4d1',x<-.1?'#253039':'#a51e26')
      }
      for(let j=1;j<n;j++)w.rect(0x888b8c,L*(j/n-.5),6.512,.062,.015,.583)
    }
  }
  for(const d of b.doors)if(d.saturn64?.i===i){
    const x=(d.x-w.x)*w.cos+(d.z-w.z)*w.sin
    doorBand(w,x,d)
  }
}
