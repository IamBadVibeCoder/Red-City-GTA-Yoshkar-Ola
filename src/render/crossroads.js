import {sovetskayaRow69} from './sovetskaya69.js'
import {friendsWall} from './friends68.js'
import {sideDoors67} from './chavayna-lounges67.js'
import {barWindow66} from './bars66.js'
import {retailTile} from './retail.js'
import {entranceFrame} from '../geo/civic-square.js'
import {landingDepth} from '../geo/chavayn.js'
import {roofs} from './district-roofs.js'
import {styleFor,boulevardFront61} from './district.js'
import {side,face,sash} from './academic-base.js'
import {venueWall,flank,caption,doors,pavement,glint} from './venue-parts.js'
import {panel} from './retail-base.js'

const ivory=0xf6edd8,white=0xe7e6de,iron=0x32353a,steel=0x6d7278,lead=0x525a5c
const grey=0x817976,stone=0xb9ad9a,blue=0x354674,red=0xcb1b3e,mahogany=0x743c30,teak=0x8c644d

export function AC(w,x,y,d=.083){
  if(!w.detail)return
  w.box(lead,x,y-.273,d+.177,.767,.074,.413)
  w.box(0xd0cdc1,x,y,d+.208,.739,.502,.331)
  w.rect(0x9e9b90,x-.246,y,d+.376,.118,.41)
  w.ring(0x686966,x+.068,y,d+.379,.207,0,8)
  for(const z of [-1,0,1])w.rect(0xaaa79a,x+.078,y+.092*z,d+.383,.328,.017)
  w.rect(0x394250,x-.253,y+.149,d+.384,.121,.071)
  w.bar(0xdad7ca,[x+.314,y-.196,d+.141],[x+.364,y-.638,d+.017],.023,4)
}

function eaves(w,top,y=0,tone=ivory){
  const u=w.len*.5
  w.box(0x837b70,u,top-.212,-.01,w.len+.02,.101,.224)
  w.box(tone,u,top-.076,.038,w.len+.188,.224,.346)
  w.box(lead,u,top+.035,.124,w.len+.231,.071,.326)
  if(!w.detail)return
  if(w.len>3)w.cylinder(steel,.22,y,.068,.064,top-y-.246,.062,5)
  if(w.len>16)w.cylinder(steel,w.len-.191,y,.068,.072,top-y-.251,.073,5)
}
function blade(w,x,y,depth,width,height,label,c,bg,ink){
  const v=flank(w,x,depth*.5,Math.PI*.5)
  w.box(iron,x,y+.064,depth*.5,.076,.056,depth)
  w.box(c,x,y,depth*.64,width,height,depth*.75)
  const center=depth*.147
  caption(v,center,y,width*.52,depth*.703,height*.943,label,bg,ink)
  caption(flank(v,0,0,Math.PI),-center,y,width*.52,depth*.703,height*.943,label,bg,ink)
}

