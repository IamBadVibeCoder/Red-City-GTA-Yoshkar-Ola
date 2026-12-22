import {caption,doors,steps,venueWall} from './venue-parts.js'
import {panel} from './retail-base.js'
import {tileUV} from './district-textures.js'
import {residenceSeed} from './home-lights.js'

const white=0xe6e1d7,ink=0x323336,steel=0x717271,yellow=0xf5c518
const all=[-1,1]
function skin(w,c,x,y,v,width,h,tile=1,j=0){
  const l=x-width/2,r=x+width/2,b=y-h/2,t=y+h/2
  w.g.use('district').quad(c,w.point(l,b,v),w.point(r,b,v),w.point(r,t,v),w.point(l,t,v),tileUV(tile,j),.874)
}
export function texture(w,L,H,c,tile=1){
  const n=Math.max(1,Math.round(L/3.764)),m=Math.max(1,Math.round(H/3.234))
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)skin(w,c,(i+.5)*L/n,(j+.5)*H/m,.015,L/n,H/m,tile)
}
export function glazing(w,x,y,v,width,h,n=2,border=ink,tint=0xb8c3c4,tile=8){
  w.rect(border,x,y,v,width+.096,h+.109)
  panel(w,tile,x,y,v+.014,width,h,tint)
  if(!w.detail)return
  for(let i=1;i<n;i++)w.rect(border,x+width*(i/n-.5),y,v+.024,.052,h)
  w.rect(border,x,y+h*.257,v+.026,width,.061)
  w.box(border,x,y-h/2-.039,v+.037,width+.12,.072,.118)
}
function clear(w,x,width){
  for(const d of w.b.doors){
    const u=d.x-w.x,v=d.z-w.z
    if(Math.abs(v*w.cos-u*w.sin)<.25&&Math.abs(u*w.cos+v*w.sin-x)<width/2+1.273)return false
  }
  return true
}

function bird(w,x,y,v,scale){
  w.ring(ink,x,y,v,scale,0,12,0,Math.PI*2,.743)
  w.ring(ink,x+.52*scale,y+.472*scale,v+.003,.685*scale)
  w.ring(yellow,x+.627*scale,y+.48*scale,v+.008,.343*scale)
  w.ring(ink,x+.695*scale,y+.48*scale,v+.012,.226*scale)
  w.rect(ink,x+scale*1.155,y+.345*scale,v+.005,.356*scale,.194*scale)
}
function discounter(w,L,H,i){
  texture(w,L,H,0xc9794b,3)
  w.rect(0x5c5752,L/2,.205,.023,L,.414)
  w.box(0x584b41,L/2,H-.045,.069,L,.093,.173)
  if(w.detail)for(let y=.585;y<H;y+=.273)w.rect(0x8c4f34,L/2,y,.032,L,.018)
  if(i!==3)return
  const n=14,step=L/n
  w.box(ink,L/2,2.77,.359,L,.142,.758)
  for(let j=0;j<n;j++){
    const u=step*(j+.5)
    if(!clear(w,u,step-.374))continue
    glazing(w,u,1.596,.064,step-.375,2.101,3,ink,0xbcc0ba,8+j%6)
    if(u<9.5||u>30.5||!w.detail)continue
    for(let k=0;k<4;k++){
      const radius=[.145,.241,.156,.286][(j+k)%4]
      const x=u+((k*.731+j*.367)%1-.5)*2.019,y=.94+1.369*((k*.187+j*.519)%1)
      if((j+k)%3!==0)w.ring(yellow,x,y,.117,radius)
      else bird(w,x,y,.122,radius*.814)
    }
  }
}

function plios(w,L,H,i){
  const shop=i===5||i===0
  texture(w,L,H,0xebca91,3)
  w.rect(0x4a4b4d,L/2,.126,.041,L,.253)
  w.rect(0x47474a,L/2,H-.337,.047,L,.682)
  w.box(0x383937,L/2,3.319,.099,L,.778,.246)
  if(!shop)return
  w.box(0x333333,L/2,2.935,.51,L,.105,1.034)
  const n=Math.max(1,Math.round(L/4.133)),step=L/n
  for(let j=0;j<n;j++){
    const u=step*(j+.5)
    if(clear(w,u,step-.469))glazing(w,u,1.561,.067,step-.463,2.556,3,ink,0xa9bbc0,10+j%4)
    if(j&&j<n-1)glazing(w,u,4.983,.082,step-.202,2.242,3,ink,0x899eaa,8+j%6)
    else{
      w.rect(0xc15a32,u,4.97,.048,step,2.484)
      if(w.detail)for(let y=3.97;y<6.12;y+=.233)w.rect(0x974124,u,y,.064,step,.019)
    }
    if(w.detail)w.rect(ink,step*j,4.972,.102,.127,2.491)
  }
  if(i===5)caption(w,L-6.758,6.432,.107,3.108,.515,'ПЛЁС','#44474a','#fff6eb')
}

