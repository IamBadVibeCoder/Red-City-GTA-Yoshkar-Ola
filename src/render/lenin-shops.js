import {entranceFrame} from '../geo/civic-square.js'
import {residenceSeed} from './home-lights.js'
import {face,side,cladding,ivory,lead} from './academic-base.js'
import {venueWall,doors,caption,pavement,steps} from './venue-parts.js'
import {tenantProfile} from './retail.js'
import {panel} from './retail-base.js'
import {Wall} from './masonry.js'
import {AC} from './crossroads.js'

const black=0x303636,grey=0x919592,sand=0xcfbcac,stone=0xbeb9ad
const cream=0xedece3,red=0xa12731,forest=0x07724b
const designs={
  68:[forest,4.122],69:[0x714931,3.717],70:[0x175e9d,2.184],
  71:[0x252730,4.317],72:[0x19191c,5.264],73:[0x4c4272,2.814],
  74:[0x232225,4.178,'#f1ce7b'],75:[0x342c2b,2.877],76:[0x953054,2.811],
  78:[0x672645,3.611],79:[red,5.408],80:[forest,3.252],81:[0x285594,3.961],
  1001:[0x008369,3.121],1002:[0x2170a4,2.601],1003:[0x008571,2.98],
  1272:[0x118978,3.071],1273:[black,4.684,'#f5d365'],
  2325:[0x84633e,5.198],2326:[0x027364,4.232],
  2327:[0xbb2831,4.854],2328:[0x623936,3.693],2329:[0xa32b33,3.615],2330:[0x207756,3.622],2331:[red,3.777],
  7578:[0x123361,2.836],7579:[0xb97031,4.514],7580:[0xeee9dc,4.866,'#9e3026'],
  7581:[0x205d39,3.727],7582:[0xa72a35,3.756],7583:[0x92445d,4.79]
}
const hex=c=>'#'+c.toString(16).padStart(6,'0')
function shopSign(w,d,x,y,z,width,height,i=0){
  const [col=0x47535d,,ink='#fff6de']=designs[d.id]||[]
  const c=d.tenants[i]?.name==='ВкусВилл'?0x0c8942:[col,0x195897,0xb63329][i]
  w.box(c,x,y,z,width,height,.122)
  if(w.detail){
    const shift=d.id===72?.416:0
    caption(w,x-shift,y,z+.092,width-.049-2*shift,height-.023,d.tenants[i].name,hex(c),ink)
  }
}

