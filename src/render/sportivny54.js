import {Wall} from './masonry.js'
import {bays,course} from './grade-bands52.js'

const red=0xb66040,cream=0xe6bc81, grout=0xa49b90

// Unoccupied buildings. The open slabs of the upper floors do not get
// apartment lights. The ground-floor wing of position 8 masks the bottom
// part of the shared elevation, but not the fourteen-storey wall above.
export function unfinishedWall(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const L=e.length,low=b.party[i]||0,H=b.h,n=b.levels
  const nine=b.sportPosition===9,tall=n===14
  const end=tall&&(L<12||nine&&L<19&&i!==0||!nine&&L<16)
  const tint=nine?red:cream
  const step=Math.max(1,Math.round(L/(end?4:n===1?4.7:5.21))),span=L/step
  const rise=(H-.5)/n
  for(let k=0;k<n;k++){
    const y=k*rise,base=Math.max(low,y),height=y+rise-base
    if(height<=0)continue
    const light=nine?k%5===3:k%6<2
    const field=tall?(light?cream:red):n===1?0x5f4b3c:0xc19870
    for(let j=0;j<step;j++){
      const c=(j+.5)*span
      face(w,0,field,c,base+.5*height,0,span,height)
      if(end||height<1.6)continue
      const glazed=!nine&&k<4&&k>0&&(k===1||j%3===0)
      const opening=span*(n===2?.489:j%4===2?.64:.848),h=height*(n===1?.79:.56),y0=base+height*.622
      s.rect(0x302928,c,y0,.024,opening,h)
      if(glazed)face(w,23,0xe3e0d8,c,y0,.043,opening-.096,h-.096,.91)
      else if(detail){
        s.rect(0x52443b,c,y0-h*.274,.037,opening*.95,h*.424)
        if((j+2*k)%5===0)s.rect(0x826b57,c+opening*.23,y0,.05,.083,h)
      }
    }
    if(detail&&L>2.25)course(face,w,7,grout,L,y+rise-.064,.051,.128)
  }
  course(face,w,0,tint,L,H-.25,0,.5)
  if(tall&&L>3.9){
    for(let j=end?1:0;j<=step;j++){
      if(end&&j===step)break
      const side=j===0||j===step
      const width=side?.28:j%5===2?.96:.448
      const c=j*span+(side?(j===0?.14:-.14):0)
      if(detail)s.box(j%5===2?red:tint,c,(H+low)*.5,.072,width,H-low,.162)
      else s.rect(j%5===2?red:tint,c,(H+low)*.5,.053,width,H-low)
    }
  }
  if(detail)bays(L,(c,l)=>s.box(grout,c,H-.05,.093,l,.1,.218))
}

const brick=0xb65b41,gold=0xd39844
const white=0xe9e5d7
const panels={tint:0xd9d3bd,stone:0x856254,panel:true,base:true,glass:0xe9dfce,door:0x713830,flatCap:0x6a6860}
const cinnamon={tint:brick,stone:0x863e30,ochre:gold,glass:0xe4ddcd,base:true,door:0x542c26,flatCap:0x685655}
const boulevard='бульвар 70-летия Победы в Великой Отечественной Войне, '
export const sportFronts={
  30037:{...panels,address:'улица Петрова, 21',tint:0xd8d4cb,panel:false,ochre:red,glass:0xf0f0eb},
  299:{...panels,address:'бульвар Ураева, 9А',tint:0xc9baa1},
  23673:{...panels,address:'улица Петрова, 20/1',tint:0xddd5bb,stone:0xad6d59},
  23215:{...cinnamon,address:'улица Воинов-Интернационалистов, 32Б',tint:gold},
  23109:{...cinnamon,address:boulevard+'6'},
  21031:{...cinnamon,address:boulevard+'7А',tint:gold,stone:0x493733},
  23126:{...cinnamon,address:boulevard+'7Б',tint:gold},
  19133:{...cinnamon,address:boulevard+'6А'},
  23138:{...cinnamon,address:boulevard+'4Б'},
  23676:{...cinnamon,address:boulevard+'8'}
}