function glazing(w,l,r,top,tint,base=.32,tile=8){
  if(r<=l+.03)return
  const n=Math.max(1,Math.round((r-l)/1.437)),span=(r-l)/n
  const center=(r+l)/2
  for(let i=0;i<n;i++){
    const u=l+span*(i+.5)
    panel(w,tile+(i%3),u,(base+top)/2,.038,span-.062,top-base,tint,.694)
    if(w.detail)w.rect(white,l+span*i,(base+top)/2,.068,.087,top-base+.037)
  }
  w.rect(white,center,top-.191,.073,r-l,.063)
  w.rect(ivory,center,base,.073,r-l,.089)
}
function bevel(w,l,r,y,rise,col){
  const m=(l+r)*.5
  w.batch.quad(col,w.point(l,y,.193),w.point(m,y+rise,.193),w.point(r,y,.193),w.point(m,y,.193))
  for(const x of [l,r])w.bar(lead,[x,y,.247],[m,y+rise,.247],.049,5)
}
function promo(w,x,y,wid,code){
  // Printed colour blocks, drawn from scratch in the projecting vitrines.
  const tone=[0xc9943d,0xaf4637,0x337055,0x9a3539][code%4]
  w.rect(tone,x,y,.091,wid,1.862)
  w.rect(0xfeebbe,x,y+.526,.104,wid*.627,.107)
  for(const k of [-1,0,1])w.rect(0xe5cc92,x,y-.581+k*.063,.108,wid*.566,.033)
  if(code%2){
    w.ring(0xeee7c6,x,y,.105,wid*.358,0,12)
    w.ring(0xbe7934,x,y,.107,wid*.278,0,12)
    for(const k of [-1,1])w.ring(0xdb9a56,x+k*.086,y+k*.079,.109,wid*.118,0,8)
  }else{
    for(const [h,c] of [[-.152,0xc58244],[-.037,0x725031],[.062,0x648042],[.132,0xe29b49]])
      w.rect(c,x,y+h,.109,wid*.62,.116)
    w.ring(0xf1ba64,x,y+.128,.111,wid*.31,0,8,0,Math.PI,.46)
  }
}
function cityNumber(w,x,y,name,number){
  if(!w.detail)return
  const p=.143
  w.box(blue,x,y,.087,1.558,.476,.064)
  caption(w,x,y,p,1.469,.384,name,'#344571','#f4e8d0')
  caption(w,x+.475,y-.384,p,.592,.331,number,'#344571','#f4e8d0')
}

