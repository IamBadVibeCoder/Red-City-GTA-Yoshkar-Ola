import {Wall} from './masonry.js'
import {venueWall,caption,steps} from './venue-parts.js'
import {entryFrame} from './arrival-parts.js'
import {residenceSeed} from './home-lights.js'

const metal=0x5e5956,white=0xece7df,grout=0x7d746d
const bases={1175:0x80776f,1016:0xaa8480,1014:0x87bcb9,1110:0x868986}
const boards=[0xc9cbc5,0xb7b5af,0x6a9490,0x969da0,0xbcbeb4,0x80483b,0xabb9bd,0xddd8ca]
const pane=[0xefe9dc,0xf6f5ee,0x92816f,0xf5f2e9,0xc8c7c0,0x795b46]

// Fit the panel joints to the stair landings. The intervals vary even
// between adjacent entrances, so an evenly repeated grid misses doors.
function divisions(length,front){
  const cells=[]
  const fill=(a,b)=>{
    const count=Math.round((b-a)/3.17)
    for(let i=0;i<count;i++)cells.push({u:a+(b-a)*(i+.5)/count,width:(b-a)/count})
  }
  let x=0
  for(const p of front){
    fill(x,p.u-1.52)
    cells.push({u:p.u,width:3.04,landing:true})
    x=p.u+1.52
  }
  fill(x,length)
  return cells
}

function window(w,v,face,u,y,width,height,seed,side=.06,trim=pane[seed%6]){
  if(w.detail){
    w.rect(0x625e58,u,y,side-.022,width+.2,height+.187)
    w.rect(trim,u,y,side-.01,width+.122,height+.115)
    w.rect(trim,u+(seed%4===0?-.13:.038)*width,y,side+.013,.055,height)
    w.box(0xc5c3bb,u,y-height*.5-.064,side+.043,width+.189,.046,.169)
  }
  face(v,20+seed%10,0xe6e5e0,u,y,side,width,height,1,seed)
}

function balcony(w,v,face,u,y,width,seed,last,tower){
  const depth=tower?1.147:.942
  const colored=tower?seed%3===0?0xc1aa86:0xd9d7c8:boards[seed%boards.length]
  w.box(0x938a7f,u,y,depth*.5,width+.113,.173,depth+.103)
  w.box(colored,u,y+.576,depth-.037,width,.938,.102)
  for(const k of [-1,1])w.box(colored,u+k*(width/2-.028),y+.564,depth*.5,.062,.986,depth)
  if(last)w.box(metal,u,y+2.768,depth*.5,width+.139,.087,depth+.17)
  if(w.detail){
    w.box(white,u,y+1.045,depth-.011,width+.031,.07,.131)
    for(let j=1;j<=6;j++)w.rect(0x86857b,u,y+.122+j*.126,depth+.017,width-.077,.017)
  }
  if(seed%8===1&&!tower){
    window(w,v,face,u,y+1.549,1.81,1.615,seed)
    return
  }
  const trim=pane[Math.floor(seed/4)%6]
  w.box(trim,u,y+1.884,depth-.016,width,1.63,.068)
  for(let k=0;k<2;k++){
    const c=u+(k-.5)*width*.494
    face(v,20+(seed+k)%10,0xdedfdc,c,y+1.891,depth+.021,width*.461,1.515,1,seed)
    if(w.detail)w.rect(trim,c,y+1.891,depth+.036,.055,1.519)
  }
  for(const k of [-1,1]){
    w.box(0x5f6769,u+k*(width/2-.039),y+1.88,depth*.5,.037,1.63,depth)
    if(w.detail)w.box(trim,u+k*(width/2-.033),y+1.88,.069,.083,1.646,.085)
  }
}