export function sportHood(w,p,b,h){
  // The actual entrance has a deep ribbed metal fascia under a strip
  // of yellow brick, spanning both the main door and the service hatch.
  const length=b.id===23676&&p.stairNo===4?4.12:4.85
  w.box(0x735b50,0,h+2.493,.924,length,.124,1.9)
  w.box(0xd7d3c9,0,h+2.72,1.872,length,.392,.094)
  for(const sign of [-1,1])w.box(0xc8cac4,sign*(length/2-.039),h+2.72,.929,.078,.392,1.933)
  const n=Math.round(length/.143)
  for(let j=0;j<n;j++)
    w.rect(0x9a9891,length*((j+.5)/n-.5),h+2.72,1.922,.024,.386)
}

function ribbon(w,s,face,u,y,width,height,seed,detail){
  const n=detail?Math.max(3,Math.round(width/1.26)):2
  s.rect(0x5c5148,u,y,.056,width,height)
  for(let j=0;j<n;j++){
    const c=u+width*((j+.5)/n-.5)
    face(w,20+(seed+j)%9,seed%17===2?0xd4c0ac:white,c,y,.069,width/n-.033,height-.073,.968,seed)
  }
  if(detail)s.box(white,u,y-height*.5-.021,.082,width+.094,.077,.149)
}

// A projecting band set in a silicate brick return. Ground level stays
// entirely open beside the shop and apartment stairs.
function ends21(w,s,face,L,H,detail){
  const span=L*.866,rise=(H-.68)/9
  for(let k=0;k<9;k++){
    const y=.68+(k+.5)*rise
    bays(L,(u,l)=>face(w,0,0xddd7c8,u,y,0,l,rise))
    ribbon(w,s,face,L/2,y+.232,span,1.729,23+k,detail)
    if(detail)bays(span,(u,l)=>s.box(0xd9d6ce,u+(L-span)*.5,y+rise*.475,.09,l,.092,.183))
  }
  for(const sign of [-1,1]){
    s.rect(red,L/2+sign*L*.468,H*.5,.087,L*.056,H)
    if(detail)s.cylinder(0x99523c,L/2+sign*L*.444,.24,.163,.068,H-.315)
  }
}

// Warm yellow surrounds and stepped brick eyebrows above the two
// staircases. Keep the highest course inside the parapet silhouette.
function sportStair(s,u,bay,H,base,rise,detail){
  const red=0xad5032,sub=0x9a442c,half=.447*bay
  for(const sign of [-1,1]){
    s.rect(red,u+sign*half,H*.5,.087,.575,H)
    if(detail){
      s.box(sub,u+sign*(half-.212),H*.5,.103,.124,H,.088)
      s.box(0xcd754b,u+sign*(half+.129),H*.5,.103,.077,H,.09)
    }
  }
  for(let k=1;k<9;k++){
    const y=base+k*rise
    s.rect(red,u,y+.105,.107,2*half,.253)
    if(detail)s.rect(0xe4b164,u,y+.266,.115,2*half-.211,.067)
  }
  for(let k=0;k<4;k++){
    const width=bay*(1.17-.177*k)
    s.box(k===0?sub:red,u,H-.68+.21*k,.148,width,.231,.186)
    if(detail){
      const offset=width*.39
      for(const sign of [-1,1])s.rect(0xe2a451,u+offset*sign,H-.68+.21*k,.254,.116,.111)
    }
  }
}

function stripedEnd(s,w,face,L,H,base,rise,detail){
  for(let k=0;k<9;k++)course(face,w,0,gold,L,base+(k+.5)*rise,0,rise)
  for(const side of [-1,1]){
    const x=L*(.5+side*.405)
    s.rect(brick,x,H*.5,.056,L*.084,H)
    if(detail)s.box(0x9c4832,x+side*L*.044,H*.5,.073,.185,H,.142)
  }
  for(const k of [1,2,7,8]){
    const y=base+k*rise
    course(face,w,0,brick,L,y,.065,.535)
    course(face,w,0,brick,L,y+.474,.064,.186)
  }
  course(face,w,0,brick,L,H-.304,.079,.601)
}