// The sloping upper wings belong to the five-storey residential block.
// This projecting arcade only carries an overhang and its fascia.
function lowArcade74(w,L,H,i){
  const front=i===4||i===5||i===6
  texture(w,L,H,0x997368,1)
  w.rect(0x706059,L/2,.174,.031,L,.354)
  if(!front)return
  const red=i!==4
  const uprights=i===4?[.41,5.437,10.81,16.33,21.765,23.118,26.618,33.42,39.17,44.88,50.43,56.83]:
    i===6?[.377,5.76,11.021,15.139,23.824,28.44,34.376,40.46]:[.468,L-.468]
  w.box(0xc0b1a3,L/2,2.833,.437,L,.11,.899)
  w.box(red?0xab2927:0x83716b,L/2,3.257,.838,L,.849,.157)
  w.rect(0x543837,L/2,2.737,.124,L,.117)
  w.rect(0x705952,L/2,.137,.141,L,.31)
  w.box(0xb7b0a7,L/2,H-.055,.373,L,.105,1.197)
  for(const [j,x]of uprights.entries()){
    if(!clear(w,x,.592))continue
    const width=j%3===0?.563:.454
    w.box(0x79675e,x,1.409,.158,width,2.819,.314)
    w.rect(0x897972,x,1.423,.321,width-.127,2.589)
    if(!w.detail)continue
    w.box(0x594f47,x,.108,.158,width+.074,.207,.324)
    w.box(0xad9d90,x,2.789,.182,width+.102,.079,.35)
    if(j%2===1){
      w.box(0x383531,x,3.451,.946,.119,.133,.067)
      w.rect(0xddd4af,x,3.446,.985,.083,.073)
    }
  }
  for(let j=1;j<uprights.length;j++){
    const u=(uprights[j]+uprights[j-1])*.5,span=uprights[j]-uprights[j-1]
    if(span>3.105&&clear(w,u,Math.min(span-.45,3.92))&&
      (i!==6||Math.abs(u-19.5)>5.7)){
      const west=i===4&&u>40
      glazing(w,u,west?1.415:1.518,.14,west?1.914:2.273,west?1.294:1.51,3,
        west?0x776a5d:white,0xa7a29a,10+j%3)
    }
    if(!w.detail)continue
    if(!red&&span>3.2){
      w.box(0xcaaf90,u,2.758,.477,.539,.061,.159)
      w.rect(0xa19788,u,3.239,.924,.025,.805)
    }
  }
  if(red&&w.detail){
    const n=Math.floor(L/1.683)
    for(let j=0;j<n;j++){
      const x=(j+.5)*L/n
      if(i===6&&Math.abs(x-19.5)<2.861)continue
      w.ring(0xc24a45,x,3.257,.922,.314,.204,14)
      w.ring(0xc24a45,x+.536,3.378,.923,.172,.12,14)
    }
  }
  if(i===4){
    // Recesses flanking the glazed cookshop door and the dark Ozon lintel.
    w.rect(0x44332f,27.761,1.467,.139,1.877,2.446)
    w.rect(0x55413b,27.722,1.305,.146,1.473,2.193)
    if(!w.detail)return
    w.rect(0x9c4344,24.835,2.473,.185,1.724,.164)
    for(const dir of [-1,1]){
      w.box(0x60534b,24.889+dir*1.263,1.354,.123,.119,2.596,.216)
      w.box(0x493834,36.98+dir*1.069,1.354,.124,.119,2.584,.215)
    }
  }
}