function slab(w,v,face,b,i,L){
  const end=L<16,h=b.h,base=.961,floor=(h-base-.315)/5
  const front=b.porches.filter(p=>p.i===i).sort((a,b)=>a.u-b.u)
  const cells=divisions(L,front)
  const sideColor=b.id===1014?0xc3bfb9:b.id===1175?0xb7b7ba:0xbdb9ba
  function courtyardBay(j){
    // At No. 30 the balcony on the left of the stairway is separated
    // from the landing by two windows. At No. 32 the bay flanks it.
    if(b.id===1016)return cells[j-1]?.landing||cells[j+3]?.landing&&!cells[j+1]?.landing
    return cells[j-1]?.landing||b.id===1014&&cells[j+1]?.landing
  }
  for(const [j,{u,width,landing}]of cells.entries()){
    w.rect(bases[b.id],u,base*.5-.07,.023,width+.008,base+.14)
    w.rect(0x857a70,u,base,.037,width,.069)
    w.rect(grout,u-width*.5,h*.5+.4,.026,.057,h-base)
    for(let k=0;k<5;k++){
      const y=base+k*floor
      face(v,2,sideColor,u,y+floor*.5,0,width+.008,floor+.015)
      if(k)w.rect(grout,u,y,.015,width+.006,.059)
      const seed=residenceSeed(b.id,i,j,k)
      if(landing){
        if(k<4)window(w,v,face,u,y+2.008,1.432,.775,seed,.063,0xb7b5b2)
        continue
      }
      if(end&&j!==1&&j!==cells.length-2)continue
      const glazed=!end&&k>0&&width>2.58&&
        (front.length?courtyardBay(j):j%5===1||j%5===3)
      if(glazed)balcony(w,v,face,u,y,Math.min(width-.222,3.126),seed,k===4,false)
      else window(w,v,face,u,y+1.426,j%5===2?1.728:1.425,1.444,seed)
    }
    if(!landing&&j%3===1){
      w.rect(0x564f49,u,.464,.036,.761,.392)
      if(w.detail)for(let k=-2;k<=2;k++)w.rect(grout,u+.116*k,.464,.064,.022,.382)
    }
    if(front.length&&w.detail){
      const pipe=0xa98c45
      w.box(pipe,u,3.851,.206,width+.026,.066,.059)
      if(j%2===0)w.box(metal,u,3.822,.122,.043,.041,.217)
    }
  }
  w.rect(0x88867f,L/2,h-.165,.012,L,.334)
  if(w.detail)for(const p of front){
    w.box(grout,p.u,h+.38,-1.647,1.316,.842,.75)
    w.box(metal,p.u,h+.844,-1.647,1.466,.103,.854)
    w.rect(0x46403d,p.u,h+.586,-1.257,1.02,.216)
    if(p.stairNo%2===0)w.box(0x8e8982,p.u-1.24,2.088,.118,.053,3.562,.067)
  }
}

// Nine storeys. The middle of the photographed north face has a
// narrow stack of landing windows between two wide glazed stacks.
function tower(w,v,face,b,i,L){
  const h=b.h,floor=(h-1.28)/9
  const side=i%2===1,frame=0xe3e4dc
  for(let j=0;j<5;j++){
    const u=L*(j+.5)/5
    w.rect(0x93534b,u,.394,.021,L/5+.008,.914)
    for(let k=0;k<9;k++){
      const y=.845+k*floor,seed=residenceSeed(b.id,i,j,k)
      face(v,2,0xecf5f4,u,y+floor*.5,0,L/5+.009,floor+.021)
      if(!side&&j===2){
        if(k<8)window(w,v,face,u,y+2.065,1.242,1.087,seed,.075,frame)
      }else if(!side&&(j===1||j===3)&&k)balcony(w,v,face,u,y,3.478,seed,k===8,true)
      else if(!side||j!==2)window(w,v,face,u,y+1.401,1.778,1.48,seed,.074,frame)
    }
  }
  w.rect(0xd0cec6,L/2,h-.231,.018,L,.483)
  w.box(metal,L/2,h-.044,.079,L+.119,.088,.182)
  if(i===0){
    w.box(0xbfbeb6,L/2,h+.713,-7.12,3.966,1.509,4.181)
    w.box(metal,L/2,h+1.494,-7.12,4.16,.116,4.372)
  }
}