export function sportResidentialWall(g,b,e,i,detail,face){
  const id=b.id,front=sportFronts[id],edge=b.outerWall?.[i]??i
  if(!front||b.levels<3||edge<0)return false
  const p=b.porches.filter(q=>q.i===edge)
  if(id===21031)for(const d of b.porches){
    if(!d.ref||e.nx*d.nx+e.nz*d.nz<.998)continue
    const u=(d.x-e.x)*e.nz-(d.z-e.z)*e.nx
    if(u>=0&&u<=e.length)p.push({u})
  }
  const striped=id===19133&&(edge===0||edge===2)||id===23109&&(edge===9||edge===18)
  const stepped=id===23126||id===23215
  const giltEnd=id===23126&&(edge===1||edge===3)
  const longGlass=id===299&&edge===3||id===23109&&(edge===13||edge===17)
  const end=id===30037&&(edge===17||edge===13)
  if(!giltEnd&&!end&&!p.length&&!striped&&!longGlass)return false
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const L=e.length,H=b.h,brown=front.ochre===gold
  const base=brown?.826:.68,rise=(H-base)/b.levels
  course(face,w,7,front.stone,L,.5*base,0,base)
  if(giltEnd){
    stripedEnd(s,w,face,L,H,base,rise,detail)
    return true
  }
  if(striped){
    for(let k=0;k<b.levels;k++)
      course(face,w,0,brick,L,base+(k+.5)*rise,0,rise)
    for(let k=0;k<8;k++)course(face,w,0,gold,L,1.32+k*.675,.024,.193)
    for(const dir of [-1,1]){
      const x=L*(.5+dir*.215)
      s.rect(gold,x,H*.556,.053,L*.117,H*.616)
      for(let k=0;k<21;k++)s.rect(brick,x,H*.264+k*H*.029,.063,L*.117,.062)
    }
    if(detail)bays(L,(u,l)=>s.box(0xccb28e,u,base,.086,l,.094,.156))
    return true
  }
  if(end){
    ends21(w,s,face,L,H,detail)
    return true
  }
  const span=brown?4.84:5.07,n=Math.max(1,Math.round(L/span)),width=L/n
  const doorCenters=b.doors.map(d=>d.porch||d).filter(d=>e.nx*d.nx+e.nz*d.nz>.995&&
    Math.abs((d.x-e.x)*e.nx+(d.z-e.z)*e.nz)<.1).map(d=>(d.x-e.x)*e.nz-(d.z-e.z)*e.nx)
  for(let j=0;j<n;j++){
    const u=(j+.5)*width,stair=p.some(q=>Math.abs(u-q.u)<width*.5)
    const glass=!stair&&(stepped||id===299||j%4!==1)
    for(let k=0;k<b.levels;k++){
      const y=base+(k+.5)*rise
      const color=id===21031&&k<2?0x684940:stepped?k===0?0xc38d62:gold:brown?(id===23138&&k%3===0?gold:brick):front.tint
      face(w,front.panel?2:0,color,u,y,0,width,rise)
      if(!k&&id===299&&edge===3&&j===3){
        s.rect(0x75392e,u,1.337,.112,1.762,2.664)
        continue
      }
      if(!k&&doorCenters.some(x=>Math.abs(x-u)<width*.5+1.93))continue
      const seed=id+j*7+k*31
      if(glass)ribbon(w,s,face,u,y+.224,width*.918,1.676,seed,detail)
      else{
        const size=stair?1.424:1.961
        face(w,21+seed%9,white,u,y+.107,.044,size,1.584,.958,seed)
        if(detail)s.box(0xd8d2c7,u,y-.704,.071,size+.09,.08,.173)
      }
    }
    if(stair&&stepped)sportStair(s,u,width,H,base,rise,detail)
    if(stepped&&detail&&!stair)for(let k=1;k<9;k++){
      const v=base+rise*k
      s.rect(brick,u,v-.034,.108,width-.027,.149)
    }
    if(brown&&j){
      const x=width*j
      s.rect(id===23138?0x923925:gold,x,H*.5,.08,.24,H)
      if(detail&&j%3===1)s.cylinder(0x834934,x,.147,.169,.063,H-.29)
    }
  }
  if(brown&&!stepped){
    course(face,w,0,gold,L,base+rise-.09,.082,.172)
    course(face,w,0,gold,L,base+rise+.165,.082,.124)
  }
  if(detail)bays(L,(u,l)=>{
    s.box(0xbaa99a,u,base,.071,l,.091,.156)
    s.box(white,u,H-.11,.188,l,.171,.398)
  })
  return true
}