// The long glass arcade turns the corner of the building. At both ends
// the upper floors resume at their own mapped outlines, several metres in.
function smena(g,b,detail){
  const upper=b.parts.slice(0,2)
  for(const [j,p] of upper.entries()){
    g.use('plain').horizontal(0x77756a,p,9.313)
    for(let i=0;i<p.p.length/2;i++){
      if(j===0&&i===0||j===1&&i===3)continue
      const w=side(g,b,detail,p.p,i),u=w.len*.5
      const high=i===(j===0?9:0)||j===0&&i===8
      face(w,0xe9e9e2,u,6.192,0,w.len+.048,6.231,3,.813)
      eaves(w,9.3,3.11)
      const n=Math.max(1,Math.round(w.len/(high?2.492:3.021))),s=w.len/n
      for(let k=0;k<n;k++){
        if(k%9===6&&high)continue
        const x=s*(k+.5)
        for(let row=0;row<2;row++){
          const y=4.625+row*2.886
          sash(w,x,y,.019,Math.min(s-.473,1.362),1.713,k+row+i,0xaab5c2,true)
          if(high&&detail){
            w.rect(0xc9ceca,x,y-.866,.087,1.457,.093)
            w.rect(0xf6f5eb,x,y+.821,.074,1.326,.054)
            if(!row&&k%6===4)w.rect(0xa6a7a4,x,y+.131,.081,1.299,1.326)
            if(!row&&(k%4===1||k%7===5))AC(w,x+1.106,y+.066)
            if(k%9===3&&row)AC(w,x+.995,y-.593)
          }
        }
      }
      if(high&&detail){
        w.rect(0xb7b9b1,u,3.244,.018,w.len,.153)
        w.box(0x626765,u,3.426,.037,w.len,.046,.069)
      }
    }
  }
  g.use('plain').horizontal(0x72787a,b.parts[2],3.103)
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),u=w.len*.5
    face(w,0xcfcac0,u,1.52,0,w.len+.027,3.189,3,.788)
    w.rect(0x6f6661,u,.187,.021,w.len,.422)
    if(i===11||i===10){
      w.box(steel,u,3.08,.111,w.len+.147,.097,.475)
      w.box(white,u,2.963,.082,w.len+.13,.158,.337)
      w.rect(white,u,2.594,.028,w.len,.688)
      if(i===11)arcade(w,b.service55)
      else bakerySide(w)
      continue
    }
    if(b.friends68&&i===1){
      friendsWall(w,i)
      continue
    }
    if(i===0&&b.sovetskaya69)sovetskayaRow69(w,glazing)
    const n=Math.floor(w.len/3.2)
    const dining=i===0||i===5?heading(w,b).filter(({d})=>d.tenants.some(t=>t.source==='dining41')):[]
    for(let j=0;j<n;j++){
      const x=w.len*(j+.5)/n
      if(!(b.friends68&&i===0&&(b.sovetskaya69||x>18.881))&&!dining.some(a=>Math.abs(a.u-x)<1.894))sash(w,x,1.667,.041,1.66,1.741,i+j,0x929e9d,true)
    }
    for(const shop of dining)storefront(w,shop)
    if(i===0){
      if(b.friends68)friendsWall(w,i)
      cityNumber(w,b.sovetskaya69?14.714:1.678,b.sovetskaya69?2.825:2.424,'УЛИЦА СОВЕТСКАЯ','120')
      pavement(w,0,2.184,w.len,2.184,4.389,0xd1c4ad,-.007)
    }
  }
}
function bakerySide(w){
  if(w.b.boulevard67&&sideDoors67(w,glazing,promo,blade))return
  const end=w.len
  glazing(w,end-16.474,end-.015,2.479,0xccaba2,.429)
  if(w.detail){
    for(let j=0;j<3;j++)promo(w,end-14.461+j*.916,1.458,.858,j)
    caption(w,end-2.461,2.849,.258,4.171,.468,'ПЫШКИ','#ddd9d2','#9c4553')
    blade(w,end-16.64,2.81,.996,.181,.732,'БУРГЕРЫ',red,'#b52730','#fff1d2')
  }
  for(let i=0;i<4;i++)sash(w,2.817+i*3.661,1.574,.052,2.873,1.86,i,0x919598,true)
  pavement(w,0,1.123,end,1.123,2.345,0xbfb3a7,-.008)
}
// The red fanlight belongs to the public stair door east of the retail corner.
function smenaCanopy(w,u){
  const red=0x9c202c
  w.box(lead,u,2.351,.276,1.976,.058,.517)
  w.ring(lead,u,2.372,.529,.971,0,20,0,Math.PI,.795)
  w.ring(red,u,2.374,.536,.932,0,20,0,Math.PI,.761)
  w.rect(0xece7df,u,.315,.142,1.62,.451)
  w.rect(red,u-.408,1.354,.138,.706,1.522)
  if(!w.detail)return
  caption(w,u,2.771,.556,1.173,.243,'Дом Быта','#9c202c','#fff0e4')
  caption(w,u,2.523,.556,1.228,.209,'«Смена»','#9c202c','#fff0e4')
  for(const [a,t] of ['08 — 20','ЕЖЕДНЕВНО'].entries())
    caption(w,u-.408,1.723-a*.172,.156,.584,.119,t,'#a12430','#fff0e4')
  w.box(white,u+1.346,1.547,.123,.557,1.567,.107)
  for(const [j,glyph] of [...'ФОТО'].entries())
    caption(w,u+1.346,2.093-j*.365,.184,.441,.358,glyph,'#f1ede0','#a12430')
  w.box(lead,u-1.383,1.514,.116,.681,1.245,.107)
  for(const [i,t] of ['ЗАТОЧКА','РЕМОНТ','ЧАСЫ','КЛЮЧИ'].entries())
    caption(w,u-1.383,1.958-i*.295,.183,.652,.218,t,'#ebc35e','#312f2d')
}
function arcade(w,service){
  const shops=[
    [0,5.037,2.835,'ПЫШКИ ИЗ ПИТЕРА','#953a44','#fff4da',0xc29e99],
    [5.037,10.692,7.658,'ШАУРМА 12','#8d3130','#fdead5',0xc6b29a],
    [10.692,16.387,14.141,'САБДЖОЙ','#156641','#ffedaa',0xc3b389],
    [16.387,22.633,19.584,w.b.sovetskaya69?'ВХОД':service?'ЯБЛОКО':'ДОМ БЫТА  «СМЕНА»','#4c4146','#f5e5cd',0xb7ada0],
    [22.633,33.075,null,'Тортуга','#60403b','#fae2ad',0xa47f65],
    [33.075,41.163,null,'Marina Ralovetss','#906169','#fff5e0',0x9d8b8b],
    [41.163,49.994,null,'билайн','#f5c329','#211d22',0xe8c785],
    [49.994,55.375,null,'Рай','#294770','#dfedf1',0x9eacb8],
    ...(service?[
      [55.375,58.948,null,'','#2c4962','#e1e3df',0x667693],
      [58.948,62.957,60.89,'','#ead8cb','#eee',0xbca7a1],
      [62.957,71.614,null,w.b.friends68?'':'ЛАГУНА','#e3ded9','#875547',0xb9a695]
    ]:[[55.375,71.614,null,'','#e3ded9','#666662',0x91989f]]),
    [71.614,w.len,null,w.b.sovetskaya69?'ХЛЕБНИЦА':'Хлебница','#b04b2b','#ffddbf',0xb99173]
  ]
  for(const [i,[l,r,d,sign,bg,ink,tint]] of shops.entries()){
    const x=(l+r)*.5,width=r-l
    if(w.b.bar66&&service&&barWindow66(w,i,glazing))continue
    if(d==null)glazing(w,l+.022,r-.019,2.488,tint,.417,16+(i%5))
    else{
      const hall=service&&d===60.89,half=hall?.816:i===3?.917:.631
      glazing(w,l+.024,d-half-.04,2.414,tint,.407)
      glazing(w,d+half+.04,r-.02,2.414,tint,.407)
      doors(w,d,.043,.071,half*2,2.311,i===3?lead:ivory,0xd2c7af,i===3||hall?2:1)
      if(hall)smenaCanopy(w,d)
      w.box(grey,d,.033,.128,2*half+.257,.081,.311)
      w.box(lead,d,2.371,.077,2*half+.212,.095,.173)
    }
    w.box(white,r-.057,1.347,.065,.146,2.681,.147)
    if(!w.detail)continue
    if(sign)caption(w,x,2.686,.224,Math.min(width-.058,Math.max(3.21,sign.length*.35)),.459,sign,bg,ink)
    if(i<3)w.box(i===2?0x70342f:0x8c4545,x,2.933,.123,width,.134,.378)
    if(i===3&&!w.b.sovetskaya69)bevel(w,16.458,22.109,3.106,.565,0xc39086)
    if(i===6){
      for(let j=0;j<3;j++)w.rect(j===1?0x151617:0xebba28,l+1.418,.87+j*.333,.092,2.234,.324)
    }
    if(i===0||i===1||i===2)promo(w,l+.792,1.426,1.02,i)
    if(i>3)w.box(lead,r-.464,1.56,.116,.05,3.138,.061)
  }
  if(w.detail){
    for(let j=0;j<6;j++)w.box(white,1.224+12.085*j,3.051,.174,.519,.124,.188)
    cityNumber(w,w.len-1.024,2.484,'БУЛЬВАР ЧАВАЙНА','36')
  }
  pavement(w,-.093,1.314,w.len+.127,1.314,2.771,0xd1bca7,-.005)
}

