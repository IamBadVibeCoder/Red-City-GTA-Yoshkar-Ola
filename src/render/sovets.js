import {courtBasin,sovetsEntrance,sovetsWalls} from '../geo/lenin-centre.js'
import {cladding as face,side,band,ivory,cream,stone,iron,lead,officeGlass,soffitLamp} from './academic-base.js'
import {caption,doors,steps,pavement,venueWall} from './venue-parts.js'
import {panel} from './retail-base.js'
import {lathe} from './masonry.js'

const marble=0xe6e5e0,basalt=0x5d433f,tile=0xb2b1ab,pale=0xd1d0ca
const ink=0x2d393f,red=0xa92631,blue=0x2a5797,metal=0x403c37,gold=0xdba95b
const rose=0xd5a396,walk=0xd7cec0

function officePane(w,u,y,d,i,white=false){
  const tone=white?0xeee9e4:0xd9e1eb
  const wall=white?marble:pale
  w.rect(lead,u,y,d,1.654,1.694)
  officeGlass(w,8+i%8,u,y,d+.016,1.533,1.518,tone,.878)
  if(!w.detail)return
  w.rect(iron,u-.063,y,d+.053,.049,1.641)
  w.rect(ink,u,y+.742,d+.061,1.628,.112)
  w.rect(wall,u,y-.906,d+.058,1.736,.115)
}

