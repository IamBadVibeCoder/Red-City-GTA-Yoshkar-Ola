import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {venueWall} from './venue-parts.js'

const white=0xe6e1d5,slate=0x5c5148,fawn=0xe9be83
const red=0xb65539,rust=0xa44934,sand=0xda9f60,brick=0xbc633f

function gable(w,x,h,size){
  const half=size/2,left=[x-half,h,.286],right=[x+half,h,.286],tip=[x,h+1.231,.286]
  w.box(red,x,h-.73,.141,size,1.739,.323)
  w.batch.quad(red,...[left,right,tip,tip].map(p=>w.point(...p)))
  w.ring(fawn,x,h-.279,.318,.43,.364,16)
  for(const end of [left,right]){
    const rear=[end[0],h,-1.34],ridge=[x,h+1.231,-1.34]
    const q=end===left?[left,tip,ridge,rear]:[tip,right,rear,ridge]
    w.batch.quad(slate,...q.map(p=>w.point(...p)))
    w.bar(fawn,end,tip,.091,4)
  }
}

function frame(g,b,e,i,detail,face){
  const w=venueWall(g,b,detail,e),a=new Wall(g.use('district'),e.x,e.z,e.angle)
  const L=e.length,h=b.h,ochre=b.lesnaya69===23,foot=ochre?1.137:1.284
  const rise=(h-foot-(ochre?1.50:.93))/9
  const n=Math.max(1,Math.round(L/3.67))
  for(let k=0;k<9;k++)for(let j=0;j<n;j++)
    face(a,1,ochre?(k<2?red:sand):brick,(j+.5)*L/n,foot+rise*(k+.5),.004,L/n+.004,rise+.016)
  w.rect(slate,L/2,foot/2,.016,L,foot+.033)
  w.rect(ochre?sand:brick,L/2,h-.745,.017,L,1.506)
  w.rect(fawn,L/2,foot+rise*(ochre?2:1),.027,L,.105)
  w.box(rust,L/2,h-.24,.058,L+.092,.212,.133)
  w.box(slate,L/2,h-.026,.068,L+.094,.09,.149)
  if(!ochre)w.rect(0xd89651,L/2,h-1.189,.028,L,.722)
  function pane(u,y,z,width,height,layer,bay=false){
    const seed=residenceSeed(b.id,i,Math.floor(u*2),layer)
    w.rect(white,u,y,z-.017,width+.116,height+.116)
    face(a,(bay?30:20)+seed%10,seed%17===2?0xd4c4a4:white,u,y,z,width,height,.951,seed)
    if(detail&&bay)for(const d of [-1,1])w.rect(white,u+width*d*.174,y,z+.014,.036,height+.024)
  }
  function windows(left,right){
    const count=Math.floor((right-left+.72)/3.18)
    for(let n=0;n<count;n++){
      const u=left+(n+.5)*(right-left)/count
      for(let k=0;k<9;k++){
        const y=foot+rise*(k+.53)
        pane(u,y,.095,1.456,1.519,k)
        if(detail&&k<3)w.box(white,u,y-.811,.11,1.772,.076,.162)
      }
    }
  }
  function gallery(x,width,first=0){
    const low=foot+rise*first,top=foot+9*rise
    const front=.69
    w.box(ochre?sand:brick,x,(low+top)*.5,.3,width,top-low,.599)
    for(let k=first;k<9;k++){
      const y=foot+k*rise
      w.rect(ochre?red:brick,x,y+.504,.622,width-.232,.926)
      w.box(0xd8bc94,x,y+.044,.371,width+.078,.095,.747)
      for(const side of [-1,1])pane(x+side*width*.229,y+rise-.934,front,width*.445,1.672,k,true)
    }
    w.box(slate,x,top+.043,.369,width+.127,.152,.856)
    if(first)w.box(slate,x,low-.078,.372,width+.174,.167,.857)
  }
  return {w,L,h,foot,rise,pane,windows,gallery}
}