function ledge(w,x,y,d,glazed=false,wood=false){
  const width=2.276
  w.box(0xb9b4a7,x,y-.067,d+.491,width,.157,1.091)
  w.box(lead,x,y-.136,d+.489,width+.095,.041,1.124)
  w.box(wood?0x936453:0xbdb9ad,x,y+.456,d+1.013,width,.939,.114)
  for(const k of [-1,1])w.box(wood?0x795141:0x9a958c,x+k*1.087,y+.456,d+.491,.094,.931,1.05)
  w.box(iron,x,y+.971,d+1.024,width+.04,.063,.149)
  if(w.detail){
    for(let i=0;i<8;i++){
      if(wood)w.rect(0x714734,x+(i-3.5)*.274,y+.454,d+1.072,.022,.887)
      else w.rect(0x8c867c,x,y+.487+(i-3.5)*.118,d+1.072,width,.017)
    }
    for(const k of [-1,1]){
      w.bar(0x9a968c,[x+k*.628,y-.048,d+1.004],[x+k*.628,y-.371,d+.046],.034,4)
      w.box(iron,x+k*1.093,y+.936,d+.48,.039,.049,1.092)
    }
  }
  if(glazed){
    for(const k of [-1,1]){
      const v=flank(w,x+k*1.131,d+.499,-k*Math.PI*.5)
      glint(v,0,y+1.704,0,1.044,1.462,0x697b7e)
      w.box(white,x+k*1.097,y+1.707,d+1.037,.063,1.502,.092)
    }
    panel(w,11,x,y+1.704,d+1.048,width,1.449,0x94a2a3)
    if(w.detail)for(const k of [-1,0,1])w.rect(white,x+k*.547,y+1.69,d+1.069,.043,1.44)
    w.box(white,x,y+2.442,d+.466,width+.053,.117,1.121)
  }
}

