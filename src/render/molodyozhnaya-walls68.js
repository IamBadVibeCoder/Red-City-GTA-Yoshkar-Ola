import {edge} from '../geo/blocks.js'
import {outerWalls,panes} from './arrival-parts.js'
import {venueWall} from './venue-parts.js'
import {texture} from './suburb-venues41.js'

const wood=0x49332e,dark=0x342926,stone=0xafafa7,tile=0x58433c,slate=0x726963
const cream=0xe6d4a9,ivory=0xe2ddd1,curtain=0xa7a39a
function pitched(w,x1,x2,d1,d2,y,rise,c){
  const u=(x1+x2)/2,d=(d1+d2)/2
  const dx=Math.max(0,(x2-x1-d2+d1)/2),dz=Math.max(0,(d2-d1-x2+x1)/2)
  const a=[x1,y,d1],b=[x1,y,d2],e=[x2,y,d2],f=[x2,y,d1]
  const p=[u-dx,y+rise,d-dz],q=[u+dx,y+rise,d+dz]
  function panel(...pts){w.batch.quad(c,...pts.map(v=>w.point(...v)))}
  panel(a,b,dz?q:p,p)
  panel(b,e,q,dx?p:q)
  panel(e,f,dz?p:q,q)
  panel(f,a,p,dx?q:p)
  w.bar(c,p,q,.057)
  if(w.detail){
    w.bar(c,a,p,.039)
    w.bar(c,b,dz?q:p,.039)
    w.bar(c,e,q,.039)
    w.bar(c,f,dz?p:q,.039)
  }
  w.box(c,u,y-.075,d,x2-x1,.15,d2-d1)
}
function door(w,x,pair){
  w.rect(0x584838,x,1.15,.048,1.363,2.38)
  w.rect(pair?0x59483c:wood,x,1.13,.061,1.148,2.251)
  if(w.detail){
    w.rect(0x352624,x,1.112,.067,.864,1.884)
    w.rect(wood,x,1.15,.073,.773,1.794)
    w.box(0xa6a198,x+.383,1.09,.107,.041,.358,.096)
    w.rect(0x948f86,x-.125,1.777,.088,.352,.419)
    w.box(0x52483d,x+.897,1.457,.114,.131,.262,.111)
  }
  w.box(0x807d72,x,.071,.302,1.75,.142,.625)
}
function shutter(w,x,width){
  w.rect(dark,x,1.26,.029,width+.183,2.581)
  w.rect(wood,x,1.256,.041,width,2.479)
  if(w.detail){
    for(let i=1;i<8;i++)w.rect(dark,x,i*.308,.058,width,.021)
    w.box(0x484441,x+.112,.513,.068,.194,.057,.063)
  }
}
function garage(w,e,h,i){
  const n=e.length/2,single=w.b.molodyozhnaya68==='single'
  texture(w,e.length,h,cream)
  w.rect(0x756b60,n,.148,.029,e.length,.29)
  if(i!==0)return
  if(single)shutter(w,n,3.669)
  else for(const x of [n*.5,n*1.5])shutter(w,x,3.435)
  // The roof continues over the pedestrian openings between garages.
  // Leave the entire walking line open under the eaves.
  const a=single?-.343:0,b=single?16.23:e.length+.344
  const y=h-.078,f=.469,r=-2.964,k=-6.271
  w.box(tile,(a+b)/2,y-.101,(f+k)/2,b-a,.204,f-k)
  function slope(d1,h1,d2,h2){
    w.batch.quad(tile,w.point(a,h1,d1),w.point(b,h1,d1),w.point(b,h2,d2),w.point(a,h2,d2))
    if(w.detail){
      const N=Math.round((b-a)/.257)
      for(let j=0;j<N;j++){
        const x=a+(j+.5)*(b-a)/N
        w.bar(0x65504a,[x,h1,d1],[x,h2,d2],.013,3)
      }
    }
  }
  slope(f,y,r,y+.691)
  slope(r,y+.691,k,y)
  const x=single?a:b
  w.batch.quad(wood,w.point(x,y,f),w.point(x,y,k),w.point(x,y+.691,r),w.point(x,y+.691,r))
  w.box(dark,(a+b)/2,y-.074,f,b-a,.153,.102)
  if(single){
    for(const t of [4.52,7.982,11.603,14.58]){
      w.box(cream,t,1.331,-.057,.328,2.662,.389)
      w.box(0x8d7e6a,t,.131,-.057,.345,.258,.425)
      if(w.detail)w.rect(0xbdaa77,t,2.431,.152,.135,.272)
    }
    w.box(0x543b32,2.012,4.191,-4.21,.679,1.752,.758)
    w.box(dark,2.012,5.08,-4.21,.794,.155,.884)
    if(w.detail)w.cylinder(0x3e3836,2.012,5.128,-4.21,.075,.625)
  }
}
function canopy(w,x,left){
  // Separate gables over the paired doors, each slope has its own pitch.
  const l=x-(left?2.19:1.75),r=x+(left?1.75:2.19),peak=x+(left?.315:-.315)
  const y=2.704,h=3.448
  for(const u of [l,r]){
    w.batch.quad(0x5c514b,w.point(u,y,0),w.point(u,y,1.747),w.point(peak,h,1.747),w.point(peak,h,0))
    w.bar(0x443b34,[u,y,1.747],[peak,h,1.747],.061)
    if(w.detail)w.bar(0x675e55,[u+(x-u)*.342,y-.714,.034],[u+(x-u)*.342,y+.13,1.228],.039)
  }
  w.batch.quad(0xd0c8b7,w.point(l,y,1.716),w.point(r,y,1.716),w.point(peak,h,1.716),w.point(peak,h,1.716))
  w.box(0xc3b89e,(l+r)/2,y-.054,.832,r-l,.111,1.685)
}
function brick(w,e,h,i){
  const pair=w.b.molodyozhnaya68==='pair',L=e.length,front=i===w.b.plot.edge
  texture(w,L,h,pair?stone:cream)
  w.rect(pair?0x615754:0x856d5a,L/2,.233,.021,L,.472)
  w.rect(pair?ivory:wood,L/2,h-.173,.023,L,.269)
  if(w.detail){
    w.box(pair?0x72695e:wood,.111,(h-.376)/2,.089,.092,h-.376,.097)
    if(pair)for(let y=.588;y<h-.44;y+=.316){
      const offset=Math.floor(y/.316)%2?.346:.167
      for(let a=offset;a<L-.155;a+=.656)
        w.rect(0x827e76,a,y,.022,.441,.135)
    }
  }
  if(pair&&front){
    w.rect(0xada99d,L/2,h/2,.031,.409,h)
    for(const x of [4.51,10.51]){
      door(w,x,true)
      canopy(w,x,x<7)
    }
    for(const x of [1.73,7.504,13.269]){
      panes(w,x,1.889,.057,1.154,1.47,ivory,curtain,false)
      panes(w,x,4.992,.057,1.154,1.47,ivory,curtain,false)
    }
    return
  }
  if(front)door(w,w.b.molodyozhnaya68==='east'?5.08:1.41,false)
  const n=front?2:Math.round(L/3.698)
  for(let j=0;j<n;j++){
    const x=(j+.5)*L/n
    panes(w,x,4.922,.054,pair?1.167:1.364,pair?1.489:1.94,pair?ivory:dark,curtain,false)
    if(!front||j===(w.b.molodyozhnaya68==='east'?0:1))
      panes(w,x,1.888,.054,1.42,1.645,pair?ivory:dark,curtain,false)
  }
}
export function molodyozhnayaWalls68(g,b,detail){
  const wall=edge(b.p,b.plot?.edge??0)
  const w=venueWall(g,b,detail,wall),pair=b.molodyozhnaya68==='pair'
  if(b.type==='garage')return outerWalls(w,b,b.h-.26,cream,garage,tile)
  const L=wall.length,depth=edge(b.p,(b.plot.edge+1)%4).length
  outerWalls(w,b,b.h-.132,pair?stone:cream,brick,slate)
  pitched(w,-.462,L+.462,-depth-.478,.478,b.h,b.cottageRise,pair?slate:tile)
  const x=pair?L*.485:1.253
  w.box(wood,x,b.h+1.24,-depth*.51,.674,3.05,.739)
  w.box(dark,x,b.h+2.812,-depth*.51,.802,.152,.856)
  if(detail){
    w.cylinder(0x504843,x-.053,b.h+2.873,-depth*.51,.086,.588)
    w.box(0x63574e,L/2,b.h-.121,.468,L+.908,.132,.136)
  }
}