function gallery(w,L,H,i){
  if(w.b.arcade74)return lowArcade74(w,L,H,i)
  const front=i===4||i===5||i===6
  texture(w,L,H,0xb5928a,2)
  w.rect(0x78615d,L/2,.174,.031,L,.354)
  if(!front)return
  const n=Math.round(L/5.657),step=L/n
  const red=i!==4
  // The concrete portal spans several tenants. The front shop doors are
  // on the mesh line. The overhanging fascia stops short of the pavement.
  w.box(0xbab5a8,L/2,2.853,.437,L,.105,.899)
  w.box(red?0xb53337:0x81716b,L/2,3.237,.838,L,.831,.157)
  for(let j=0;j<n;j++){
    const x=(j+.5)*step
    if(clear(w,x,i===6?8.21:2.28))glazing(w,x,1.613,.052,2.183,1.378,3,white,0xa8babc,10+j%3)
    if(clear(w,j*step,.331))w.box(0x786966,j*step,1.417,.141,.327,2.835,.304)
    if(red&&w.detail){
      w.ring(0xc44849,x,3.257,.922,.314,.204,14)
      w.ring(0xc44849,x+.513,3.368,.923,.185,.127,14)
    }
    const u=x
    skin(w,0xe4c082,u,5.233,.039,step,H-3.661,3)
    w.rect(0xc26550,u,4.197,.05,step,.39)
    w.rect(0xc26550,j*step+.117,5.236,.05,.234,H-3.661)
    skin(w,0xdfdfda,u,5.349,.081,step-.764,1.651,32+j%5,residenceSeed(w.b.id,i,j,1))
  }
}

function villageHall(w,L,H){
  texture(w,L,H,0xe2dfcf,1)
  w.rect(0x694339,L/2,.286,.041,L,.578)
  const unit=(L-.97)/3.2
  for(let i=0;i<3;i++){
    const u=L-1.08-(i+.5)*unit
    w.rect(0xcd7e68,u,H*.474,.049,unit-.534,H*.864)
    w.rect(0xe5e1d5,u,H*.729,.061,unit-1.495,H*.282)
    if(w.detail)for(let j=0;j<8;j++)
      w.rect(0xc8bcad,u,H*.62+j*.323,.072,unit-1.496,.019)
  }
  if(w.detail)for(let y=.823;y<H;y+=.503)
    w.rect(0x908176,L/2,y,.053,L,.012)
  w.box(0xd0cec2,L/2,H-.416,.073,L,.723,.158)
}

function semyonovka(w,L,H,bakery){
  const warm=bakery?0xd9cdb7:0xd9cab7
  texture(w,L,H,warm,bakery?1:2)
  w.rect(bakery?0x767d82:0x696b6b,L/2,.318,.041,L,.641)
  if(bakery)w.rect(0xac573e,L/2,1.228,.046,L,1.23)
  else{
    w.box(0xbdb6a4,L/2,3.571,.109,L,.577,.269)
    w.box(0x9d988a,L/2,H-.167,.085,L,.32,.184)
    for(let x=1.026;x<L-.27;x+=5.317)w.box(0xc3b7aa,x,H*.49,.084,.331,H*.98,.227)
  }
  const n=Math.floor(L/(bakery?3.868:5)),step=L/n
  for(let j=0;j<n;j++){
    const u=step*(j+.5)
    if(clear(w,u,step*.714))glazing(w,u,2.162,.097,step*.662,1.167,3,white,0xa6b2b4,9+j%4)
    if(H>5.395)glazing(w,u,5.037,.078,step*.82,1.968,4,0xcdd2cf,0x889ba8,11+j%3)
  }
}

function northShops(w,L,H){
  const c=0xcfbfa8,frame=0x9e9d8d
  texture(w,L,H,c,2)
  w.box(frame,L/2,.424,.137,L,.842,.253)
  w.box(0x9d8e78,L/2,4.14,.11,L,.234,.214)
  const n=7,span=L/n
  for(let i=0;i<n;i++){
    const u=(i+.5)*span
    w.box(0xb7ae9e,i*span+.094,2.388,.148,.246,3.951,.276)
    if(i<2)continue
    glazing(w,u,2.212,.117,span-.278,2.612,4,0xcacbc1,0x829497,11+i%2)
    w.rect(0x599a56,u,1.314,.165,span-.262,.533)
    w.rect(0x5ca059,u,3.716,.163,span-.262,.469)
    if(w.detail)w.rect(0x516b58,u,3.579,.168,span-.273,.036)
  }
}