// The arch is a continuous reveal rather than a square window with a
// semicircular sign superimposed. Keep its relief at medium distance.
function arched(w,u,tint,main,shop=false){
  const r=1.154,y=2.117
  w.arch(0xb5b0a7,u,.037,.026,2.597,3.407)
  w.arch(iron,u,.055,.059,r*2,3.269)
  const uv=retailTile(12),n=w.detail?11:7
  const p=a=>w.point(u+Math.cos(a)*(r-.062),y+Math.sin(a)*(r-.062),.076)
  const glassUV=a=>[uv[0]+(uv[2]-uv[0])*(.5+.499*Math.cos(a)),uv[1]+(uv[5]-uv[1])*(.529+.469*Math.sin(a))]
  for(let i=0;i<n;i++){
    const a=i*Math.PI/n,b=(i+1)*Math.PI/n
    w.retail.quad(tint,p(a),p(b),w.point(u+(r-.062)*Math.cos(b),y,.076),w.point(u+(r-.062)*Math.cos(a),y,.076),
      [...glassUV(a),...glassUV(b),glassUV(b)[0],uv[1]+.065,glassUV(a)[0],uv[1]+.065])
  }
  panel(w,12,u,1.078,.081,2.207,1.995,tint)
  w.rect(iron,u,2.071,.098,2.284,.065)
  if(main){
    doors(w,u,.04,.113,2.136,2.008,0xe2e1d8,0xc0caca)
  }else if(shop&&w.detail){
    w.rect(0xddd8c9,u,.287,.097,2.101,.306)
    w.rect(0x6a483d,u,.592,.105,1.103,.199)
    for(const k of [-1,0,1]){
      const x=u+k*.363
      w.rect(0xa18562,x,.788,.112,.287,.191)
      w.ring(0xffde9d,x,.839,.119,.074,.052,9)
    }
    glint(w,u,1.393,.136,1.134,.779,0x93a2a2)
    if(!main){
      w.rect(0x9c202a,u,1.391,.158,.91,.581)
      caption(w,u,1.393,.162,.883,.219,'585','#982129','#faeed1')
    }
  }
  if(w.detail){
    w.ring(ivory,u,y,.094,r+.185,r+.097,14,0,Math.PI)
    w.ring(white,u,y,.129,r+.067,r+.019,14,0,Math.PI)
    for(const k of [-1,1]){
      w.box(white,u+k*1.247,y*.5,.054,.121,y,.161)
      w.rect(0x99928a,u+k*1.341,y*.5,.047,.034,y)
    }
  }else w.ring(white,u,y,.106,r+.175,r+.021,9,0,Math.PI)
}
function jewellery(w,record){
  const u=record.u
  face(w,0xfffcf4,w.len*.5,2.082,.012,w.len,4.228,3,.947)
  w.rect(0x383a40,w.len*.5,.196,.029,w.len,.439)
  for(let i=-5;i<=1;i++)arched(w,u+i*3.627,i< -1?0x90a5a7:0xd9e1d4,i===0,Math.abs(i)===1)
  if(w.detail){
    // Relief over three adjacent arched bays, side blade and address.
    w.rect(red,u,3.841,.134,4.58,.388)
    caption(w,u-1.772,3.839,.157,1.091,.45,'585','#fff9ec','#c72543')
    caption(w,u+.722,3.839,.157,3.148,.45,'ЗОЛОТОЙ','#fff9ec','#c72543')
    w.ring(0xe4ae2c,u-1.026,3.837,.181,.172,0,12)
    w.ring(0xffe725,u-1.026,3.837,.188,.148,0,12)
    for(const k of [-1,1])w.rect(0x7d361c,u-1.026,3.83,.198,k>0?.134:.029,k>0?.03:.237)
    caption(w,u-4.324,3.856,.13,3.883,.247,'ювелирный гипермаркет','#fcf8f2','#c72543')
    caption(w,u+3.759,3.856,.13,2.508,.251,'ломбард','#fcf8f2','#c72543')
    blade(w,u-5.351,3.219,1.076,.181,.592,'585',red,'#941525','#fff5d5')
    cityNumber(w,u+6.196,3.65,'УЛИЦА СОВЕТСКАЯ','128')
    w.rect(0x846147,u+5.324,1.671,.044,.517,.338)
    w.rect(0xc8bc99,u+5.324,1.679,.047,.016,.312)
    w.ring(0xfff0cc,u+5.125,1.752,.053,.041,0,6)
  }
  // The neighbouring bays beyond the display have their own lintels.
  for(let i=0;i<5;i++)sash(w,32.815+3.376*i,1.976,.037,1.524,1.716,3+i,0xaab8bc)
  pavement(w,-.619,4.317,w.len+.632,4.317,8.903,0xd7d1c5,-.004)
}