export function merchant(g,b,d,detail){
  const w=venueWall(g,b,detail,entranceFrame(d))
  const [accent=0x47535d,W=3.271]=designs[d.id]||[]
  const h=d.stairs?.height||0
  const projection=d.id===70?1.321:d.id===72?1.786:1.027
  const glass=d.id===72?0x9ca7a9:0xc2c3bd
  const doorWidth=d.id===73?1.548:d.id===79?2.387:1.872
  if(h)steps(w,0,d.stairs,true,d.id===72?0xb0765e:0x9f9e96)
  const level=h+.007
  for(const k of [-1,1])w.box(lead,k*(doorWidth*.5+.067),level+1.236,.081,.142,2.513,.222)
  doors(w,0,level,.163,doorWidth,2.468,d.id===70?grey:black,glass)
  if(w.detail){
    const left=-doorWidth*.5+.32,mark=d.id===79?0x187852:accent
    w.rect(mark,left,level+1.754,.226,.389,.464)
    w.rect(cream,left,level+1.748,.241,.331,.301)
    for(let i=0;i<4;i++)w.rect(0x5d5c51,left,level+1.829-.051*i,.258,i===3?.132:.221,.019)
    for(const k of [-1,1]){
      w.rect(mark,k*doorWidth*.248,level+.655,.213,doorWidth*.436,.108)
      w.box(lead,k*.144,level+1.127,.254,.044,.436,.091)
    }
    w.rect(0xffefd7,doorWidth*.38,level+1.754,.273,.152,.071)
  }
  const top=h+2.617
  if(b.firstMay&&d.id!==2331){
    const labels=d.tenants.length
    const raised=4.296
    const sx=d.id===2327?-.249:0
    for(let i=0;i<labels;i++)shopSign(w,d,sx+(i-(labels-1)*.5)*3.916,raised,3.474,W,.703,i)
    if(d.id===2327||d.id===7578){
      w.rect(0xf6f2e7,-1.414,1.732,.171,.563,.87)
      w.box(accent,-1.379,2.264,.157,.779,.193,.055)
      w.rect(accent,-1.431,1.964,.189,.39,.151)
      for(let j=0;j<4;j++)w.rect(black,-1.434,1.742-j*.081,.193,.372,.026)
    }
    if(d.id===7581||d.id===7579||d.id===7578||d.id===7582){
      const shape=d.id===7581||d.id===7579
      const x=-1.372
      w.box(lead,x,2.872,.48,.083,.061,.984)
      const [a,,v]=w.point(x,2.833,1.117)
      if(!shape)w.box(accent,x,2.884,1.17,.179,.714,.687)
      for(const k of [-1,1]){
        const end=venueWall(g,b,detail,{x:a,z:v,angle:w.angle+k*Math.PI*.5})
        if(shape){
          end.ring(accent,0,2.889,.083,.377,0,12)
          end.ring(cream,0,2.889,.097,.365,.314,12)
        }
        end.rect(cream,0,2.89,.116,.346,.28)
        end.rect(accent,0,2.89,.145,.213,.093)
      }
    }
    if(detail){
      // A passer-by beneath the fascia also needs to identify the shop.
      w.box(lead,0,2.964,.212,2.493,.481,.229)
      caption(w,0,2.965,.381,2.443,.45,d.tenants[0].name,hex(accent),designs[d.id]?.[2])
      if(d.id===7581||d.id===7579||d.id===7578||d.id===7582){
        const [X,,Z]=w.point(-1.372,0,1.116)
        for(const k of [-1,1]){
          const end=venueWall(g,b,detail,{x:X,z:Z,angle:w.angle+k*Math.PI*.5})
          const lab=d.id===7578?'ПСБ':d.id===7582?'КАНЦТОВАРЫ':d.id===7581?'СУШИ':'КУХНЯ'
          caption(end,0,2.882,.152,.621,.188,lab,hex(accent))
        }
      }
    }
  }else if(d.id===72){
    w.box(0x986346,-1.769,h*.49,.919,.852,h,1.744)
    w.cylinder(ivory,-1.914,h-.068,.781,.262,2.794,.237,9)
    w.box(lead,-1.201,top,projection*.486,W+.394,.149,projection)
    shopSign(w,d,-1.184,top+.318,projection,W,.719)
    if(detail){
      for(const k of [-1,1])w.ring(cream,.938+k*.176,top+.336,projection+.139,.157,.128,10)
      w.rect(cream,.938,top+.368,projection+.151,.109,.032)
    }
  }else if(d.id===70){
    w.box(steelGrey,0,top,.579,2.873,.164,1.712)
    for(const k of [-1,1])w.bar(lead,[k*1.17,.051,.041],[k*1.412,top+.441,1.31],.038,5)
    shopSign(w,d,0,top+.247,projection+.111,2.863,.685)
  }else if(d.id===79){
    w.box(steelGrey,0,top+.127,.859,6.923,.239,1.874)
    shopSign(w,d,0,top+.678,1.811,W,.863)
    w.box(forest,-2.323,top-.037,1.674,1.324,.11,.286)
  }else{
    const n=d.tenants.length
    w.box(0x574e44,0,top-.095,.571,2.611,.189,1.096)
    for(let i=0;i<n;i++){
      const left=d.id===73?-1.857:0
      shopSign(w,d,left+(i-(n-1)*.5)*(W+.144),top+.272,i||n!==1?.226:projection+.136,W,.593,i)
    }
  }
  if(!detail)return
  if(!b.firstMay&&d.id!==79)pavement(w,0,.148,0,d.id===72?7.25:3.022,2.638,0xd3cfc8,-.012)
  if(!b.firstMay){
    const label=b.addr.split(', ')[1]
    caption(w,d.id===73?-1.431:1.438,2.364+h,.238,.547,.284,label,'#175a98','#f9f8ef')
  }
}
const steelGrey=0x9fa7a7

