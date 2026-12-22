import {Wall} from './masonry.js'
import {bays,course} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'
import {storefronts} from './retail.js'

const brick=0xb76145,amber=0xd4a15b,white=0xe6e1d7,plum=0x5c3025,pipe=0xbc903d
const avenue='Воскресенский проспект, '
const clay={tint:brick,stone:0x9c4939,ochre:amber,glass:white,base:true,door:0x3e241e,flatCap:0x7d7770}

export const voskresenskyFronts={
  19127:{...clay,address:avenue+'1'},
  19128:{...clay,address:avenue+'1'},
  23108:{...clay,address:avenue+'1А'},
  23139:{...clay,address:avenue+'3'}
}

// The main double door sits almost flush in the opening. The window
// above is glazed even where the door below has opaque steel leaves.
export function transom(w,h){
  w.box(0xd0cec0,0,h+2.606,.09,1.81,.604,.19)
  w.rect(0x3b4142,0,h+2.603,.194,1.697,.501)
  for(const u of [-.462,0,.462])w.rect(0x1d2121,u,h+2.603,.204,.031,.509)
  w.box(0xa6a59b,0,h+2.934,.095,1.971,.083,.231)
}

function gas(w,L,entries){
  const y=3.403
  let at=0
  for(const p of entries){
    const l=p.u-1.11,r=p.u+1.11
    w.bar(pipe,[at,y,.153],[l,y,.153],.047)
    w.bar(pipe,[l,y,.153],[l,y+.637,.153],.047)
    w.bar(pipe,[l,y+.637,.153],[r,y+.637,.153],.047)
    w.bar(pipe,[r,y+.637,.153],[r,y,.153],.047)
    at=r
  }
  w.bar(pipe,[at,y,.153],[L,y,.153],.047)
}

function ribbon(w,s,face,u,y,width,seed,light,detail){
  const panes=detail?Math.max(2,Math.round(width/1.53)):1
  const pitch=width/panes
  s.rect(0x553b31,u,y,.056,width+.064,1.739)
  for(let j=0;j<panes;j++)
    face(w,20+(seed+j)%9,white,u+pitch*(j-(panes-1)*.5),y,.076,pitch-.025,1.641,.964,light)
  if(detail)s.box(white,u,y-.852,.118,width+.085,.086,.238)
}

function hatch(s,u){
  s.rect(plum,u,.437,.055,1.489,.643)
  const l=u-.775,r=u+.775
  s.batch.quad(0xd8c9a9,s.point(l,.452,.423),s.point(r,.452,.423),s.point(r,.8,.036),s.point(l,.8,.036))
  for(const a of [l,r])s.bar(0x7c5c48,[a,.431,.421],[a,.773,.032],.032)
  s.box(0x816341,u,.424,.425,1.563,.072,.054)
}

// Eight strips of recessed white glass meet the champagne brickwork on
// the two bays of the avenue frontage. The retail units still own the
// ground-floor displays, so the balcony rhythm starts one floor up.
function avenueBay(g,w,s,b,e,i,detail,face){
  const H=b.h,L=e.length,rise=(H-4.45)/6,half=L*.197
  const display=detail?storefronts(g,b,e):null
  const span=L/4
  for(let j=0;j<4;j++){
    const u=(j+.5)*span
    face(w,0,brick,u,1.907,0,span,3.814)
    if(!display?.(s,u,span,3.814))
      face(w,25+j,white,u,1.735,.044,span-.274,2.38,.954)
    for(let k=0;k<6;k++){
      const y=3.814+(k+.5)*rise,inner=j===1||j===2
      const seed=i*17+j*31+k*23,light=residenceSeed(b.id,i,j,k+1)
      face(w,0,inner?amber:brick,u,y,0,span,rise)
      if(!inner)ribbon(w,s,face,u,y+.174,span-.182,seed,light,detail)
      else{
        face(w,21+seed%9,white,u,y+.172,.058,span*.722,1.68,.964,light)
        s.rect(brick,u,y-1.014,.06,span-.292,.784)
        if(detail)s.box(white,u,y-.717,.094,span*.759,.085,.198)
      }
    }
  }
  course(face,w,0,brick,L,H-.318,.017,.636)
  for(const j of [1,2,3])s.box(brick,j*span,(H+3.711)*.5,.086,.278,H-3.711,.168)
  const c=L*.5
  s.box(0xaa4d31,c,H+.067,.148,L*.579,1.684,.312)
  s.rect(amber,c,H+.067,.315,2*half,1.51)
  s.arch(0xb06539,c,H-.691,.326,half,1.017,.865)
  s.box(0xc29d79,c,H+.947,.135,L*.593,.092,.464)
}

