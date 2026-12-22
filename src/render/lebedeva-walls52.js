import {bays,course} from './grade-bands52.js'
import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'

const straw=0xd6ac60,rose=0xb56550,chalk=0xeee7d8
export function lebedevaStyle(b,p){
  if(b.id===6407)return {...p,tint:0xbb6e42,cap:0x71372a,peak:0}
  if(b.cottageRise)return {...p,tint:parseInt(b.color.slice(1),16),cap:parseInt(b.roof.slice(1),16),
    hip:b.roofShape==='hipped',peak:b.cottageRise,roofTile:10}
  if(b.id===6420)return {...p,tint:0xdfcfac,cap:0x777570,hip:true,peak:2.616,roofTile:10}
  if(b.id===6553)return {...p,tint:0xa87952,cap:0x969186,hip:false,peak:2.72,roofTile:10}
  if(b.id===10471)return {...p,tint:straw,hip:true,peak:2.883,cap:0x73534a,roofTile:10}
  if(b.id===10475)return {...p,tint:rose,hip:true,peak:2.645,cap:0x76504a,roofTile:10}
  return p
}

function window(w,s,face,u,y,width,height,seed,detail,d=.048,color=chalk){
  if(detail)s.rect(0x5d5147,u,y,d-.009,width+.184,height+.182)
  face(w,20+seed%10,color,u,y,d,width,height,.957,seed)
  if(detail)s.box(color,u,y-.5*height-.055,d+.012,width+.222,.064,.148)
}

function balcony(w,s,face,u,y,width,seed,detail,color,d=.334,tint=chalk){
  const n=detail?Math.max(3,Math.round(width/.889)):2
  s.box(color,u,y-.976,d*.494,width,1.088,d)
  s.box(color,u,y+1.238,d*.494,width,.487,d)
  s.rect(0x463b37,u,y+.276,d*.977,width,1.602)
  for(let j=0;j<n;j++)
    face(w,21+(seed+j)%5,tint,u+width*((j+.5)/n-.5),y+.278,d+.003,width/n-.033,1.489,.969,seed)
  if(detail){
    for(const dir of [-1,1]){
      s.box(chalk,u,y+.276+dir*.781,d+.018,width+.041,.067,.102)
      s.box(tint,u+dir*(width*.5-.043),y+.28,d*.51,.093,1.539,d+.047)
    }
  }
}

function pipes(s,L,detail,u=1.56,y=3.463){
  if(!detail)return
  bays(L,(x,width)=>s.box(0xc49644,x,y,.195,width,.046,.057))
  s.cylinder(0xd6b461,u,y-.273,.222,.047,.269,.047,6)
  for(let p=1;p<L;p+=4.235)s.box(0x665647,p,y-.02,.143,.055,.092,.271)
}

// South elevation above Ozon. Keep grade-level bays clear at the two
// actual doors. Ribbons on the second storey start above the shop signs.
function towerB(b,w,s,face,L,i,detail){
  const base=.705,rise=(b.h-base)/7
  const pillars=i===3?[0,5.19,9.21,13.07,19.84,24.3,28.06,L]:
    i===1?[0,4.32,8.48,12.25,18.48,22.26,26.28,L]:[0,4.18,7.26,11.02,14.55,L]
  const bays=i%2?[1,3,5]:[1,3]
  for(let j=0;j<pillars.length-1;j++){
    const a=pillars[j],end=pillars[j+1],x=.5*(end+a),width=end-a
    const color=(i%2?j%3===2||j%3===0:j===1||j===3)?rose:straw
    for(let k=0;k<7;k++){
      const y=base+(k+.5)*rise,seed=residenceSeed(b.id,i,j,k)
      const shop=!k&&((i===3&&a>=13&&a<24)||(i===0&&a<10&&end>5))
      face(w,0,shop?straw:color,x,y,0,width,rise,k?1:.957)
      if(shop)continue
      if(k&&bays.includes(j)){
        balcony(w,s,face,x,y,width-.236,seed,detail,color,i===3&&j===3?.675:.416)
      }else{
        const pane=width>4.7?2.287:1.75
        window(w,s,face,x,y,pane,1.595,seed,detail)
      }
    }
    if(detail&&j&&i===3){
      const offset=j===3||j===4?.239:.105
      s.box(straw,a,.5*b.h+1.738,offset,.424,b.h-3.476,offset*2.15)
    }
  }
  course(face,w,7,0x816457,L,base*.5,.014,base)
  if(i===3){
    s.rect(0x56352c,13.994,1.362,.037,1.052,2.428)
    s.box(0x725742,13.994,2.612,.093,1.181,.065,.192)
    pipes(s,L,detail,12.782,3.586)
    if(detail)for(const u of [5.15,27.75]){
      s.cylinder(0xceb997,u,.324,.283,.055,b.h-.468,.065)
      s.box(0xb7aa95,u,.431,.39,.148,.23,.356)
    }
  }
}