function sushi(w,record){
  const d=record.d,v=venueWall(w.g,w.b,w.detail,entranceFrame(d))
  const {height:h,count,start,depth}=d.stairs
  const side=landingDepth,span=(depth-start)/count
  v.box(0x633f35,0,h*.5-.043,side*.5,start*2,h+.096,side)
  v.box(0x917463,0,h-.039,side*.5,start*2,.087,side)
  face(v,0xb67c63,0,h*.492,side+.001,start*2,h+.029,0,.574)
  for(const k of [-1,1]){
    for(let j=0;j<count;j++){
      const x=(start+(j+.5)*span)*k,y=h*(1-j/count)
      v.box(0x75463b,x,y*.5-.036,side*.5,span+.016,y+.072,side)
      v.box(0x9d8b7b,x,y-.033,side*.5,span+.028,.08,side+.025)
      if(w.detail)face(v,0xb87365,x,y*.478,side+.007,span,y-.052,0,.617)
    }
    v.box(iron,k*1.243,h+1.236,2.526,.087,2.504,.086)
    for(const y of [.51,.917])v.bar(iron,[k*start,h+y,side],[k*depth,y,side],.024,5)
    v.cylinder(iron,k*depth,.008,side,.031,.94,.034,5)
    v.box(iron,k*start,h+.451,side,.054,.931,.053)
  }
  for(const y of [.513,.921])v.box(iron,0,h+y,side,2*start,.044,.049)
  doors(v,0,h,.055,1.172,2.263,white,0x9fa7a7,1)
  v.box(0x3e3135,0,3.832,1.35,3.032,.714,2.705)
  v.rect(0xba2a25,-.755,3.838,2.707,1.514,.706)
  v.ring(0xbe3432,0,3.831,2.712,.303,0,16)
  v.ring(0x231f28,0,3.831,2.717,.298,0,10,Math.PI*.52,Math.PI*1.52)
  v.ring(0x231f28,0,3.966,2.72,.153,0,9)
  v.ring(0xba3030,0,3.701,2.721,.155,0,9)
  if(w.detail){
    for(const k of [-1,1]){
      v.ring(k<0?0xc12922:0x28282d,0,3.831+k*.141,2.727,.046,0,8)
      caption(v,k*.881,3.868,2.721,.883,.365,k>0?'ЯН':'ИНЬ',k>0?'#382a2e':'#bf3731','#ffffef')
      const a=flank(v,k*1.522,1.356,-k*Math.PI/2)
      caption(a,0,3.831,.024,2.562,.493,'СУШИ-БАР','#a92a2a','#fff3d4')
      panel(v,18,k*1.024,2.178,.079,.651,2.261,0xb68b79)
    }
    caption(v,0,h+.467,side+.059,2.407,.64,'СУШИ-БАР  ИНЬ-ЯН','#392828','#fff3c9')
  }
}
const storefronts={
  372:[0x702d2d,'#762d2d','#ffe9b0',3.964,'МАРРАКЕШ'],
  373:[0xa32737,'#a22334','#ffdf9a',4.388,'585 GOLD'],
  374:[0x6a4832,'#633f2c','#f9dc9d',4.522,'КОФЕЙНЯ № 5'],
  375:[0x693023,'#743829','#ffeed6',4.217,'ГОСУДАРЕВЫ ПЕКАРНИ'],
  446:[0x454239,'#514538','#ffdd8e',4.087,'deep deep'],
  447:[0x9f3535,'#aa3531','#fff3de',3.553,'Красное&Белое'],
  448:[0x3979ad,'#2f75b8','#faf7e9',5.827,'САМОЛЕТ ПЛЮС'],
  1100:[0x384556,'#424d60','#f4e3c9',3.174,'АУДИТ-ЦЕНТР'],
  7463:[0x28586f,'#28586f','#fcefd7',4.819,'Банк Йошкар-Ола']
}