export function voskresenskyWall(g,b,e,i,detail,face){
  const L=e.length,H=b.h
  const arch=(b.id===19127||b.id===19128)&&i===5
  const porch=b.porches.filter(q=>q.i===i).sort((a,b)=>a.u-b.u)
  const bay=b.id===23139&&(i===16||i===20)
  if(!arch&&!bay&&!porch.length)return false
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  if(arch){
    // No doors or loggias look into the 2.2 m wide pedestrian passage.
    course(face,w,7,0x966049,L,.413,0,.826)
    course(face,w,0,brick,L,(H+.826)/2,0,H-.826)
    return true
  }
  if(bay){
    if(i===16&&g.world?.sites?.arenaParking?.shelter)arenaShelter(g,g.world.sites.arenaParking.shelter,detail)
    avenueBay(g,w,s,b,e,i,detail,face)
    return true
  }
  const yellow=b.id===23108,base=.784,rise=(H-base)/b.levels
  const n=Math.max(1,Math.round(L/(yellow?4.12:3.817))),width=L/n
  course(face,w,0,0xa94e37,L,base/2,0,base)
  for(let j=0;j<n;j++){
    const u=width*(j+.5),stairs=porch.some(p=>Math.abs(p.u-u)<=width*.5)
    const glazed=!stairs&&(yellow?j%4!==1:j%3===0)
    for(let k=0;k<b.levels;k++){
      const y=base+(k+.5)*rise
      const trim=glazed&&(yellow?j%5!==0:k%3===2)
      face(w,0,trim?amber:brick,u,y,0,width,rise)
      if(k===0&&porch.some(p=>Math.abs(p.u-u)<=(glazed?width*.5+1.23:2.24)))continue
      const seed=b.id+i*19+j*7+k*31,light=residenceSeed(b.id,i,j,k)
      if(glazed)ribbon(w,s,face,u,y+.046,width-.185,seed,light,detail)
      else{
        const size=stairs?1.39:2.027
        face(w,20+seed%9,white,u,y+.048,.044,size,1.67,.975,light)
        if(detail)s.box(white,u,y-.818,.096,size+.151,.086,.163)
      }
      if(detail&&k===0&&yellow&&(j%3===1||j===n-1))hatch(s,u)
    }
    if(j&&yellow)s.box(0xaf503c,j*width,H*.5,.066,.235,H,.154)
  }
  if(yellow){
    course(face,w,0,amber,L,3.456,.026,.568)
    if(detail)gas(s,L,porch)
  }
  if(detail)bays(L,(u,l)=>s.box(0xd4c0af,u,H-.085,.117,l,.165,.266))
  return true
}

// Mapped passenger platform 214. Keep the route sign and bin in the
// transport layer. The orange panels are the street-facing backboard.
function arenaShelter(g,frame,detail){
  const w=new Wall(g.use(detail?'details':'plain'),frame.x,frame.z,frame.angle)
  const steel=0x383635,trim=0x84442a,board=0xc87733
  for(const a of [-2.772,2.772]){
    for(const d of [-.876,.892])w.box(steel,a,1.235,d,.103,2.47,.098)
    w.box(steel,a,.386,0,.074,.091,1.724)
    w.box(0x697074,a,1.23,0,.046,1.524,1.72)
    w.box(0x805d40,a,1.393,0,.084,.085,1.72)
    if(detail){
      w.box(steel,a,2.179,.227,.072,.054,1.369)
      w.box(0xd0bea1,a,1.354,-.181,.065,.948,.767)
    }
  }
  w.box(steel,0,2.397,0,5.668,.114,1.963)
  // Slightly crowned sheets over the shallow steel frame.
  for(let i=0;i<8;i++){
    const d=(i-3.5)*.298+.055,y=2.72-.133*d*d
    w.box(0x975032,0,y,d,6.03,.095,.305)
    if(i===0||i===7)w.box(trim,0,y-.059,d,6.061,.132,.188)
  }
  w.box(0x925332,0,1.341,-.878,5.478,1.989,.093)
  for(const a of [-1,0,1]){
    w.box(board,a*1.806,1.341,-.878,1.756,1.928,.109)
    if(detail){
      w.box(0xb46734,a*1.806-.56,1.381,-.878,.065,1.713,.118)
      w.box(0xdb924b,a*1.806,1.947,-.878,1.665,.058,.119)
    }
  }
  for(const u of [-1.59,0,1.59])w.box(steel,u,.226,-.538,.111,.451,.328)
  for(const d of [-.68,-.512,-.344])
    w.box(0x76513a,0,.432,d,3.682,.098,.145)
}