// No. 18 is the red-brick building north of Molodyozhnaya. Each flight
// is slightly set back from the two glazed stacks on either side.
function north(panel,centres,front){
  const {w,L,rise,h,foot,pane,windows,gallery}=panel
  let previous=.04
  for(const x of centres){
    windows(previous,x-7.08)
    previous=x+7.08
    for(const dir of [-1,1]){
      gallery(x+dir*4.697,4.413)
      if(w.detail){
        w.cylinder(0x915040,x+dir*2.311,.41,.154,.068,h-.739,.068,6)
        w.box(0x854830,x+dir*2.311,h-.31,.157,.266,.156,.198)
      }
    }
    w.rect(0x98482d,x,(h+.315)/2,.095,3.985,h-.515)
    w.box(0x99432c,x,h-.241,.082,4.1,.531,.267)
    for(let k=0;k<8;k++)pane(x,foot+rise*(k+1),.177,1.079,1.491,k)
    if(!front)pane(x,foot+rise*.408,.166,1.084,1.361,0)
    w.rect(0x5f4e3e,x,h-1.397,.161,.916,.53)
  }
  windows(previous,L-.04)
}

function south(panel,entries){
  const {w,L,h,foot,rise,pane,windows,gallery}=panel
  const gap=4.94
  let previous=.1
  for(const door of entries){
    const x=door-gap
    windows(previous,x-7.765)
    previous=door+2.787
    w.rect(rust,x,h*.499,.059,3.278,h-.207)
    for(const side of [-1,1]){
      const u=x+side*1.617
      w.box(red,u,h*.5,.123,.307,h,.238)
      if(w.detail)w.cylinder(0x946852,u,.311,.286,.061,h-.528,.061,6)
    }
    gable(w,x,h,4.37)
    for(let k=0;k<8;k++)pane(x,foot+rise*(k+.994),.151,1.237,1.491,k)
    gallery(x-gap,5.183)
    gallery(door,5.183,1)
  }
  windows(previous,L-.1)
}

function west(panel){
  const {w,L,h,foot,rise,pane}=panel
  // Full-width loggias, split at the two piers either side of each
  // pediment. The side walls keep the red return around the cream bricks.
  for(const j of [0,1]){
    const a=j*L/2,width=L/2,step=width/5
    for(let n=0;n<5;n++){
      const u=a+step*(n+.5)
      w.box(sand,u,(h-1.5+foot)/2,.116,step-.048,h-1.5-foot,.294)
      for(let k=0;k<9;k++){
        const y=foot+k*rise
        w.rect(k<2||n===2?rust:sand,u,y+.536,.286,step-.063,1.037)
        w.box(white,u,y+.025,.154,step-.054,.065,.411)
        for(const z of [-1,1])pane(u+z*step*.235,y+rise-.924,.335,step*.441,1.642,k,true)
      }
    }
    for(const side of [-1,1]){
      const u=a+width*(.5+.296*side)
      w.box(red,u,h*.5,.257,.706,h+.091,.542)
      w.rect(sand,u,h*.5,.536,.318,h-.1)
    }
    gable(w,a+width*.5,h,5.86)
  }
}

export function lesnayaWalls69(g,b,e,i,detail,face){
  const panel=frame(g,b,e,i,detail,face),{w,h,L,foot,rise}=panel
  const first=b.lesnaya69===18
  if(i===1){
    const u=b.porches.map(p=>p.u)
    return first?north(panel,u,true):south(panel,u)
  }
  if(i===3)return first?north(panel,b.porches.map(p=>L-p.u).reverse(),false):west(panel)
  // The ends are blank brick walls. No stacked balcony strip there.
  const ends=first?[.89,L-.89]:[2.26,L-2.26]
  for(const x of ends)w.rect(first?0xb45839:rust,x,(h+foot)/2,.046,first?.572:.494,h-foot)
  if(first)return
  w.rect(red,L/2,.516*h,.052,3.727,h*.968)
  w.rect(sand,L/2,.468*h,.067,2.528,h*.753)
  w.rect(red,L/2,.468*h,.086,1.683,h*.753)
  for(const n of [2,8])w.rect(fawn,L/2,foot+rise*n,.107,L,.152)
  gable(w,L/2,h,4.849)
}
