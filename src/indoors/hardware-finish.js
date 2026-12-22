import {display} from './retail-fixtures.js'
import {black,steel,plant,ivory,oak,nut} from './food-display.js'
import {plaque,ticket,counter,cabinet} from './hardware-desk.js'
import {css} from './press.js'
import {surface} from './retail-surface.js'
import {vanity} from './fashion-mirror.js'

const wall=Math.PI/2,white=0xf2f1e9,ink=0x2a292c,porcelain=0xeaf0ee
const tiles=[0xefe9dc,0xcac1b2,0x195756,0x323132,0xbc854e,0x9ca9a2,0x485666,0x998e81]
const colors=[0xd0995c,0x8c4c45,0xeecc7b,0x779076,0x637b80,0x4e475d,0x5e493e,0xa58473]
function marble(f,y,w,h,i){
  const n=i%6
  f.label('salon-tile'+n,226,254,(c,W,H)=>{
    c.fillStyle=css(tiles[n]);c.fillRect(0,0,W,H)
    let seed=127+n*67
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    if(n===4){
      for(let j=0;j<90;j++){
        c.fillStyle=j%3?'#4624082b':'#ead8952d';c.fillRect(j*2.559,0,rand()*3,H)
      }
    }else{
      for(let j=0;j<18;j++){
        c.lineWidth=.2+rand()*1.23;c.strokeStyle=j%2||n===3?'#fff5d831':'#5f564426'
        c.beginPath()
        let x=W*rand()
        for(let l=-8;l<=H+10;l+=5){
          c.lineTo(x,l)
          x+=4*(n%2?1:-1)+rand()*8-4
        }
        c.stroke()
      }
    }
    const nx=n===2?6:n===4?4:3,ny=n===2?7:n===4?1:3
    c.fillStyle=n===2||n===3?'#f8f6dd42':'#45382957'
    for(let i=0;i<nx;i++)c.fillRect(i*W/nx,0,1.4,H)
    for(let j=0;j<ny;j++)c.fillRect(0,j*H/ny,W,1.4)
  },0,y,.128,w,h)
}

