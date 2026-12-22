import {edge} from '../geo/blocks.js'
import {tileUV} from './district-textures.js'
import {venueWall,caption,steps,doors} from './venue-parts.js'
import {entryFrame} from './arrival-parts.js'

// 25A Shumelyova. The two gables face different streets. The arch in
// the long facade is a high window, not a second customer entrance.
const cream=0xf5efe4,honey=0xebcc8c,tile=0x875341,steel=0x283235,glass=0x344453
const grey=0x8e8d88,ivory=0xe6e1d6
function wall(w,L){
  const n=Math.max(1,Math.round(L/3.42)),a=L/n
  for(let i=0;i<n;i++){
    const u=i*a,v=u+a
    w.g.use('district').quad(cream,w.point(u,0),w.point(v,0),w.point(v,w.b.h),
      w.point(u,w.b.h),tileUV(1),.967)
  }
  w.rect(0x736658,L*.5,.118,.008,L,.264)
  w.rect(honey,L*.5,.633,.011,L,.14)
  w.rect(honey,L*.5,.37,.012,L,.088)
  w.box(ivory,L*.5,w.b.h-.063,.092,L+.095,.133,.259)
  for(const u of [.139,L-.139])w.rect(honey,u,1.93,.014,.278,3.396)
}

function gable(w,u,r,h){
  const top=w.b.h-.111,d=.03,skin=.299
  w.batch.quad(cream,w.point(u-r,top,d),w.point(u+r,top,d),w.point(u,top+h,d),w.point(u,top+h,d))
  for(const k of [-1,1]){
    const a=w.point(u+k*r,top,skin),b=w.point(u,top+h,skin)
    w.batch.quad(tile,a,b,w.point(u,top+h,-3.18),w.point(u+k*r,top,-3.18))
    w.batch.quad(cream,a,b,w.point(u,top+h-.149,skin),w.point(u+k*r,top-.149,skin))
  }
}

function hip(w,L,D){
  const y=w.b.h,p=w.point(-.202,y,.236),q=w.point(L+.202,y,.236),
    a=w.point(-.202,y,-D-.232),b=w.point(L+.202,y,-D-.232)
  const l=w.point(D*.39,y+1.191,-D*.5),r=w.point(L-D*.39,y+1.191,-D*.5)
  w.batch.quad(tile,p,q,r,l)
  w.batch.quad(0x774f40,b,a,l,r)
  w.batch.quad(0x845444,q,b,r,r)
  w.batch.quad(0x815042,a,p,l,l)
  if(w.detail)w.bar(0x925c45,[D*.39,y+1.2,-D*.5],[L-D*.39,y+1.2,-D*.5],.056)
}

// Short diagonals stay inside the two stepped window openings.
function pane(w,u,y,l,h){
  w.rect(0x938e80,u,y,.022,l+.113,h+.113)
  w.rect(ivory,u,y,.029,l+.055,h+.066)
  w.rect(glass,u,y,.044,l,h)
  if(!w.detail)return
  w.rect(grey,u,y,.049,l,.043)
  for(const k of [-1,1]){
    for(let b=-h*.5-l*.5+.116;b<h*.5+l*.5;b+=.273){
      const x0=Math.max(-l*.5,-h*.5-b),x1=Math.min(l*.5,h*.5-b)
      if(x1-x0<.04)continue
      const p=(x,z)=>w.point(u+x,y+k*(b+x)+z,.055)
      w.batch.quad(steel,p(x0,-.011),p(x1,-.011),p(x1,.011),p(x0,.011))
    }
  }
}

function longSide(w){
  gable(w,9.33,1.864,.834)
  w.rect(honey,4.192,1.4,.016,2.526,1.383)
  for(const s of [-1,1]){
    pane(w,4.192+s*1.717,1.945,.854,1.91)
    pane(w,4.192+s*.817,2.513,.804,.763)
  }
  const u=9.33
  w.arch(honey,u,.304,.03,2.054,2.966)
  w.arch(grey,u,.474,.048,1.624,2.547)
  w.arch(glass,u,.584,.069,1.464,2.337)
  w.rect(ivory,u,1.376,.085,.064,1.586)
  w.rect(ivory,u,2.17,.085,1.488,.061)
  w.box(0xc3bcb0,u,.52,.091,1.72,.071,.168)
  if(w.detail)for(let i=1;i<17;i++){
    const a=i*Math.PI/17,c=Math.cos(a),s=Math.sin(a)
    w.bar(0xbea775,[u+.814*c,2.24+.814*s,.061],[u+1.013*c,2.24+1.013*s,.061],.013,4)
  }
  w.rect(0x493932,13.964,1.81,.045,5.542,1.974)
  if(w.detail){
    caption(w,14.45,2.104,.061,4.23,.697,'Центральный','#48382c','#fff0b3')
    caption(w,14.45,1.377,.061,4.23,.526,'Продукты  •  Напитки','#48382c','#f0d998')
    for(let j=0;j<3;j++)w.ring([0xd6ac53,ivory,0xd3a66d][j],11.782,1.291+j*.452,.067,.186)
    w.box(steel,6.742,3.221,.097,.192,.111,.163)
  }
}

function doorway(g,b,detail){
  const d=b.doors[0],w=entryFrame(g,d,detail)
  gable(w,0,1.536,.807)
  for(const k of [-1,1])w.box(honey,k*1.056,1.852,.113,.277,3.618,.257)
  steps(w,0,d.stairs,false,0xb7ac9a)
  doors(w,0,d.stairs.height,.142,1.454,2.129,ivory,0x9caab2)
  w.rect(cream,0,.574,.199,1.427,.565)
  w.box(0x653b36,0,3.019,.156,2.014,.884,.247)
  w.batch.quad(0x653b36,w.point(-1,3.445,.267),w.point(1,3.445,.267),
    w.point(0,3.995,.267),w.point(0,3.995,.267))
  if(detail){
    caption(w,0,3.006,.294,1.907,.748,'«ВЫСОТА»','#3e3639','#f8e9be')
    caption(w,-.984,2.064,.278,.344,.493,'24','#a12c2e','#fff3df')
    caption(w,-1.082,1.654,.277,.448,.275,'25А','#344d72','#ffffff')
    w.bar(steel,[0,3.763,.285],[0,4.06,.908],.031,5)
    w.box(0x585451,0,4.043,.934,.228,.081,.151)
    w.rect(steel,0,1.277,.212,.029,1.976)
  }
}

export function vysotaHouse(g,b,detail){
  const front=venueWall(g,b,detail,edge(b.p,3))
  front.batch.horizontal(grey,b,b.h)
  hip(front,edge(b.p,3).length,9.465)
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i)
    wall(venueWall(g,b,detail,e),e.length)
  }
  longSide(front)
  doorway(g,b,detail)
}