function heading(w,b){
  const out=[]
  for(const d of b.doors){
    const p=d.porch||d
    if(p.nx*w.edge.nx+p.nz*w.edge.nz<.92)continue
    const u=(p.x-w.x)*w.cos+(p.z-w.z)*w.sin
    if(u<0||u>w.len||Math.abs((p.x-w.x)*w.sin-(p.z-w.z)*w.cos)>.343)continue
    out.push({u,d})
  }
  return out
}

function storefront(w,{u,d}){
  const place=d.tenants[0]
  const newShop=place?.source==='dining41'&&(place.name==='Yoma Izakaya'?
    [0x312c29,'#28241e','#ffe6bc',3.643,'Yoma Izakaya']:
    [0xd8c6b7,'#e1d3c4','#73352a',4.018,'Гастропаб ФрендЫ'])
  const [trim,bg,ink,width,label]=storefronts[d.id]||newShop||[iron,'#39444f','#ffecc7',3.5,place?.name]
  const wide=[373,7463,448].includes(d.id),s=wide?2.16:1.55
  w.box(lead,u,1.256,.057,s+.227,2.52,.144)
  doors(w,u,.122,.136,s,2.31,trim,0xaab5b5,wide?2:1)
  if(newShop&&place.name==='Yoma Izakaya'){
    // Narrow red entrance surround, set within the existing arcade bay.
    const vermilion=0xa11b14
    for(const a of [-1,1]){
      w.box(vermilion,u+a*.939,1.309,.149,.136,2.442,.178)
      if(w.detail)for(let j=0;j<20;j++){
        const x=u+a*(1.027+.062*Math.cos(j))
        w.ring(j%3?vermilion:0xd43a28,x,2.433-j*.113,.247,.097,0,6)
      }
    }
    w.box(vermilion,u,2.467,.201,2.248,.092,.427)
  }
  w.box(grey,u,.053,.274,s+.497,.136,.572)
  w.box(trim,u,2.791,.271,width,.538,.627)
  if(d.id===375||d.id===446||d.id===374){
    const awning=d.id===375?0x9c5b40:0x65634f
    w.batch.quad(awning,w.point(u-width*.5,2.54,.859),w.point(u+width*.5,2.54,.859),
      w.point(u+width*.5,3.051,.174),w.point(u-width*.5,3.051,.174))
    w.box(awning,u,2.511,.859,width,.179,.046)
    if(w.detail){
      for(const k of [-1,1])w.bar(iron,[u+k*width*.429,2.518,.023],[u+k*width*.429,2.518,.847],.037,4)
      caption(w,u,2.899,.664,width-.043,.488,label,bg,ink)
    }
  }else if(w.detail)caption(w,u,2.779,.589,width-.065,.498,label,bg,ink)
  if(w.detail){
    w.rect(iron,u+s*.5+.383,1.563,.065,.431,.673)
    w.rect(0xe4d8c8,u+s*.5+.383,1.563,.071,.386,.544)
    for(let i=0;i<4;i++)w.rect(0x5c5148,u+s*.5+.383,1.698-i*.077,.077,.22,.022)
    pavement(w,u,.23,u,2.336,s+.796,0xd4cbbc,.003)
  }
}