function tub(geom,f,u,y,v,w,h,d){
  const n=28
  let last
  const point=(width,level,color,a)=>{
    const squashed=x=>Math.sign(x)*Math.abs(x)**.72
    return geom.point(color,...f.point(u+w*width*.5*squashed(Math.sin(a)),y+h*level,
      v+d*width*.5*squashed(Math.cos(a))))
  }
  for(const [width,level,color] of [[.815,0,0x9d9f9e],[.86,.167,porcelain],[1,.953,white],[1,.998,porcelain],
    [.876,1.007,0xfcfdfb],[.846,.937,0xdaddda],[.631,.343,0xb7c3c4],[.539,.29,0x99a6a7]]){
    const row=[]
    for(let i=0;i<n;i++)row.push(point(width,level,color,2*Math.PI*i/n))
    if(last)geom.strip(row,last)
    last=row
  }
  const center=point(0,.29,0xaebabb,0)
  for(let i=0;i<n;i++)geom.tri(center,last[i],last[(i+1)%n])
}
function faucet(f,u,y,v,c=steel){
  f.rod(c,u,y+.149,v,.038,.313,.039)
  f.rod(c,u,y+.285,v+.073,.033,.159,.033,0,0,wall)
  f.rod(c,u,y+.262,v+.154,.042,.062,.041)
  f.rod(c,u,y+.311,v-.039,.024,.096,.026,0,0,wall)
}
function shampoos(f,u,y,v){
  for(let j=0;j<3;j++){
    const c=j%2?0x48322a:white,h=.132+.032*j
    f.rod(c,u+.087*j,y+h*.5,v,.073,h,.074)
    f.rod(black,u+.087*j,y+h+.017,v,.031,.034,.031)
    f.box(black,u+.087*j+.018,y+h+.037,v,.058,.014,.025)
  }
}
function bathScene(f,geom,seed){
  f.box(0x5e5e61,0,.117,.669,2.369,.168,1.409)
  f.box(0xddd8c9,0,.218,.647,2.357,.048,1.382)
  f.box(white,0,1.474,.031,2.329,2.751,.098)
  marble(f,1.49,2.316,2.664,seed)
  tub(geom,f,0,.244,.768,1.718,.615,.766)
  faucet(f,.532,.672,.279,ink)
  f.rod(ink,.52,.463,.278,.033,.434,.031)
  for(let j=0;j<4;j++)f.box(white,-.786,2.089-.283*j,.227,.466,.027,.206)
  shampoos(f,-.916,1.825,.229)
  shampoos(f,-.841,1.537,.228)
  f.rod(ink,.726,1.811,.182,.027,1.718,.028)
  f.rod(ink,.726,2.653,.423,.028,.492,.027,0,0,wall)
  f.rod(ink,.726,2.621,.676,.265,.059,.258)
  f.rod(steel,.726,2.582,.676,.23,.015,.227)
  f.rod(white,-.113,2.709,.378,.181,.037,.184,0,0,0,false)
  f.block(0,.704,2.39,1.432)
  ticket(f,.83,.116,1.383,seed,true)
}
function sink(f,geom,seed){
  const color=seed%2?nut:ivory
  f.box(0x575955,0,.107,.416,1.869,.158,.865)
  f.box(white,0,1.419,.071,1.872,2.729,.082)
  marble(f,1.442,1.847,2.658,seed)
  f.box(ink,0,.224,.348,1.417,.157,.574)
  f.box(color,0,.526,.445,1.54,.552,.603)
  for(const s of [-1,1]){
    f.box(color,s*.389,.531,.761,.751,.529,.042)
    f.box(steel,s*.133,.69,.786,.192,.019,.01)
  }
  f.box(seed%2?ivory:oak,0,.831,.459,1.616,.086,.687)
  f.rod(0x413b36,0,1.721,.143,1.191,.057,1.196,0,0,wall)
  f.rod(0xffecc8,0,1.721,.171,1.164,.036,1.166,0,0,wall,false)
  f.rod(0x9daeb4,0,1.721,.198,1.113,.023,1.113,0,0,wall)
  tub(geom,f,.057,.873,.524,.614,.161,.432)
  faucet(f,.072,.881,.234,seed%2?black:steel)
  shampoos(f,-.697,.878,.387)
  for(let i=0;i<3;i++)f.box(white,.576,.912+i*.068,.526,.251,.069,.363)
  f.rod(steel,.782,1.732,.143,.032,1.047,.031)
  for(let i=0;i<4;i++)f.rod(steel,.697,1.501+i*.154,.175,.028,.219,.027,0,wall)
  ticket(f,.626,.499,.787,seed,true)
  f.block(0,.436,1.904,.913)
}