function towerA(b,w,s,face,e,i,detail){
  const L=e.length,base=.897,rise=(b.h-base)/7
  if(i===3||i===7||i===5){
    // Street side. Two recessed, glazed loggia stacks flank the yellow
    // brick bay. Narrow pale bands run around the first-storey plinth.
    const center=i===5
    course(face,w,7,0x939090,L,base*.5,.014,base)
    for(let k=0;k<7;k++){
      const y=base+(k+.5)*rise
      face(w,0,k?(center?straw:0xdfc9ac):rose,L*.5,y,0,L,rise)
      if(!k){
        for(let j=1;j<=4;j++)s.rect(chalk,L*.5,base+j*.613,.023,L,.093)
        for(const x of [.244,.741])window(w,s,face,x*L,y+.046,2.411,1.609,residenceSeed(b.id,i,x<.5?1:2,k),detail)
        if(detail)s.rect(chalk,L*.5,base+.058,.034,L,.084)
      }else if(center){
        for(const x of [.24,.76])window(w,s,face,x*L,y+.051,2.198,1.485,residenceSeed(b.id,i,x<.5?1:2,k),detail)
      }else{
        const sx=i===3?.762:.238
        balcony(w,s,face,(1-sx)*L,y,L*.464,residenceSeed(b.id,i,1,k),detail,0xbfb8ab,.136)
        face(w,21+(i+k)%5,0x948682,sx*L,y+.231,.055,L*.43,1.641,.61,residenceSeed(b.id,i,3,k))
        if(detail){
          s.box(0xd0bda7,sx*L,y-.59,.074,L*.433,.067,.136)
          if(k%3)s.rect(0x8e8479,sx*L,y+.223,.066,.059,1.612)
        }
        s.rect(rose,sx*L,y-.914,.066,.575,.523)
      }
    }
    if(!center)for(const x of [.013,.5,.987])s.box(0xb96750,x*L,b.h*.5,.079,.231,b.h,.171)
    pipes(s,L,detail,.295,base+rise-.158)
    return
  }
  const wide=[3,7,11,19].includes(i),loggia=[3,7,13,17,22].includes(i)
  const color=loggia?rose:[5,10,20,15].includes(i)?straw:0xd9b379
  const n=Math.max(Math.round(L/(wide?3.77:3.34)),1)
  const entry=b.porches.find(p=>p.i===i)
  course(face,w,7,0x855840,L,base*.5,.017,base)
  for(let k=0;k<7;k++){
    const y=base+(k+.5)*rise
    face(w,0,color,L*.5,y,0,L,rise,k?1:.922)
    if(L<2.511)continue
    if(loggia&&k){
      balcony(w,s,face,L*.5,y,L-.424,residenceSeed(b.id,i,1,k),detail,color,.118)
    }else{
      for(let j=0;j<n;j++){
        const u=(j+.5)*L/n
        if(!k&&entry&&Math.abs(entry.u-u)<2.13)continue
        const pane=Math.min(j%3===1?2.043:1.632,L/n-.574)
        window(w,s,face,u,y,pane,1.509,residenceSeed(b.id,i,j,k),detail)
      }
    }
  }
  if(detail&&loggia){
    for(const x of [.137,L-.137])s.box(straw,x,b.h*.5,.087,.257,b.h,.204)
  }

}