function nursery(w,v,face,b,i,L){
  const count=i%2===1?4:15
  const trim=0x5389a2
  for(let j=0;j<count;j++){
    const u=L*(j+.5)/count,width=L/count
    for(let k=0;k<2;k++){
      const y=k*3.052
      face(v,1,0xe7e2d9,u,y+2.048,.002,width+.006,3.11)
      if(!k&&i===1&&j===1)continue
      if(!k&&i===2&&(j===3||j===11)){
        w.box(0x305490,u,1.087,.058,1.511,2.192,.134)
        w.box(0x7d8285,u,2.293,.713,2.199,.091,1.455)
      }else{
        const tint=i===1||j%3===1?trim:white
        window(w,v,face,u,y+1.986,1.937,1.733,residenceSeed(b.id,i,j,k),.089,tint)
        if(w.detail)w.rect(tint,u,y+2.376,.113,1.963,.067)
      }
    }
    w.rect(i===1?0x529cca:0x9c9b9d,u,.251,.022,width+.01,.78)
  }
  w.rect(0xb4b3b0,L/2,b.h-.143,.018,L,.313)
  w.box(metal,L/2,b.h-.046,.127,L+.123,.091,.309)
}

export function kyrliWall74(g,b,e,i,detail,face){
  const w=venueWall(g,b,detail,e),v=new Wall(g.use('district'),e.x,e.z,e.angle)
  if(b.id===252)return nursery(w,v,face,b,i,e.length)
  if(b.id===958)return tower(w,v,face,b,i,e.length)
  return slab(w,v,face,b,i,e.length)
}

export function kyrliPorch74(g,p,b){
  const w=entryFrame(g,p,true)
  const s=p.stairs||g.world.steps(p.x+.956*p.nx,p.z+.956*p.nz)
  const h=s?.height||0
  if(s)steps(w,0,s,b.id===252,b.id===252?0x81b2d0:0xb1aaa5)
  if(b.id===252){
    w.box(0x434a5b,0,h+1.07,.064,1.5,2.136,.129)
    w.rect(0x214781,0,h+1.047,.149,1.316,2.097)
    w.box(white,.491,h+1.035,.172,.037,.355,.087)
    w.box(0xb5b0aa,0,h+2.332,.794,4.237,.164,1.647)
    for(const k of [-1,1])w.cylinder(0x507358,k*1.911,0,1.409,.049,3.02,.048,7)
    caption(w,1.336,h+1.573,.133,.955,.559,'ДЕТСКИЙ САД №67','#9e312b','#fff7d6')
    caption(w,1.336,h+1.102,.139,1.091,.284,'КОЛОКОЛЬЧИК','#275894','#f7f5eb')
    return
  }
  const door=b.id===1014?0x793f35:b.id===1016?0x267670:b.id===958?0x454954:0x484441
  w.box(0x403f3c,0,h+1.067,.095,1.684,2.142,.177)
  w.rect(door,0,h+1.045,.197,1.557,2.098)
  w.rect(0x252623,.346,h+1.045,.215,.024,2.088)
  w.box(0xb5bab8,.171,h+.997,.235,.047,.311,.078)
  w.rect(0x181818,.598,h+1.324,.232,.162,.304)
  w.rect(0x91968e,.598,h+1.374,.249,.102,.107)
  const tint=b.id===1016?0x25736e:0x69594e
  if(b.id===1014){
    // Folded, sloping metal roof over the red entrance.
    w.batch.quad(0x929496,w.point(-1.361,h+2.433,.013),w.point(1.361,h+2.433,.013),
      w.point(1.361,h+2.214,1.433),w.point(-1.361,h+2.214,1.433))
    for(let j=-4;j<=4;j++)w.bar(0x656865,[j*.329,h+2.437,.018],[j*.329,h+2.221,1.429],.024)
    w.box(0x67696a,0,h+2.212,1.427,2.776,.059,.069)
  }else w.box(0x848582,0,h+2.299,.669,2.674,.109,1.403)
  for(const k of [-1,1]){
    w.cylinder(tint,k*1.167,0,1.078,.042,h+2.266,.042,6)
    w.bar(tint,[k*1.166,h+2.201,.831],[k*1.166,h+1.936,1.078],.052)
  }
  caption(w,-.539,h+1.857,.239,.373,.224,String(p.stairNo||p.ref||1),'#234476','#fffef7')
  if((p.stairNo||1)===1)caption(w,-1.211,h+1.673,.094,.544,.315,b.kyrli74,'#234476','#fffef7')
}