export function plankRack(f,seed,count=7){
  f.box(0x22232a,0,.166,.32,1.751,.249,.707)
  f.box(ink,0,1.242,.062,1.652,2.334,.11)
  for(let i=0;i<count;i++){
    const u=(i-(count-1)*.5)*.216
    const y=1.198-i*.011
    f.box(tiles[(seed+i)%8],u,y,.329,.197,1.861,.063,0,0,-.165)
    ticket(f,u,.394,.508,i,true)
    for(let j=0;j<4;j++){
      const delta=-.117+j*.068
      f.box(j%2?0xd4c29f:0x967e67,u-.043+j*.033,y,.369+delta*.007,.013,1.706,.009,0,0,-.166)
    }
  }
  f.block(0,.343,1.811,.735)
}
function slabs(f,index){
  f.box(black,0,1.392,.071,2.081,2.713,.103)
  marble(f,1.391,2.022,2.617,index)
  for(const s of [-1,1]){
    f.box(black,s*1.019,1.393,.152,.036,2.696,.057)
    f.rod(black,s*.608,2.663,.164,.134,.133,.131)
    f.rod(0xffead4,s*.608,2.595,.167,.112,.027,.107,0,0,0,false)
  }
  f.box(black,0,.114,.117,2.168,.171,.221)
  f.block(0,.139,2.116,.311)
  ticket(f,.812,.282,.112,index,true)
}
function tileStack(room,x,z,seed){
  const f=display(room,x,z)
  f.box(black,0,.208,0,1.323,.364,.988)
  f.block(0,0,1.386,1.152)
  for(let i=0;i<8;i++){
    const u=(i-3.5)*.135
    f.box(black,u,.861,.023,.058,1.135,.819,.013*i)
    f.box(tiles[(seed+i)%8],u+.032,.908,.023,.022,.869,.782,.013*i)
    f.box(steel,u,1.231,.427,.051,.157,.029)
  }
  f.box(black,0,1.504,0,1.216,.058,.896)
  plaque(f,0,.228,.515,1.189,.216,'КЕРАМИКА',0x44484a)
}
function cans(f,seed,kind=0){
  const size=2.178
  f.box(0x46474c,0,1.289,.091,size,2.46,.154)
  f.block(0,.244,size,.533)
  for(let j=0;j<4;j++){
    const y=.292+j*.498
    f.box(steel,0,y,.307,size,.043,.423)
    for(let i=0;i<6;i++){
      const u=(i-2.5)*.348,n=(j+i+seed)%8
      f.rod(white,u,y+.192,.31,.272,.314,.273)
      f.rod(colors[n],u,y+.227,.31,.276,.103,.275)
      f.rod(0x82858a,u,y+.351,.31,.277,.034,.282)
      ticket(f,u,y-.004,.527,n)
    }
  }
  plaque(f,0,2.352,.204,size,.319,kind?'ЭМАЛИ':'ДЛЯ СТЕН',0x244977)
}
function swatches(f,seed){
  f.box(black,0,1.453,.103,2.164,2.66,.19)
  for(let i=0;i<11;i++)for(let j=0;j<8;j++){
    const c=colors[(j+seed)%8],swatch=i/12
    const tint=Math.round((c>>16)*(1-swatch)+235*swatch)*65536+
      Math.round((c>>8&255)*(1-swatch)+221*swatch)*256+
      Math.round((c&255)*(1-swatch)+212*swatch)
    f.box(tint,(i-5)*.188,.538+j*.246,.203,.179,.231,.019)
  }
  plaque(f,0,2.551,.213,2.135,.267,'КОЛЕРОВКА',0x344263)
  f.block(0,.151,2.176,.321)
}

export function finishes(room){
  const {width:w,depth:d,profile:p}=room
  const paint=p.mode==='paint',bath=p.mode==='bath'
  const floor=room.tenant.type==='flooring',geo=surface(room,'Сантехническая керамика')
  counter(room,paint?'КОЛЕРОВКА И КРАСКИ':bath?'САНТЕХНИКА':floor?'ПОКРЫТИЯ':'КЕРАМИКА И ПЛИТКА')
  const back=-d/2
  for(const s of [-1,1]){
    const x=s*(w/2-1.715),rear=display(room,x,back)
    if(paint)swatches(rear,s+1)
    else if(bath){
      cabinet(rear,1.589)
      for(let i=0;i<5;i++)faucet(rear,.292*(i-2),.925,.269,i%2?steel:ink)
    }else slabs(rear,s+1)
    const n=Math.max(2,Math.floor((d-4.064)/2.462))
    const step=(d-4.064)/n
    for(let i=0;i<n;i++){
      const z=back+1.198+(i+.5)*step
      const f=display(room,s*w/2,z,-s*wall)
      const idx=(s>0?2:1)+p.variation+i
      if(paint)cans(f,idx,i%2)
      else if(floor)plankRack(f,idx)
      else if((bath||s<0)&&i===0)bathScene(f,geo,idx)
      else if(bath&&i===n-1){
        sink(f,geo,idx)
        if(s>0)vanity(room,w/2-.217,z)
      }else slabs(f,idx)
    }
    if(!paint&&!bath){
      if(floor)plankRack(display(room,s*2.463,.618),p.variation)
      else tileStack(room,s*2.718,.446,p.variation)
    }
    if(bath)plant(room.kit,s*(w/2-.61),.012,back+.705,1.034)
    if(bath)room.block(s*(w/2-.61),back+.705,.564,.45)
  }
  if(!paint&&!floor)geo.finish()
}