function cornerTrade(w,b,records,primary,i){
  for(const r of records)if(!r.d.extra)storefront(w,r)
  if(primary){
    const width=b.id===719?4.577:b.id===7911?5.967:b.id===831&&i===4?5.691:2.311
    pavement(w,-.12,width*.5,w.len+.064,width*.5,width,0xd3c5b1,-.005)
  }
}

function apartments(g,b,detail){
  const wide=b.id===693
  const p=styleFor(b)
  roofs(g,b,p,detail)
  const tint=p.tint
  for(let i=0;i<b.p.length/2;i++){
    // The bakery and the bank share the diagonal party wall.
    if(b.id===721&&i===2||b.id===7911&&i===3)continue
    const w=side(g,b,detail,b.p,i),u=w.len*.5
    const records=heading(w,b)
    const shop=records.find(r=>r.d.id===341),yin=records.find(r=>r.d.id===340)
    const primary=wide&&i>=4&&i<=5||b.id===719&&i===4||b.id===721&&i===3||
      b.id===7911&&i===2||b.id===831&&[3,4].includes(i)||b.id===830&&i===3
    if(primary&&b.suburbHome==='chavayna61'&&boulevardFront61(g,b,i,detail)){
      cornerTrade(w,b,records,primary,i)
      continue
    }
    face(w,tint,u,4.889,0,w.len+.02,10.031,3,.841)
    w.rect(0x816756,u,.289,.007,w.len,.623)
    if(primary){
      const cornice=wide?4.143:3.353
      w.rect(0xdac6ac,u,cornice,.009,w.len,.228)
      w.box(ivory,u,cornice+.077,.052,w.len+.031,.108,.216)
      if(!shop)w.rect(0xbeb9ac,u,.584,.023,w.len,.067)
    }
    const n=Math.max(1,Math.floor(w.len/(primary?2.813:2.983))),dx=w.len/n
    if(dx>1.977){
      for(let j=0;j<n;j++){
        const x=(j+.5)*dx
        if(!shop&&!records.some(r=>Math.abs(x-r.u)<2.091)){
          if(b.id===719&&i===4)arched(w,x,0x9cacac,false)
          else sash(w,x,primary?1.964:1.781,.037,primary?1.673:1.432,primary?1.808:1.563,
            i+j,0x9eabae,true)
        }
        for(const y of [wide?5.328:4.794,8.231]){
          if(yin&&Math.abs(x-yin.u)<1.747&&y<6)continue
          const bay=primary&&j%5===1&&(!yin||Math.abs(x-yin.u)>3.945)
          const light=(b.id+j)%7===3?0xd4b088:0x9facb3
          const glass=(j+b.id)%4===2||wide&&j%3===0
          sash(w,x,y,.026,bay?1.718:1.379,bay?1.885:1.641,j+i+Math.floor(y),light,true)
          if(bay)ledge(w,x,y-.893,.094,glass,false)
          if(detail&&primary&&!bay&&j%3===0&&y<6&&x>1.702)AC(w,x-1.159,y+.173)
          if(detail&&primary&&j%4===0)w.rect(0xfaf1d5,x,y-.864,.074,1.656,.104)
        }
      }
    }
    eaves(w,b.h,0)
    if(primary&&detail){
      for(let i=0;i<w.len-1;i+=1.271)w.box(0xd7ccad,.635+i,b.h-.246,.084,.162,.209,.198)
    }
    if(shop)jewellery(w,shop)
    else if(yin){
      sushi(w,yin)
      sash(w,yin.u,5.323,.033,1.97,1.924,7,0xaeb8c2,true)
      ledge(w,yin.u,4.357,.048,false,true)
      pavement(w,-.126,2.331,w.len+.117,2.331,4.819,0xd1c7b5,-.003)
    }else{
      cornerTrade(w,b,records,primary,i)
    }
  }
}

export function cornerBuildings(g,b,detail){
  if(b.id===29876&&b.parts?.length===3)return smena(g,b,detail)
  apartments(g,b,detail)
}