function arms(w,u){
  const y=22.323,d=.348
  w.ring(gold,u,y,d,1.538,.07,12,0,Math.PI*2,1.18)
  w.ring(blue,u,y,d+.014,1.569,1.399,8,Math.PI,2*Math.PI,1.196)
  for(const s of [-1,1])for(const k of [-1,1]){
    const p=(a,b)=>w.point(u+a*s,y+b*k,d+.039)
    w.batch.quad(red,p(.033,0),p(.772,.428),p(.967,0),p(.772,-.13))
    w.batch.quad(red,p(.033,.039),p(0,.973),p(.41,.792),p(.271,.224))
    w.batch.quad(red,p(.277,.277),p(.345,.622),p(.691,.656),p(.622,.344))
  }
  w.ring(marble,u,y,d+.061,.311,0,4)
  w.ring(red,u,y,d+.069,.163,0,4)
  for(const k of [-1,0,1]){
    const x=u+3.711*k
    w.cylinder(0x9ca6a8,x,24.702,-4,.057,k?5.921:6.087,.044,5)
    let X=x,Y=30.517-Math.abs(k)*.186,D=-4
    for(let i=1;i<=5;i++){
      const n=x-.428*i,h=30.517-Math.abs(k)*.186-.087*i+.073*Math.sin(i)
      const z=-4+.256*Math.sin(i*1.832)
      for(let j=0;j<3;j++){
        const color=(k>0?[blue,marble,red]:k<0?[marble,blue,red]:[marble,marble,marble])[j]
        w.batch.quad(color,w.point(X,Y-j*.393,D),w.point(n,h-j*.393,z),w.point(n,h-(j+1)*.393,z),w.point(X,Y-(j+1)*.393,D))
      }
      X=n;Y=h;D=z
    }
    if(!k)w.rect(0xa32d31,x-.681,29.789,-3.729,.391,.389)
  }
}
function whiteHouse(w){
  const m=sovetsEntrance
  face(w,marble,62.256,10.789,0,124.538,21.829,3,.941)
  face(w,basalt,62.257,1.681,.018,124.539,3.54,7)
  const bays=[[0,m-7.03,20],[m-7.03,m+7.03,5],[m+7.03,119.218,15]]
  for(let n=0;n<3;n++){
    const [a,b,count]=bays[n],step=(b-a)/count
    const centre=n===1
    for(let i=0;i<count;i++){
      const x=a+(i+.5)*step
      if(!centre||i===0||i===4)officePane(w,x,1.912,.054,12+i)
      for(let j=0;j<6;j++){
        const y=5.072+j*2.961
        if(centre&&w.detail){
          w.rect(0xd3cfc6,x,y,.031,2.573,2.704)
          w.rect(0xf0f0ef,x,y,.044,2.308,2.448)
        }
        officePane(w,x,y,.081,j*13+i*5,centre)
      }
      if(w.detail)w.rect(0xd3d1ca,x+.5*step,12.423,.022,.031,18.181)
    }
  }
  w.box(cream,62.266,21.651,.055,124.782,.144,.247)
  w.box(0x9c9b9b,62.28,3.433,.069,124.63,.151,.301)
  w.box(0xd0cec6,121.985,12.533,.139,5.127,18.29,.333)
  for(let i=0;i<2;i++)w.box(marble,119.631+i*4.771,12.472,.283,.227,18.33,.202)
  const arch=w.b.parts[4]
  const centre=m-2.329
  w.box(tile,centre,24.39,-4.731,14.007,.815,9.801)
  w.box(marble,centre,22.633,-.322,6.14,4.267,.714)
  for(const k of [-1,1]){
    w.box(0xc9cbc8,centre+k*6.431,22.193,-4.723,1.203,4.878,9.582)
    w.box(marble,centre+k*6.431,22.729,.031,1.243,3.691,.179)
  }
  w.box(marble,centre,24.382,.099,14.157,.914,.209)
  w.box(pale,centre,21.691,.041,13.973,.259,.349)
  w.g.use('plain').horizontal(0xb8b8b2,arch,24.813)
  arms(w,centre)
  const main=w.b.doors.find(d=>d.id===2238)
  const s=main.stairs
  steps(w,m,s,true,0xa18b81)
  for(let i=-1;i<=1;i++)doors(w,m+i*2.361,s.height,.131,2.328,2.714,0x443630,0x857a71)
  w.box(lead,m,3.933,1.994,17.1,.199,4.301)
  w.box(marble,m,4.491,2.021,17.128,1.067,4.35)
  w.box(0xb1b1aa,m,5.014,2.048,17.209,.09,4.382)
  if(w.detail)for(let j=-3;j<=3;j++)soffitLamp(w,m+j*2.347,3.813,2.445,1.142,.339)
  if(w.detail)for(const k of [-1,1]){
    w.box(0x705345,m+k*4.407,2.64,.109,.973,.817,.092)
    caption(w,m+k*4.407,2.655,.181,.874,.736,'Правительство РМЭ','#7b5740','#f4e3bf')
    for(let j=0;j<4;j++)w.rect(0xf1dfae,m+k*(4.156+j*.922),3.761,.261,.31,.069)
  }
}
function wingDome(w,h){
  const tone=0x5084ae
  const x=15.677,z=-14.629
  const n=w.detail?18:12
  const profile=[[0,6.268],[.861,6.134],[2.028,5.291],[3.139,4.039],[3.689,2.638],[4.336,.143]]
  w.cylinder(ivory,x,h-.213,z,6.353,.318,6.299,n)
  lathe(w,tone,x,h,z,profile,n)
  if(!w.detail)return
  for(let i=0;i<n;++i){
    const phi=2*Math.PI*i/n
    const point=([y,r])=>[x+Math.cos(phi)*r,h+y,z+Math.sin(phi)*r]
    for(let j=1;j<profile.length;j++)w.bar(0xc9d9db,point(profile[j-1]),point(profile[j]),.063,4)
  }
  for(const [Y,R] of profile.slice(1,5))w.cylinder(0xd0d1d1,x,h+Y,z,R+.074,.107,R+.033,n)
  w.cylinder(lead,x,h+4.183,z,.104,1.597,.022,6)
}
function wingWindows(w,x){
  w.rect(ivory,x,9.274,.148,1.971,1.579)
  panel(w,11,x,9.264,.181,1.451,1.074,0xb7bdbe)
  w.rect(ivory,x,5.967,.159,1.424,2.863)
  panel(w,13,x,5.976,.18,.989,2.432,0xa7b7bd)
  if(w.detail)w.rect(0x47474b,x,5.965,.217,.071,2.462)
}
function ceremonialArch(w){
  const x=15.687
  w.arch(ivory,x,4.142,.142,11.44,6.918,3.682)
  w.arch(0x374957,x,4.299,.173,10.662,6.363,3.278)
  w.box(cream,x,7.535,.218,11.619,.291,.653)
  for(const u of [4.639,7.971,23.767,27.117])wingWindows(w,u)
  for(let i=-1;i<=1;i++){
    const u=x+i*3.449
    w.arch(ivory,u,4.236,.238,3.399,2.944,1.526)
    w.arch(0x344351,u,4.329,.263,2.886,2.587,1.304)
    if(w.detail){
      w.rect(lead,u,5.521,.281,.07,2.478)
      w.rect(lead,u,5.671,.294,2.713,.071)
    }
  }
  w.box(ivory,x,4.166,.416,14.157,.266,1.321)
  for(const y of [4.526,5.302])w.box(lead,x,y,.937,14.213,.08,.066)
  if(w.detail)for(let j=-27;j<=27;j++)w.rect(ivory,x+j*.252,4.9,.988,.05,.844)
  for(const j of [-3,-1,1,3])w.cylinder(ivory,x+1.689*j,4.244,.327,.144,3.176,.137,6)
  for(const j of [-2,0,2])w.cylinder(ivory,x+2.598*j,-.036,.376,.174,4.193,.17,6)
  for(const i of [-1,1]){
    w.box(lead,x+i*4.568,8.305,.247,.086,1.638,.117)
    w.box(lead,x+i*1.52,9.058,.259,.074,2.876,.077)
  }
  wingDome(w,w.b.parts[1].h)
}
function annex(g,b,detail){
  const p=b.parts[1],h=p.h
  for(const [i,n] of [[0,2],[1,3],[2,5],[3,5],[4,4],[5,1],[6,7],[7,1],[8,7],[9,7]]){
    const w=side(g,b,detail,p.p,i)
    face(w,0x3461ac,w.len*.5,h*.5-.061,-.016,w.len+.02,h+.145,3,.974)
    band(w,h-.481,1.047,ivory,.148)
    band(w,4.265,.512,ivory,.189)
    face(w,0x315576,w.len*.5,.414,.021,w.len+.022,.992,7)
    if(i===2)ceremonialArch(w)
    for(let j=0;j<n;j++){
      const x=w.len*(j+.5)/n
      if(i===5||i===6&&j===0)continue
      panel(w,9+j%5,x,2.47,.049,1.474,1.816,0xb7c4c6)
      if(i===2||i===3||i===9&&x<4.64)continue
      if(i===4&&j<2){
        for(let k=0;k<j*2+1;k++)w.rect(0x293848,x+(k-j)*.618,8.816,.121,.293,2.458)
      }else wingWindows(w,x)
    }
    if(i===6){
      doors(w,0,0,.187,1.934,2.646,0x492c21,0xc0caca)
      w.box(tile,0,3.201,.654,4.67,.224,1.567)
      if(detail)caption(w,0,3.572,1.437,4.523,.614,'Таза лийза','#894036')
      pavement(w,-3,1.127,w.len,1.127,2.856,walk,-.005)
      pavement(w,0,.747,.06,8.107,3.369,walk,.005)
    }
  }
  g.use('plain').horizontal(0x7d7a71,p,p.h)
}
function coveredPassage(g,b,detail){
  const p=b.walkOver
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,p.p,i)
    face(w,0x9c2834,w.len*.5,(p.base+p.h)*.5,0,w.len+.055,p.h-p.base+.014,11,.839)
    if(i===0||i===2){
      panel(w,9,w.len*.5,4.299,.022,w.len-.74,.917,0xb6bac3)
      if(detail)for(let j=0;j<12;j++)w.rect(0x5e3a32,(j+.5)*w.len/12,4.296,.057,.083,.977)
    }
    for(const y of [p.h,p.base])band(w,y,.14,0x702231,.294)
  }
  const pl=g.use('plain')
  pl.horizontal(0x6a5551,p,p.base)
  pl.horizontal(0x785955,p,p.h)
}
function yard(g,b,detail){
  const main=b.parts[0]
  for(const [i,n] of [[0,1],[1,3],[2,1],[3,27],[4,2],[5,2],[11,4],[12,4]]){
    const w=side(g,b,detail,main.p,i)
    face(w,0xd7d7d2,w.len/2,10.799,-.006,w.len+.07,21.859)
    face(w,basalt,w.len/2,1.689,.007,w.len+.023,3.529,7)
    for(let j=0;j<n;j++){
      const x=(j+.5)*w.len/n
      for(let k=0;k<7;k++){
        if(!k&&(i===4&&j===1||i===5&&j===0)||i===0||i===2||i===4||i===5)continue
        if(i===3||i===11||i===12||i===1){
          officeGlass(w,8+((i*3+j+k*2)%8),x,1.976+k*2.968,.031,1.546,1.647,0xa9bbc4)
          if(detail)w.rect(0x4a4640,x,1.976+k*2.968,.059,.069,1.669)
        }
      }
    }
    if(i===4||i===5){
      for(const x of [w.len*.15,w.len*.83]){
        w.box(0xc5c2bc,x,12.473,.029,.662,17.787,.137)
        for(let j=0;j<5;j++){
          const y=5.711+3.174*j
          w.rect(lead,x,y,.113,.454,1.249)
          if(detail)for(let k=-2;k<=2;k++)w.rect(pale,x,y+k*.221,.143,.416,.058)
        }
      }
    }
    if(i===5){
      doors(w,0,0,.141,1.89,2.623,0x50342b,0xc2cbcd)
      w.box(0x62584d,0,2.781,.561,3.156,.22,1.204)
      if(detail)caption(w,0,3.171,1.175,3.154,.57,'АК БАРС','#14704a')
      pavement(w,-4,1.784,w.len,1.784,3.843,walk,-.005)
      pavement(w,0,.819,.03,6.217,2.476,walk,.004)
    }
    band(w,21.71,.095,cream)
  }
  g.use('plain').horizontal(0x8c8b87,main,main.h)
  const block=b.parts[3]
  for(let i=0;i<block.p.length/2;i++){
    const w=side(g,b,detail,block.p,i)
    face(w,0xe5e6e1,w.len/2,23.243,.004,w.len+.036,3.133)
  }
  g.use('plain').horizontal(0xa6a7a4,block,block.h)
}
function pool(g,detail){
  const w=venueWall(g,null,detail,{...courtBasin,angle:0})
  const n=detail?22:14
  const plinth=0x96594b,granite=0x67463f,water=0x59818c
  w.cylinder(0x948c81,0,-.076,0,7.139,.093,7.141,n)
  lathe(w,granite,0,0,0,[[.016,5.06],[.171,4.963],[.601,4.89],[.673,5.055],[.742,4.751],[.641,4.504]],n)
  w.cylinder(water,0,.199,0,4.639,.413,4.66,n)
  w.cylinder(plinth,0,.599,0,.159,3.213,.094,8)
  for(const [base,r] of [[.633,1.839],[1.913,1.264],[2.847,.653]]){
    lathe(w,plinth,0,base,0,[[0,r*.478],[.57,r*.114],[.823,r*.781],[.941,r],[1.031,r*.815]],n)
    w.cylinder(0xb6c1b6,0,base+1.02,0,r*.846,.016,r*.822,n)
  }
  for(let i=0;i<8;i++){
    const a=2*Math.PI*i/8,x=Math.cos(a)*3.724,d=Math.sin(a)*3.724
    w.cylinder(0x93806a,x,.566,d,.183,.154,.086,6)
    if(!detail)continue
    for(const k of [-1,0,1]){
      const arc=j=>{
        const R=3.724-j*.239
        return [Math.cos(a+j*k*.022)*R,.709+j*(.461-.06*j),Math.sin(a+j*k*.022)*R]
      }
      for(let j=0;j<7;j++)w.bar(0xaac6c7,arc(j),arc(j+1),.012,3)
    }
  }
}
function grille(w,a,b){
  const depth=50.529-.005*a
  const n=Math.max(1,Math.round((b-a)/4.377)),pitch=(b-a)/n
  for(let i=0;i<=n;i++){
    const x=a+i*pitch,d=depth-.005*i*pitch
    w.box(0x894435,x,.922,d,.334,1.874,.375)
    w.box(stone,x,1.884,d,.416,.105,.448)
    if(i===n)continue
    const m=x+pitch*.5
    w.box(0x994a3f,m,.15,d,pitch,.351,.31)
    for(const y of [.394,1.691])w.rect(0x48433b,m,y,d+.035,pitch,.066)
    const bars=Math.max(4,Math.round(pitch/(w.detail?.221:.449)))
    for(let j=1;j<bars;j++){
      const u=x+j*pitch/bars
      w.rect(0x6a5646,u,1.018,d,.034,1.37)
      if(w.detail&&j%3===0)w.ring(0x956438,u,1.095,d+.041,.245,.201,4)
    }
  }
}
function square(w){
  const q=(x,z,u,d,width,color=walk,y=.006)=>pavement(w,x,z,u,d,width,color,y)
  q(-15.582,13.069,119.861,12.317,6.177)
  q(114.374,12.434,130.921,12.298,3.466)
  q(-15.33,13.086,-15.31,50.631,3.242)
  q(-15.27,49.627,17.24,49.41,3.095,walk,.003)
  q(-15.403,33.261,17.031,33.079,3.041,walk,.009)
  q(.927,13.587,1.033,49.347,3.056,walk,.01)
  q(17.075,14.17,17.324,51.57,3.511,walk,.001)
  q(49.352,12.799,50.214,51.792,7.061,walk,.001)
  q(70.786,0,71.701,51.843,11.771,walk,.002)
  q(94.099,13.621,94.57,51.932,8.231,walk,.003)
  q(99.746,35.807,110.103,35.574,6.447,walk,.004)
  q(94.111,35.706,103.899,35.571,6.447,walk,.005)
  q(sovetsEntrance,2.496,sovetsEntrance,13.226,17.17,walk,.004)
  for(const [x,z,u,d,width] of [[-15.58,13.11,119.85,12.38,4.939],[49.411,13.129,50.18,51.706,5.932],
    [70.785,1.93,71.705,51.777,10.701],[94.083,13.66,94.536,51.834,7.214]]){
    // Leave the contrasting crossing strips around the lawns.
    const delta=z===13.11?0:3.19
    q(x,z+delta,u,d,width,rose,z===13.11?.012:.011)
  }
  for(const [x,X] of sovetsWalls)grille(w,x,X)
  for(const {u,v} of w.b.publicOffice.lamps){
    w.cylinder(ink,u,-.032,v,.094,3.131,.044,6)
    w.cylinder(ink,u,2.971,v,.091,.119,.242,5)
    w.cylinder(0xffedc7,u,3.079,v,.17,.412,.202,5)
    w.cylinder(ink,u,3.484,v,.251,.177,.024,5)
  }
  for(const u of [55.471,61.954,79.726,86.092]){
    for(let i=0;i<6;i++){
      const v=19.842+4.867*i,x=u+.61*i/5
      const [X,,Z]=w.point(x,0,v)
      const blade=(h,r,theta,colour,uv,material)=>{
        const dx=r*Math.cos(theta),dz=r*Math.sin(theta)
        w.g.use(material).quad(colour,[X-dx,-.077,Z-dz],[X+dx,-.077,Z+dz],
          [X+dx,h,Z+dz],[X-dx,h,Z-dz],uv,.651)
      }
      const a=1.621*i+u
      if(i%2){
        for(let j=0;j<4;j++)blade(2.121+Math.sin(j)*.189,1.42,a+j*Math.PI/4,0xcac89d,
          [.263,.079,.493,.079,.493,1,.263,1],'shrubs')
      }else for(let j=0;j<3;j++)blade(3.783,1.156,a+j*Math.PI/3,0xd4e4cc,
        [.002,.001,.498,.001,.498,.749,.002,.749],'spruce')

    }
  }
}
export function palaceOfGovernment(g,b,detail){
  const w=side(g,b,detail,b.p,7)
  whiteHouse(w)
  annex(g,b,detail)
  coveredPassage(g,b,detail)
  yard(g,b,detail)
  square(w)
  pool(g,detail)
}