// The short north wall of 37 has two stacks of balconies instead of a
// blind fire wall. Ground-floor masonry stays flush with the footprint.
function end37(b,w,s,face,L,detail){
  const base=.846,rise=(b.h-base)/5
  const col=[0xc3b091,0xdacdb9,0xc0ad8e,0x99765d]
  course(face,w,1,0xc3b696,L,b.h*.5,0,b.h)
  course(face,w,7,0x865342,L,base*.5,.026,base)
  for(let j=0;j<2;j++){
    const x=L*.5+(j-.5)*3.225
    window(w,s,face,x,base+.5*rise,1.81,1.533,residenceSeed(b.id,1,j,0),detail)
    for(let k=1;k<5;k++){
      const y=base+(k+.5)*rise,seed=residenceSeed(b.id,1,j,k)
      balcony(w,s,face,x,y,3.216,seed,detail,col[(j+k+1)%4],.482,k===1&&!j?0xad774b:chalk)
    }
  }
  if(detail)s.box(0x9b8067,L*.5,base+rise,.232,6.617,.136,.584)
}

const halls={
  371:[0xe2dac3,0xba7458,0x895543],
  680:[0xd0a76e,0xc59767,0x99624e],
  681:[0xe6d6a5,0xe8d8ae,0x875341]
}
function stairSide(b,w,s,face,e,i,detail){
  const L=e.length,[tint,warm,stone]=halls[b.id],base=.812,rise=(b.h-base)*.25
  const stair=b.porches.filter(p=>p.i===i).map(p=>p.u).sort((a,b)=>a-b)
  course(face,w,7,stone,L,base*.5,.014,base)
  for(let k=0;k<4;k++){
    const y=base+(k+.5)*rise
    let a=0
    for(let j=0;j<=stair.length;j++){
      const end=j===stair.length?L:stair[j]-1.306
      const gap=end-a,n=Math.max(1,Math.round(gap/3.459)),span=gap/n
      for(let t=0;t<n;t++){
        const u=a+span*(t+.5),seed=residenceSeed(b.id,i,j*7+t,k)
        const marker=t===1||t===2
        const tone=marker&&j%2===0?warm:tint
        face(w,b.id===681?2:1,tone,u,y,0,span,rise,k?1:.929)
        const terrace=k>0&&gap>7.23&&
          (b.id===371?j%2===1&&marker:b.id===680?t===1:t===2||t===1)
        if(terrace){
          balcony(w,s,face,u,y,span-.09,seed,detail,seed%2?0xb7a990:0xc2b7a5,.382,
            seed%4===0?0x9e7956:chalk)
        }else window(w,s,face,u,y,Math.min(span-.426,t%3?1.531:2.051),1.473,seed,detail)
      }
      if(j===stair.length)break
      const x=stair[j]
      face(w,b.id===681?2:1,tint,x,y,0,2.612,rise)
      if(k){
        const width=b.id===681?1.769:1.407
        s.rect(0x535553,x,y-1.071,.054,width,2.037)
        for(let t=-1;t<=1;t++){
          face(w,21+(k+j)%5,0xaab0ad,x,y-1.071+t*.671,.061,width,.624,.739)
          if(detail)s.rect(chalk,x,y-1.413+t*.671,.073,width+.073,.061)
        }
      }
      if(detail&&b.id===680&&k===0)s.cylinder(0x896e53,x-1.146,.436,.137,.054,b.h-.513,.053)
      a=x+1.306
    }
  }
  pipes(s,L,detail)
}

