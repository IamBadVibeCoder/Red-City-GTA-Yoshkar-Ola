import {approaches} from '../geo/arrivals.js'
import {entryFrame,outerWalls,panes,equipment,shopDoor,apron,steel,glass,warm,white} from './arrival-parts.js'
import {venueWall,flank,doors,caption,pavement,glint} from './venue-parts.js'
import {panel} from './retail-base.js'

const ivory=0xeae5d8,orange=0xc47a52,slate=0x5f5c52,bronze=0x997263
const branchColors={
  2154:['#dc322b','#fff7eb'],2155:['#932327','#fce9d5'],2156:['#e8e4d7','#1b7c55'],
  2157:['#824c31','#fff3c9'],2158:['#198669','#f8eaca'],2159:['#92ac68','#a3221e'],
  2160:['#ad2428','#fff3d4']
}
function broadWindow(w,x,y,d,width,h,seed){
  w.rect(0x6f655e,x,y,d,width+.083,h+.108)
  w.rect(white,x,y-.031,d+.024,width+.036,h+.016)
  if(w.detail)glint(w,x,y-.037,d+.054,width-.137,h-.136,seed%5===3?0xbcbfba:0xa4b3b8)
  else w.rect(glass,x,y-.063,d+.051,width-.106,h-.158)
  if(width>1.732){
    for(const k of [-1,1])w.rect(white,x+k*width*.172,y,d+.079,.062,h-.026)
    if(w.detail)w.rect(white,x,y+h*.181,d+.103,width-.032,.065)
  }else if(w.detail)w.rect(white,x-.168,y,d+.078,.061,h-.121)
}
function residential(w,e){
  const u=e.length*.5
  w.box(0xb9afa0,u,37.665,.059,e.length,.246,.208)
  if(e.length<1.53)return
  const corner=e.length>=5.96
  const depth=corner?.585:.045
  if(!w.detail){
    for(let i=0;i<11;i++){
      const y=3.588+i*3.013
      if(corner){
        w.rect(orange,u,y+.539,.151,e.length-1.024,.986)
        w.rect(glass,u,y+1.896,.168,e.length-1.051,1.598)
      }else w.rect(glass,u,y+1.536,.113,Math.min(1.924,e.length-.517),1.547)
    }
    if(corner)w.rect(white,u,20.106,.198,.194,33.174)
    return
  }
  if(corner){
    w.rect(0xc8bcac,u,20.676,.021,e.length-.753,32.147)
    for(const k of [-1,1])w.box(0xdcd5c7,u+k*(u-.389),20.579,.244,.421,32.797,.646)
  }
  for(let i=0;i<11;i++){
    const y=3.588+i*3.013
    const seed=i*7+Math.abs(Math.floor(e.x)*3+Math.floor(e.z))
    if(corner){
      const L=e.length-1.026,x=L/4
      w.box(0xd0c8b7,u,y+.04,depth*.531,L+.072,.207,depth+.172)
      for(const k of [-1,1]){
        const v=u+k*x,s=seed+3*k
        const pane=s%7<3
        const color=s%4===0?0xc2aa99:s%5===0?0x9c5b40:orange
        w.rect(0x73665f,v,y+1.462,.063,L/2-.051,2.748)
        if(pane)broadWindow(w,v,y+1.886,depth+.027,L/2-.087,1.64,s)
        else{
          broadWindow(w,v,y+1.803,.102,L/2-.449,1.578,s)
          w.rect(white,v+k*(L*.25-.595),y+1.232,.177,.835,2.31)
          w.rect(glass,v+k*(L*.25-.595),y+1.597,.192,.719,1.462)
        }
        w.rect(color,v,y+.583,depth+.119,L/2-.032,.882)
        w.rect(0xbbaba0,v,y+.18,depth+.129,L/2-.038,.063)
        if(w.detail)w.rect(0xe4cdb9,v,y+.955,depth+.141,L/2-.045,.046)
      }
      w.rect(white,u,y+1.435,depth+.146,.186,2.901)
      w.rect(warm,u,y+1.034,depth+.16,L+.038,.094)
    }else{
      const width=Math.min(1.924,e.length-.517)
      broadWindow(w,u,y+1.524,.054,width,1.548,seed)
      if(w.detail&&e.length>3.113&&seed%6===1)equipment(w,u+1.269,y+.922,.082,.693)
      w.rect(0xcfc3b3,u,y,.035,e.length,.041)
    }
  }
}
function stationStores(w,e,h){
  const u=e.length*.5
  w.rect(0x5f554d,u,.317,.029,e.length,.639)
  w.rect(0xa19788,u,3.124,.043,e.length,.711)
  w.box(0xd3cabb,u,h-.095,.132,e.length,.199,.389)
  if(e.length<3.574)return
  const n=Math.max(1,Math.round(e.length/2.769))
  const width=e.length/n
  const banner=w.b.id===29826&&e.length>40
  const front=e.length>=40||Math.cos(e.angle-approaches.forecourt.angle)>.94
  for(let i=0;i<n;i++){
    const x=(i+.5)*width,p=e.point(x)
    const door=w.b.doors.find(d=>Math.hypot(p.x-d.x,p.z-d.z)<2.329)
    if(door)continue
    if(!front){
      panes(w,x,1.895,.049,1.663,1.437,0xb5b6ae)
      continue
    }
    const tone=banner?0x9e3432:0xb8b3a5
    w.rect(0x40403f,x,1.569,.078,width-.078,2.471)
    if(w.detail)panel(w,5+i%13,x,1.578,.099,width-.22,2.268,0xacc4c2)
    else w.rect(glass,x,1.588,.098,width-.238,2.274)
    w.rect(white,x,1.558,.116,.071,2.311)
    w.rect(white,x,2.239,.149,width-.167,.073)
    w.rect(tone,x,.667,.181,width-.218,.323)
    w.rect(tone,x,3.123,.173,width-.019,.534)
    if(w.detail&&i%3===0)w.box(0xbfb5ac,x-.5*width,1.528,.147,.147,3.057,.384)
  }
}
function stationDoor(g,d,detail){
  const w=entryFrame(g,d,detail)
  if(d.theme==='residential'){
    w.rect(0x877363,0,1.174,.075,1.572,2.414)
    w.rect(steel,0,1.121,.089,1.318,2.246)
    w.rect(0x292f33,0,1.182,.126,1.128,2.056)
    w.rect(0x76807f,.495,1.381,.169,.099,.621)
    w.box(0x827262,0,2.424,.519,2.026,.156,1.212)
    if(detail){
      w.box(0x6c6963,-.749,1.391,.177,.115,.294,.136)
      w.box(warm,-.745,1.422,.259,.07,.081,.017)
      caption(w,0,2.163,.169,.929,.201,'ПОДЪЕЗД','#34466d')
    }
    return
  }
  const main=d.tenants[0]
  const [col,font]=branchColors[d.id]||['#684537','#fff7d9']
  doors(w,0,.033,.234,1.876,2.497,0xe7e2d9,0xa9bbc0)
  w.box(steel,0,2.851,.328,3.514,.691,.689)
  caption(w,0,2.869,.697,3.351,.633,main.name,col,font)
  if(d.id===2159){
    // At Kuan the green canopy projects beyond the sand-coloured shop.
    for(let k=0;k<8;k++){
      const a=(k-4)*Math.PI/14,c=(k-3)*Math.PI/14
      const x=2.073*Math.sin(a),y=2.989+Math.cos(a)*.484
      const X=2.073*Math.sin(c),Y=2.989+Math.cos(c)*.484
      w.batch.quad(0x316b50,w.point(x,y,1.13),w.point(X,Y,1.13),w.point(X,Y,.023),w.point(x,y,.023))
      w.batch.quad(0x234f3d,w.point(x,y-.07,1.13),w.point(X,Y-.07,1.13),w.point(X,Y,1.13),w.point(x,y,1.13))
    }
    if(detail)for(const m of [-1,1])w.bar(0x295344,[m*1.371,2.127,.053],[m*1.371,3.263,1.1],.035,5)
  }else w.box(0x867976,0,3.235,.523,3.62,.092,1.163)
  if(d.id===2154){
    w.ring(0x279055,-2.066,2.868,.342,.525,0,9)
    w.ring(0xc63830,-2.066,2.868,.365,.424,0,11)
    caption(w,-2.063,2.879,.393,.544,.549,'5','#c43931')
  }
  if(d.tenants.length>1){
    const labels=[['#b15831','#ffeec8'],['#932692','#fff6f1']]
    for(let i=1;i<d.tenants.length;i++){
      const x=i===1?2.851:-2.854
      w.box(0x595250,x,2.844,.231,2.051,.63,.459)
      caption(w,x,2.843,.484,1.959,.549,d.tenants[i].name,...labels[i-1])
    }
  }
}
export function tower(g,b,detail){
  const w=venueWall(g,b,detail,approaches.forecourt)
  outerWalls(w,b,b.wingHeights?b.wingHeights+.012:3.592,0xbab7ac,stationStores,0x85827e)
  outerWalls(w,b.volumes?.[1]||b.parts[1],b.volumes?b.h+.012:b.h,ivory,residential,0x8e8177,3.568)
  for(const d of b.doors)if(d.porch?.suburb!=='wing46')stationDoor(g,d,detail)
  // Connect each glass storefront with the footway at the crossing.
  if(b.id===29826){
    pavement(w,9.961,-93.78,5.612,-32.175,6.531,0xcac1b2)
    pavement(w,-19.1,-30.056,5.512,-28.954,6.62,0xd1c2b9,-.0093)
  }else{
    pavement(w,55.48,-31.79,58.02,-91.419,6.834,0xc5c1bb)
    pavement(w,55.494,-29.592,77.884,-28.833,6.911,0xd1c2b9,-.0093)
  }
}
function line(w,x,z,u,d,width,tone,y=.0245){
  const p=w.point(x,0,z),q=w.point(u,0,d)
  w.g.use('stripes').strip(tone,p[0],p[2],q[0],q[2],width,y,2.717,.025)
}
function oldBuilding(w,e,h){
  const width=e.length,u=width*.5
  const front=Math.cos(e.angle-approaches.yanalova.angle)<-.962
  w.rect(0x78584a,u,.542,.019,width,1.091)
  w.rect(0x766452,u,h-.302,.037,width,.628)
  w.box(0xc5b5a2,u,h-.182,.111,width+.021,.124,.234)
  if(width<3.442)return
  const n=Math.max(1,Math.round(width/3.284))
  const ticket=front&&width>23&&h>8
  if(ticket){
    w.rect(0x433f38,u,3.761,.046,width,6.32)
    w.box(0x7b7061,u,3.952,1.514,width+.17,.197,3.411)
    w.rect(0xd3c4ad,u,3.934,3.241,width+.227,.422)
    const sign=0x6c4332
    for(let i=0;i<10;i++){
      const x=u+(i-4.5)*1.624
      w.box(sign,x,9.709,.13,.062,1.676,.079)
      caption(w,x,9.817,.199,1.456,1.362,'АВТОВОКЗАЛ'[i],i%2?'#8c3527':'#893327','#e7d6b9')
    }
    w.box(0x634638,u,9.027,.073,16.381,.089,.294)
  }
  for(let i=0;i<n;i++){
    const x=(i+.5)*width/n,p=e.point(x)
    const isDoor=w.b.doors.some(d=>Math.hypot(p.x-d.x,p.z-d.z)<2.44)
    if(ticket){
      if(!isDoor)panes(w,x,1.969,.081,width/n-.339,2.779,0xa09078,0xb4bdaf)
      panes(w,x,5.608,.09,width/n-.339,2.712,0xc1bba8,0x8da3b0)
      w.box(0xab9482,x-width/n*.5,3.646,.153,.211,7.387,.456)
      if(w.detail&&i%2)w.box(0xb2b1a3,x,3.804,1.857,1.871,.067,.407)
    }else{
      if(!isDoor)panes(w,x,1.781,.073,1.712,1.717,0xccbbac,0x95a3a1)
      panes(w,x,4.729,.065,1.953,1.647,0xdedbc9,0xaec6cb)
      if(w.detail&&i%4===1)equipment(w,x+1.107,3.922,.141,.628)
      if(h>8)w.rect(0x8f715e,x,7.36,.033,width/n-.039,1.659)
    }
    if(h>8){
      w.rect(0xa87953,x,7.896,.072,width/n-.07,1.256)
      w.rect(0x524741,x,7.925,.087,1.857,.936)
      w.rect(0x886552,x,7.951,.112,.12,.941)
      if(w.detail)w.rect(0x8a603e,x,8.314,.14,1.992,.131)
    }
  }
}
export function oldTerminal(g,b,detail){
  const w=venueWall(g,b,detail,approaches.yanalova)
  for(const [i,p] of b.parts.entries())outerWalls(w,p,p.h,i?0xd4bea1:0xc7b19d,oldBuilding,0x625e56)
  const left=-29.206,right=3.331,x=-12.931
  const P=(u,z,h)=>w.point(u,h,z)
  const a=P(x,-4.036,12.974),c=P(x,35.836,12.974)
  for(const [u,color] of [[left,0x6b6660],[right,0x82786b]]){
    w.batch.quad(color,P(u,-4.036,9.246),P(u,35.836,9.246),c,a)
    if(detail)for(let j=0;j<20;j++){
      const z=-3.992+2.071*j
      w.bar(0x827972,[u,9.265,z],[x,13.004,z],.05,4)
    }
  }
  for(const z of [-3.964,35.735])w.batch.quad(0x876349,P(left,z,9.17),P(right,z,9.17),P(x,z,12.93),P(x,z,12.93))
  for(const d of b.doors){
    const p=entryFrame(g,d,detail)
    if(d.id===306){
      doors(p,0,.029,.223,3.477,2.677,0x9b8064,0xa6bab8,4)
      p.box(0x645040,0,3.011,.243,3.822,.587,.351)
      caption(p,0,3.011,.434,3.668,.523,'СТАРЫЙ АВТОВОКЗАЛ','#743d2b','#eaceac')
    }else{
      const label=d.tenants[0]?.name||d.label
      shopDoor(p,d,2.362,2.328,label,d.id===304?'#314366':'#783a25')
      if(detail&&d.relocation53){
        p.rect(0xeee7d8,.614,1.411,.297,.898,.509)
        caption(p,.614,1.519,.311,.839,.188,'Рыбалка переехала','#eee7d8','#452c1d')
        caption(p,.614,1.311,.311,.839,.184,'Ленинский, 6 · 2 этаж','#eee7d8','#452c1d')
      }
    }
  }
  pavement(w,-35.541,-3.3,25.137,-3.026,7.711,0xc4b49e,-.014)
  pavement(w,-33.145,-4.593,-33.143,36.332,8.679,0xc9c1b4,-.0142)
  pavement(w,-31.227,36.842,25.225,37.215,4.221,0xc7bfb1,-.013)
  pavement(w,25.724,-4.591,25.379,36.632,5.459,0xc7b7a3,-.012)
  apron(w,-35.407,25.781,-19.543,-6.779,0xd7d3c7)
  const paint=0xd4caae
  for(let i=0;i<15;i++){
    const x=-29.731+3.683*i
    line(w,x,-7.008,x+1.264,-12.702,.106,paint,-.006)
  }
}
export function coachYard(g,b,detail){
  const w=venueWall(g,b,detail,approaches.coach)
  const tarmac=0xe1e0db
  // The mapped square has a serrated platform edge. Asphalt is underneath
  // its mesh, with markings following the teeth rather than a rectangle.
  apron(w,13.313,91.275,-27.717,31.492,tarmac,-.032)
  apron(w,77.869,90.315,29.153,67.418,tarmac,-.033)
  apron(w,-7.536,33.628,26.259,49.587,tarmac,-.034)
  const yellow=0xf5c858
  if(g.world.sites.coachBanks){
    line(w,12.79,18.75,12.8,26.67,.189,white)
    line(w,12.8,26.67,9.08,29.806,.189,white)
    line(w,8.969,29.806,4.57,27.28,.189,white)
    line(w,4.57,27.28,-1.23,27.28,.189,white)
    for(let i=0;i<5;i++)line(w,9.72+i*.39,28.22-i*.318,9.449+i*.39,27.858-i*.318,.367,yellow)
  }
  for(const k of [-1,1]){
    for(let i=0;i<5;i++){
      const x=28.547+i*8.371
      const z=k>0?14.12:-8.066
      line(w,x,z,x-8.239,z+k*9.319,.148,white)
      if(detail)line(w,x+.392,z+k*.188,x+4.01,z-3.53*k,.15,yellow)
    }
  }
  for(let j=0;j<5;j++){
    const x=6.01+j*.853
    line(w,x,41.415,x+4.783,36.637,.317,white)
    line(w,x+.433,41.418,x+5.171,36.619,.311,yellow)
  }
  line(w,78.633,3.498,91.082,3.494,.136,yellow)
  line(w,78.591,1.906,91.036,1.911,.134,yellow)
  for(let i=0;i<7;i++)line(w,78.962+i*1.754,1.985,78.962+i*1.754,3.391,.911,white)
}