// Keep the opening and occupied-room schedule in exactly the same bay on
// distant and close meshes, including enclosed balconies.
function panes(w,id,i,j,k,u,y,width,height,depth,balcony=false){
  const seed=residenceSeed(id,i,j,k)
  const tile=(balcony?30:20)+(seed%10)
  const tone=seed%5===1?0xe1dfd8:0xfff9f3
  w.rect(0x736c64,u,y,depth-.019,width+.131,height+.116)
  face(w,tone,u,y,depth,width,height,tile,.944,seed)
  if(!w.detail)return
  w.rect(cream,u,y-height*.5-.057,depth+.043,width+.161,.076)
  if(balcony)for(const p of [-1,1])w.rect(cream,u+p*width*.258,y,depth+.038,.054,height+.092)
}
function loggia(w,id,i,j,k,u,Y,width,h,projection,modern){
  const W=width-.027,d=projection,light=0xddd8cb
  const tone=[sand,stone,0xa9a59a,light][(id+i+2*j+k)%4]
  const open=(residenceSeed(id,i,j,k)%9===3)
  w.rect(0x4b4d4a,u,Y+.54*h,.011,W,h*.978)
  if(open){
    panes(w,id,i,j,k,u,Y+h*.566,W*.748,h*.526,.084,true)
    w.rect(0x756c61,u,Y+.496,d,W,.914)
    w.rect(steelGrey,u,Y+1.039,d+.016,W,.07)
    if(w.detail)for(let f=-4;f<=4;f++)w.rect(steelGrey,u+f*W/10,Y+.527,d+.026,.019,1.033)
  }else{
    const apron=modern?.918:1.041
    cladding(w,tone,u,Y+apron*.48,d,W,apron,modern?2:8,.842)
    panes(w,id,i,j,k,u,Y+apron+(h-apron)*.452,W-.177,h-apron-.165,d+.041,true)
  }
  if(!w.detail)return
  const a=Y+.048
  w.box(0xb7b09e,u,a,d*.5,W+.083,.121,d+.134)
  if(!open&&k<4&&((id+2*j+k)%13===2))AC(w,u-.34,Y+.497,d+.051)
}
function cheek(w,u,Y,top,depth){
  const a=w.point(u,Y,.007),b=w.point(u,Y,depth+.128)
  const c=w.point(u,top,depth+.128),e=w.point(u,top,.007)
  w.batch.quad(stone,a,b,c,e)
  w.rect(ivory,u,(Y+top)*.5,depth+.145,.135,top-Y)
}
export function residence(w,index,count,base,levels,balconies=[],modern=false){
  if(count<1||levels<1)return
  const L=w.len,dx=L/count,K=(w.b.h-base)/levels
  const id=w.b.id
  for(let j=0;j<count;j++){
    const u=(j+.5)*dx,balcony=balconies.includes(j)
    const proj=modern?1.176:.738
    if(balcony){
      cheek(w,j*dx,base,w.b.h,proj)
      if(!balconies.includes(j+1))cheek(w,(j+1)*dx,base,w.b.h,proj)
      w.box(0xc9c7bc,u,w.b.h,proj*.507,dx+.181,.192,proj+.209)
    }
    for(let k=0;k<levels;k++){
      const y=base+k*K
      if(balcony)loggia(w,id,index,j,k,u,y,dx,K,proj,modern)
      else{
        const width=Math.min(1.775,dx*(modern?.675:.582))
        panes(w,id,index,j,k,u,y+K*.541,width,K*.551,.087)
        if(!k&&j%6===4)AC(w,u+.149,y+.321)
      }
    }
  }
}

function occupied(w,x,r){
  const p=w.point(x,0,0)
  return w.b.doors.some(d=>(d.x-p[0])**2+(d.z-p[2])**2<r*r)
}
export function shopBays(w,n,height,display=false){
  const width=w.len/n
  for(let j=0;j<n;j++){
    const x=(j+.5)*width
    if(occupied(w,x,width*.5+1.054))continue
    const point=w.point(x,0,0)
    let d,best=Infinity
    for(const door of w.b.doors){
      if(!door.tenants.length)continue
      const d2=(point[0]-door.x)**2+(point[2]-door.z)**2
      if(d2<best){best=d2;d=door}
    }
    const stock=d&&tenantProfile(d)
    const W=Math.min(2.694,width*.766)
    w.rect(black,x,height*.561,.044,W+.117,height*.697)
    const tile=display?16+(stock?.i??7)+(j%2&&stock?.i!==2?8:0):8+(w.b.id+j)%7
    panel(w,tile,x,height*.556,.062,W,height*.643,display?0xf9eedc:0xbfc6bf)
    if(!w.detail)continue
    const reflection=new Wall(w.g.use('displayGlass'),w.x,w.z,w.angle)
    reflection.rect(0x8097aa,x,height*.556,.171,W+.015,height*.648)
    for(const k of [-1,1])w.rect(0xb1a694,x+k*(W*.499),height*.557,.193,.054,height*.664)
    w.rect(0xe4ddca,x,height*.55,.198,.069,height*.701)
    w.rect(steelGrey,x,height*.733,.199,W,.044)
    w.box(0x756157,x,height*.202,.139,W+.284,.104,.331)
    if(j%5===4)AC(w,x,height-.189,.172)
  }
}
export function link(g,b,detail,tone){
  for(const p of b.spans||[]){
    const H=p.h-p.base
    g.use('plain').horizontal(0xb8a693,p,p.base)
    g.use('plain').horizontal(0x89847f,p,p.h)
    for(let i=0;i<4;i++){
      const w=side(g,b,detail,p.p,i)
      cladding(w,tone,w.len*.5,(p.base+p.h)*.5,.008,w.len+.02,H+.018,3,.917)
      w.box(stone,w.len*.5,p.h,.073,w.len+.119,.216,.281)
      if(detail&&w.len>11)for(let j=0;j<4;j++){
        w.box(lead,w.len*(j+.5)*.25,p.base-.046,-.987,.631,.086,.298)
        w.rect(0xffefd6,w.len*(j+.5)*.25,p.base-.071,-.819,.57,.047)
      }
    }
  }
}