function depot(b,w,s,face,L,i,detail){
  const front=i===5
  course(face,w,2,0xdfd7bd,L,b.h*.5,.022,b.h)
  course(face,w,7,0x847563,L,.387,.039,.774)
  course(face,w,2,chalk,L,2.911,.048,.161)
  const n=Math.max(Math.floor(L/3.728),1)
  for(let j=0;j<n;j++){
    const u=L*(j+.5)/n
    if(front&&(j===2||j===3||j===5))continue
    window(w,s,face,u,1.802,Math.min(L-.78,L/n*.573),1.436,residenceSeed(b.id,i,j,1),detail,.066)
  }
  if(!front)return
  for(const [u,color] of [[10.21,0x594734],[14.446,0x315579],[22.15,0x533d33]]){
    s.rect(color,u,1.301,.102,1.38,2.598)
    if(detail){
      s.rect(chalk,u,2.779,.119,1.5,.341)
      s.rect(0x3e4140,u+.453,1.313,.127,.165,.313)
      s.box(0xabc0c8,u+.464,1.337,.169,.034,.151,.093)
      s.rect(0x635852,u-.577,1.272,.124,.047,2.544)
      s.box(0xb3ada4,u,.108,.346,1.545,.217,.695)
    }
  }
  s.box(0xb7af97,16.306,3.012,.648,14.18,.181,1.87)
  if(detail)for(const u of [9.58,15.92,23.12])s.box(0xbfb29c,u,1.48,1.442,.159,3,.159)
}

function engelCorner(b,w,s,face,L,i,detail){
  const c=i===3?0xb37c4a:0x9e7048
  course(face,w,4,c,L,b.h*.5,0,b.h)
  course(face,w,7,0x65564b,L,.311,.009,.622)
  const n=Math.max(Math.floor(L/3.336),1)
  if(i===3||i===2||i===1){
    for(let j=0;j<n;j++){
      const x=L*(j+.5)/n
      if(b.porches.some(p=>p.i===i&&Math.abs(p.u-x)<2.028))continue
      window(w,s,face,x,1.831,1.382,1.482,residenceSeed(b.id,i,j,1),detail,.051,0x76513b)
    }
    if(detail)for(let y=.804;y<3.52;y+=.197)bays(L,(u,l)=>s.rect(0x865932,u,y,.019,l,.019))
  }
}

function peak(s,x,y,d,width,h,color){
  const apex=s.point(x,y+h,d)
  s.batch.quad(color,s.point(x-.5*width,y,d),s.point(x+.5*width,y,d),apex,apex)
}

// The garage projects beyond the main house on Profsoyuznaya 45.
// Its short gable meets a separate, higher mansard over the rear wing.
function mansard(s,h,detail){
  const ring=(u,d,U,D,y)=>[[u,d],[U,d],[U,D],[u,D]].map(([x,z])=>s.point(x,h+y,z))
  const lower=ring(-6.07,-18.68,5.84,-3.39,.026)
  const upper=ring(-5.41,-18.155,5.33,-4.142,1.591)
  const ridge=ring(-3.951,-16.205,3.737,-6.041,2.273)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    s.batch.quad(0x883728,lower[i],lower[j],upper[j],upper[i])
    s.batch.quad(0x743729,upper[i],upper[j],ridge[j],ridge[i])
  }
  s.batch.quad(0x662f22,...ridge)
  for(const x of [-4.557,-2.059]){
    if(detail){
      s.box(0x60271c,x,h+.767,-3.566,.973,1.045,.506)
      s.rect(0x9e8d77,x,h+.776,-3.294,.732,.803)
      s.rect(0x635658,x,h+.776,-3.28,.573,.696)
    }
  }
  for(const x of [-.205,9.033]){
    s.batch.quad(0x843d2b,s.point(x,h,.178),s.point(x,h,-7.782),
      s.point(4.414,h+.946,-7.782),s.point(4.414,h+.946,.178))
  }
}