function perfumeFront(w,base){
  const metal=0x6a6b63
  doors(w,0,base,.27,1.761,2.221,metal,0xc0caca)
  caption(w,-.378,2.007,.339,.473,.44,'8–20','#207eb7','#ffffff')
  w.box(metal,0,3.091,.772,2.781,.101,1.566)
  for(const s of all){
    w.box(0xb9b8ad,1.148*s,1.872,.479,.087,2.423,.976)
    w.bar(metal,[1.428*s,3.107,1.53],[0,3.429,1.53],.092)
    w.bar(metal,[1.328*s,3.047,.195],[.806*s,3.084,1.423],.049)
  }
  // The wall sign and marketing panel sit to the left of the glass porch.
  w.rect(0xd7d6c7,-2.962,2.098,.159,3.336,2.226)
  w.rect(0xa6c8d6,-2.962,1.333,.166,3.33,.68)
  for(let j=0;j<4;j++){
    const x=-4.187+j*.813
    w.rect([0x335881,0xe9a64d,0xc26461,0x90b976][j],x,1.857,.177,.41,.623)
    w.rect(0x474758,x,2.216,.181,.207,.149)
  }
  caption(w,-2.993,2.816,.19,2.982,.396,'ПАРФЮМЕРИЯ','#d4d7d0','#444758')
  w.box(0xd7cbb2,-2.887,3.648,.221,3.432,.763,.234)
  caption(w,-2.612,3.657,.359,2.196,.652,'Плёс','#f3e8d0','#29252d')
  w.ring(ink,-4.118,3.653,.354,.343,.049)
  caption(w,-4.12,3.658,.361,.407,.344,'П','#f3e8d0','#29252d')
}

function grocery(w,L,H,i){
  texture(w,L,H,0xdcdcda,2)
  w.rect(0x747470,L/2,.211,.041,L,.433)
  const h=H-.628
  w.box(0xba2a25,L/2,h,.069,L,1.112,.148)
  if(w.detail)for(let u=0;u<L;u+=2.872)w.rect(0x912520,u,h,.146,.029,1.097)
  if(i!==2)return
  for(let j=0;j<5;j++){
    const u=1.934+j*3.62
    glazing(w,u,1.864,.065,2.384,2.023,3,ink,0xb9c2c1,10+j%3)
  }
}

function avocado(w,L,H,i){
  const tan=i===2||i===3
  texture(w,L,H,tan?0xd8c6b3:0x71b9b3,2)
  w.rect(0x70544b,L/2,.244,.045,L,.494)
  w.box(0x58443f,L/2,H-.074,.142,L,.159,.295)
  if(i===3){
    w.rect(0x77c4bc,13.053,H/2,.072,6.49,H)
    w.box(0x503b36,9.841,H/2,.136,.092,H,.11)
    glazing(w,11.629,1.664,.11,1.162,1.467,2,white)
    glazing(w,14.458,1.664,.11,1.162,1.467,2,white)
    w.box(0xdcd9d6,2.319,2.484,.224,.848,.574,.494)
    w.ring(steel,2.215,2.493,.481,.229,.031,14)
    for(let j=0;j<6;j++)w.rect(white,2.214,2.349+j*.059,.49,.389,.012)
  }
}

const elevations={
  20425:gallery,30494:discounter,19251:plios,13246:grocery,13707:avocado
}
export function suburbElevation(g,b,e,i,detail){
  const fn=elevations[b.id]||(
    b.id===5913&&i===6?villageHall:
    b.id===4372&&i===12?northShops:
    b.id===4372&&i===14?semyonovka:
    b.id===11638&&i===1?semyonovka:null)
  if(!fn||!b.doors.some(d=>d.suburb41))return false
  const w=venueWall(g,b,detail,e)
  fn(w,e.length,b.h,fn===semyonovka?b.id===11638:i)
  return true
}

// Looking west from the pedestrian boulevard. Both panorama positions show
// the two gables, red lintels and yellow brick piers above the shop gallery.
export function victoryShops(w,L,H){
  const n=12,step=L/n,base=3.673,rise=(H-base-.366)/4
  const sunny=0xe7be77,red=0xb65e49
  w.rect(sunny,L/2,(H+base)/2,.028,L,H-base)
  w.rect(0x9f7b67,L/2,1.843,.031,L,3.686)
  w.rect(0x783c36,L/2,.281,.036,L,.571)
  w.box(0xdac6a2,L/2,3.278,.189,L,.734,.434)
  w.box(0xbfb5a1,L/2,H-.119,.121,L,.241,.287)
  for(let i=0;i<n;i++){
    const u=(i+.5)*step,gable=i===2||i===9
    if(gable){
      for(let j=0;j<12;j++){
        const wj=step*(1-j/12)
        w.box(j>7?red:sunny,u,H+.039+j*.093,.132,wj,.098,.518)
      }
      for(const s of all)w.bar(0x854431,[u,H+1.168,.435],[u+s*step*.512,H+.031,.435],.106,5)
      w.rect(ink,u,H+.179,.449,.65,.414)
    }
    const offset=i===0||i===n-1?.212:i%3===0?.139:.103
    for(let k=0;k<4;k++){
      const y=base+(k+.5)*rise
      skin(w,sunny,u,y,offset,step,rise,3)
      w.rect(red,u,y-rise*.5+.171,offset+.014,step,.343)
      w.rect(red,u-step/2+.102,y,.228,.201,rise)
      for(let j=0;j<2;j++){
        const x=u+step*(j-.5)*.454
        const seed=residenceSeed(w.b.id,0,i*2+j,k+1)
        const height=1.617,width=step*.445
        w.rect(white,x,y+.091,offset+.036,width+.091,height+.102)
        skin(w,seed%9===1?0x948b78:0xe9ece8,x,y+.091,offset+.058,width,height,31+seed%9,seed)
        if(w.detail){
          w.rect(white,x,y-.751,offset+.088,width+.086,.078)
          for(const s of all)w.rect(white,x+s*width*.164,y+.09,offset+.081,.033,height)
          if(seed%17===2){
            w.box(0xdedacc,x,y-.99,offset+.209,.687,.403,.329)
            w.ring(steel,x-.133,y-.993,offset+.39,.149,.052)
          }
        }
      }
    }
    if(i>0){
      const x=u-step/2
      if(clear(w,x,.269))w.box(0x937461,x,1.456,.161,.271,2.911,.347)
      if(w.detail&&i%3===0){
        w.cylinder(0x99928a,x,3.572,.322,.082,H-3.553,.082,6)
        for(let j=0;j<4;j++)w.rect(steel,x,base+.397+j*rise,.41,.186,.041)
      }
    }
    for(const s of all){
      const x=u+.247*step*s
      if(clear(w,x,2.972))glazing(w,x,1.742,.098,2.897,2.177,3,0x726159,0xc0c7c1,9+i%5)
    }
  }
  if(w.detail)caption(w,.956,3.39,.465,.817,.481,'11','#124782','#f6f7fa')
}

function bakeryFront(w,bottom){
  const cs=0x66392b
  w.rect(0x966049,1.926,1.732,.186,7.615,3.461)
  textureBay(w,1.926,2.42,.202,7.616,2.094)
  w.rect(0x8a7772,1.926,.348,.206,7.615,.707)
  w.box(0xd7d3c7,0,2.453,.289,3.079,3.181,.419)
  w.rect(0x503832,0,2.24,.511,2.663,2.796)
  w.box(cs,0,3.62,.688,3.23,.774,1.033)
  doors(w,0,bottom,.533,1.586,2.167,white,0xa7bab8)
  glazing(w,3.615,1.994,.242,3.724,1.192,3,white)
  caption(w,0,3.633,1.232,3.041,.59,'Настоящая пекарня','#63382c','#fff2dd')
  caption(w,3.637,2.194,.312,2.08,.838,'Выпечка','#69372b','#f7dec5')
  for(const s of all)w.box(0xbcb8b4,s*1.382,1.977,.532,.151,2.333,.131)
}
function textureBay(w,x,y,d,width,h){
  skin(w,0xe5e1d7,x,y,d,width,h)
  for(let j=1;j<8;j++)w.rect(0xbaa995,x,y-h/2+h*j/8,d+.011,width,.013)
  for(let i=1;i<12;i++)
    w.rect(0xbaa995,x-width/2+i*width/12,y,d+.017,.018,h)
}