function cottage(b,w,s,face,L,i,detail){
  const base=b.h,color=parseInt(b.color.slice(1),16)
  const plank=b.material==='wood',frame=b.id===6439?0xe4d8b8:chalk
  course(face,w,plank?4:b.material==='siding'?5:0,color,L,base*.5,.014,base)
  course(face,w,7,0x66564c,L,.256,.039,.512)
  const pane=(u,j,y=1.838,width=1.192,height=1.449,d=.071)=>{
    window(w,s,face,u,y,width,height,residenceSeed(b.id,i,j,1),detail,d,frame)
    if(!detail)return
    for(const dir of [-1,1]){
      s.rect(frame,u+dir*(width*.5+.039),y,d+.012,.108,height+.21)
      s.rect(frame,u,y+dir*(height*.5+.035),d+.012,width+.23,.104)
    }
    s.rect(frame,u,y+.263,d+.017,width,.046)
    if(plank)s.rect(frame,u,y,d+.023,.043,height)
  }
  if(b.id===23262){
    // Cream piers and a pair of brown overhead doors at Nagornaya 46.
    const main=L-6.63
    for(const x of [.261,main*.5,main-.26]){
      s.box(0xdac6a0,x,base*.5,.089,.37,base,.17)
      if(detail)for(let y=.41;y<base;y+=.549)s.rect(0xf4dfb6,x,y,.182,.49,.179)
    }
    for(let k=0;k<2;k++){
      for(const x of [main*.25,main*.75])pane(x,k,1.965+k*3.012,1.854,1.931)
      pane(main+1.67+3.263*k,k+3,4.652,1.422,1.885)
    }
    peak(s,.5*main,base-.021,.147,main,1.654,0x6d4634)
    peak(s,.5*main,base-.035,.167,main-.532,1.422,0xbd7352)
    s.box(0x744532,L-3.299,2.997,.222,6.581,.354,.496)
    for(const d of [1.71,4.941]){
      s.rect(0x663826,L-d,1.289,.07,2.91,2.578)
      if(detail)for(let j=1;j<=6;j++)s.rect(0x51261d,L-d,j*.351,.088,2.881,.048)
    }
  }else if(b.id===6431){
    const prominent=i===4
    if(prominent){
      const x=.5*L
      peak(s,x,base-.015,.383,L,1.658,0x8f6840)
      peak(s,x,base-.055,.403,L-.48,1.432,0xc1a07e)
      pane(x,1,4.758,3.148,1.872,.135)
      s.rect(0x4c372c,x,1.253,.138,L-.838,2.496)
      s.box(0x664234,x,2.929,.309,L+.075,.328,.737)
    }else{
      for(let j=0;j<3;j++)for(let k=0;k<2;k++)
        pane((j+.5)*L/3,k*3+j,1.967+k*2.813,1.367,1.675)
    }
    for(const x of [.147,L-.143])s.box(0x9b7755,x,base*.5,.109,.266,base,.227)
    s.box(0x956a43,L*.5,base-.285,.097,L,.351,.245)
  }else if(b.id===6410){
    const x=L-3.672
    s.rect(0x923c30,x,3.101,.073,7.344,.374)
    s.rect(0x6a2a27,L-2.807,1.373,.082,3.849,2.746)
    if(detail)for(let j=1;j<=7;j++)s.rect(0x673732,L-2.807,j*.354,.095,3.849,.056)
    for(let j=0;j<2;j++)pane(x-1.128+j*2.256,j+1,4.814,1.85,1.497,.104)
    for(let j=0;j<3;j++){
      pane(1.307+2.251*j,5+j)
      pane(1.307+2.251*j,8+j,4.81)
    }
    s.box(0x8c3931,3.313,2.922,.324,6.655,.281,.756)
    for(const x of [.207,L-.209])s.rect(0xece7d3,x,base*.5,.114,.247,base)
  }else if(b.id===6407){
    if(i===8){
      mansard(s,base,detail)
      peak(s,L*.5,base-.248,.174,L,1.177,0x753f34)
      peak(s,L*.5,base-.327,.196,L-.363,1.017,0xb97e62)
      for(let j=0;j<5;j++)pane(.817+(L-1.634)*j/4,j+1,4.398,1.293,2.173,.182)
      for(const x of [.257,.743]){
        s.rect(0x482e29,L*x,1.283,.086,L*.416,2.566)
        if(detail)for(let n=0;n<10;n++)s.rect(0x533831,L*x,n*.265,.098,L*.416,.033)
      }
      s.box(0x883b2a,.5*L,3.109,.201,L+.283,.249,.411)
    }else for(let j=0;j<3;j++)for(let k=0;k<2;k++)pane((j+.5)*L/3,10*j+k,1.972+k*2.911,1.136,1.618)
  }else if(b.id===6336){
    const g=3.325
    face(w,0,0xa94e35,.5*(L+6.65),base*.5,.044,L-6.65,base)
    s.box(0x743c2e,g,base-.275,.212,6.73,.207,.506)
    for(let j=0;j<3;j++)pane(1.233+2.053*j,j,1.816,.951,1.43)
    pane(7.84,3,1.916,1.369,1.353)
  }else if(b.id===6562){
    // Blue log house and short pale extension facing Engelsa.
    face(w,2,0xd3cfc6,L-2.831,base*.5,.035,5.662,base)
    for(const [j,x]of [1.32,4.087,8.232,11.74].entries())pane(x,j,1.862,j===1||j===2?2.104:1.04)
    s.box(0xe4e4dd,6.64,base-.018,.091,13.32,.174,.323)
  }else if(b.id===6545){
    const c=L*.5
    for(const dir of [-1,1]){
      const x=c+dir*4.43
      face(w,0,color,x,base*.5,.146,4.52,base)
      peak(s,x,base-.059,.175,4.748,1.316,0x514433)
      peak(s,x,base-.059,.19,4.224,1.142,color)
      window(w,s,face,x,1.885,2.278,1.716,residenceSeed(b.id,i,4+dir,1),detail,.223,0x513f38)
    }
    s.rect(0x402b23,c,1.65,.042,3.519,3.29)
    for(const dir of [-1,1])window(w,s,face,c+dir*1.12,1.668,.881,2.923,327+dir,detail,.066,0x553729)
  }else{
    const n=Math.max(Math.round(L/2.451),3)
    const door=b.plot?.edge===i?b.plot.bay:-1
    for(let j=0;j<n;j++){
      const u=(j+.5)*L/n
      if(j===door){
        s.rect(0x594736,u,1.234,.053,1.332,2.468)
        s.rect(0x4e3b2e,u,1.243,.086,1.153,2.241)
      }else pane(u,j)
      if(b.levels===2)pane(u,j+5,4.779)
    }
    for(const x of [.168,L-.162])s.box(0x693f35,x,base*.5,.086,.248,base,.17)
  }
}

const hillFronts={6336:[0],6335:[2],6439:[0],6545:[1],6562:[5],23262:[0],6431:[0,4],6410:[0],6407:[6,8]}

export function lebedevaWall(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  if(b.id===10471)towerB(b,w,s,face,e.length,i,detail)
  else if(b.id===10475)towerA(b,w,s,face,e,i,detail)
  else if(b.id===6420)depot(b,w,s,face,e.length,i,detail)
  else if(b.id===6553)engelCorner(b,w,s,face,e.length,i,detail)
  else if(b.cottageRise&&hillFronts[b.id]?.includes(i))
    cottage(b,w,s,face,e.length,i,detail)
  else if(b.id===370&&i===1)end37(b,w,s,face,e.length,detail)
  else if(halls[b.id]&&b.porches.some(p=>p.i===i))stairSide(b,w,s,face,e,i,detail)
  else return false
  return true
}