export function suburbEntry(g,d){
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const t=d.suburb41,k=t.villageUnit
  const base=d.stairs?.height??.091
  if(d.stairs)steps(w,0,d.stairs,k!=='birdZ'&&k!=='club',k==='bulko'||k==='ozon11'?0xaa6250:0xa8a19a)
  else w.box(steel,0,.03,.365,2.179,.136,.766)
  if(k==='bulko'){
    w.rect(ink,-1.899,1.608,.216,10.971,3.215)
    for(const u of [-5.768,-2.496,2.194]){
      const width=u>0?2.184:2.913
      glazing(w,u,1.704,.245,width,2.234,3,ink,0xe1decb,10)
      w.rect(0xebbc57,u,2.536,.284,width,.481)
    }
    w.box(ink,-1.899,3.27,.352,10.984,.752,.333)
    doors(w,0,base,.266,1.746,2.289,ink)
    caption(w,-3.988,3.25,.537,5.959,.52,'пекарня-кондитерская','#2c2927','#f7d162')
    caption(w,1.201,3.259,.538,3.398,.664,t.name,'#2c2927','#fcd965')
    for(let j=-1;j<2;j++)w.ring(white,1.202+j*.114,3.647,.541,.116)
    w.rect(white,1.2,3.541,.548,.316,.125)
  }else if(k==='ozon11'||k==='ozon'){
    const band=k==='ozon11'?.451:.96
    doors(w,0,base,.204,1.621,2.204,k==='ozon11'?white:0x564f4b,0x8d9593)
    w.box(0x1e61ad,0,3.244,band,2.894,.671,.076)
    caption(w,0,3.247,band+.045,2.737,.621,t.name,'#2859ad','#fffdfb')
    for(const s of all)
      w.bar(0xd52f6a,[1.21*s,2.926,band+.05],[1.381*s,3.201,band+.05],.066)
    if(k==='ozon11')caption(w,3.813,3.217,.467,2.942,.511,'Семол','#ebe6cf','#186039')
    else{
      w.rect(0xcbc8bf,2.057,1.405,.169,1.013,2.226)
      w.rect(0x545353,2.445,1.334,.184,.122,.028)
    }
  }else if(k==='plies'||k==='wb'||k==='magnet'){
    const wb=k==='wb',magnet=k==='magnet'
    doors(w,0,base,.173,magnet?2.122:1.817,2.177,wb?0x62544b:white)
    caption(w,0,3.257,.944,magnet?4.264:wb?4.217:4.09,.655,
      k==='plies'?'ПЛЮШКИ   ВАТРУШКИ':t.name,magnet?'#bf2630':wb?'#865579':'#f2dfc5',k==='plies'?'#9e563f':'#ffffff')
    if(k==='plies'){
      caption(w,0,2.676,.21,1.821,.172,t.name,'#985152','#fcebd5')
      caption(w,0,3.057,.949,1.093,.167,'кулинария','#d69e78','#fff1e0')
    }
    if(magnet)for(const s of all){
      glazing(w,s*2.694,1.326,.115,2.774,2.423,3)
      w.box(0x932323,s*1.232,1.282,.162,.272,2.547,.236)
    }
  }else if(k==='ples'){
    perfumeFront(w,base)
  }else if(k==='fix'){
    w.rect(0x393834,0,1.902,.108,4.832,2.347)
    doors(w,0,base,.194,1.986,2.146,0xcbc8bc,0xc4c9bd)
    for(const s of all)glazing(w,s*1.711,1.991,.174,1.312,2.094,1,white)
    w.box(steel,0,3.066,.408,4.859,.102,.828)
    caption(w,0,3.473,.282,4.907,.62,t.name,'#246b9e','#f2ffc5')
    w.ring(0x9fc230,-2.081,3.452,.299,.248,.041)
    if(d.tenants.some(t=>t.semUnit==='max16')){
      caption(w,.127,5.296,.265,4.765,.814,'Максавит','#bd3530','#fffbdc')
      w.box(0xcf353b,2.754,5.296,.263,.863,.314,.11)
      w.box(0xcf353b,2.754,5.296,.26,.312,.879,.11)
    }
  }else if(k==='birdZ'||k==='birdS'){
    const mall=k==='birdS'
    const y=mall?3.436:3.214
    doors(w,0,base,.164,2.172,2.131,ink,0xc4c9bd)
    w.rect(yellow,0,base+.16,.217,2.177,.215)
    w.box(mall?yellow:ink,0,y,.228,4.822,.735,.248)
    caption(w,.093,y,.375,3.081,.611,t.name,mall?'#f5cb17':'#24252a',mall?'#252729':'#ffce17')
    w.ring(yellow,-1.971,y,.369,.298)
    bird(w,-1.972,y,.377,.165)
    if(!mall){
      w.ring(yellow,-.482,base+1.371,.238,.256)
      caption(w,-.48,base+1.374,.248,.353,.152,'ВХОД','#f6cf19','#211f21')
    }else{
      w.box(steel,0,3.06,.376,4.625,.084,.783)
    }
  }else if(k==='lunch'){
    w.rect(0xe4c38b,2.727,1.524,.083,3.598,2.825)
    for(let j=0;j<17;j++){
      w.rect(0xa9825f,2.727,.226+j*.159,.09,3.597,.013)
      for(let n=0;n<9;n++)w.rect(0xb58d6f,1.086+n*.365+.184*(j%2),.307+j*.159,.095,.013,.147)
    }
    caption(w,2.736,2.37,.112,3.227,.524,t.name,'#dcc18f','#292828')
    doors(w,0,base,.104,1.954,2.469,ink)
    glazing(w,-1.621,1.516,.085,1.155,2.572,1)
    w.batch.quad(0xfacb1f,w.point(-2.187,.289,.118),w.point(-1.053,.289,.118),
      w.point(-1.053,1.9,.118),w.point(-2.187,.678,.118))
  }else if(k==='club'){
    const ochre=0xc39d78,wood=0x613d2d
    w.box(ochre,0,3.635,.271,4.315,1.448,.544)
    for(const s of all)w.box(ochre,s*1.913,1.445,.267,.468,2.919,.529)
    w.rect(wood,0,1.811,.097,3.453,2.176)
    for(const s of all){
      w.box(0x6a483d,.558*s,1.814,.11,1.099,2.16,.038)
      w.rect(0x775449,.558*s,1.839,.134,.942,2.019)
      w.box(0xc6b18b,s*.128,1.741,.151,.02,.326,.047)
    }
    w.box(0x589084,0,4.401,.672,4.519,.137,1.429)
    caption(w,0,3.811,.558,3.676,.413,t.name,'#bf9c79','#395c4d')
  }else if(k==='five'){
    doors(w,0,base,.147,2.456,2.281,ink)
    for(const s of all)w.box(0x389450,1.487*s,1.577,.461,.422,3.151,.944)
    w.box(0x348e4b,0,3.127,.471,3.388,.451,.972)
    w.ring(white,0,3.127,.973,.411)
    w.ring(0xc4372c,0,3.127,.978,.337)
    caption(w,0,3.122,.99,.317,.464,'5','#bf3128','#fffef7')
    w.ring(0x86ba53,.142,3.424,.992,.136,0,9,0,Math.PI*2,.48)
    caption(w,-6.971,d.b.h-.644,.163,7.246,1.016,t.name,'#b52e28','#fff8f2')
    w.ring(white,-11.284,d.b.h-.652,.179,.749)
    caption(w,-11.277,d.b.h-.636,.202,.873,.904,'5','#bd2b26','#fffbf6')
    w.ring(0x67a848,-10.996,d.b.h-.035,.211,.324,0,10,0,Math.PI*2,.48)
  }else if(k==='avocado'){
    w.rect(0x43332a,0,1.177,.127,1.187,2.221)
    w.box(0x514139,0,1.175,.153,1.057,2.124,.043)
    w.box(0xab9683,.389,1.125,.213,.042,.232,.124)
    w.box(0x58463a,0,2.448,.63,2.313,.149,1.311)
    w.rect(0xe4e1d8,-1.156,1.76,.115,.262,.434)
    caption(w,-3.058,2.06,.095,2.432,.61,t.name,'#d7c4b1','#3d3228')
  }else if(k==='buns'){
    bakeryFront(w,base)
    if(d.tenants.some(t=>t.semUnit==='med3'))
      caption(w,-1.426,2.079,.299,1.228,.341,'Аптека № 43','#8a362f','#fffbec')
  }
  else if(k==='kuyar'){
    w.rect(0xecdabd,0,1.407,.236,3.971,2.841)
    doors(w,0,base,.251,1.583,2.136,white,0xa3b7be)
    w.box(0x8d4a39,0,2.617,.423,3.951,.674,.465)
    caption(w,0,2.619,.681,3.815,.581,t.name,'#854733','#f3dfb1')
  }
}
