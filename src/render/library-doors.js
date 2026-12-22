import {entryFrame,panes} from './arrival-parts.js'
import {caption,steps} from './venue-parts.js'
import {approachPath} from '../geo/walk.js'

// The recessed blue board on fil. 28 is under a cream porch. Its two bulky
// posts have the same centres as the circular pedestrian obstacles.
export function branchPorch(g,d){
  const w=entryFrame(g,d,true),s=d.stairs,H=s.height,col=0xffe6c6
  const path=approachPath(g.world,d)?.path
  if(path)for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    if(Math.hypot(a.x-b.x,a.z-b.z)<.1)continue
    g.use('paving').strip(0xe4d8c6,a.x,a.z,b.x,b.z,2.616,.0041,3.911,.239)
  }
  steps(w,0,s,false,0xb1a69b)
  for(let i=0;i<s.count;i++){
    const z=s.start+(s.depth-s.start)*(i+1)/s.count,y=H*(1-i/s.count)
    w.box(0xf7b736,0,y-.018,z+.021,s.half*2+.024,.064,.043)
  }
  w.box(0xf6d8b0,0,1.874,.038,7.172,3.782,.284)
  for(const k of [-1,1]){
    w.box(0xffe6bf,k*1.03,1.743,.194,.504,3.538,.21)
    w.box(0xe9c9a0,k*2.445,.516,.992,.192,1.071,2.043)
    w.box(col,k*2.445,1.697,1.749,.338,3.447,.361)
    panes(w,2.349*k,2.397,.198,1.99,1.335,0xdedbcf,0x939fa7,false)
    for(const i of [-1,1])w.rect(0xece9e0,k*2.349+.366*i,2.397,.293,.051,1.335)
  }
  w.box(0xe7d3b6,0,3.582,1.108,6.108,.284,2.334)
  w.box(0x5a5a58,0,3.768,1.168,6.224,.117,2.44)
  w.box(0x522d2a,0,H+1.052,.212,1.443,2.124,.122)
  w.rect(0x763e36,0,H+1.041,.281,1.317,2.039)
  w.rect(0x512d28,-.287,H+1.041,.291,.013,2.039)
  w.box(0x49221c,-.181,H+1.042,.323,.037,.315,.092)
  w.rect(0x15568f,0,H+2.493,.235,1.532,.615)
  caption(w,0,H+2.554,.256,1.409,.35,'БИБЛИОТЕКА','#184677','#f2eedd')
  caption(w,0,H+2.309,.259,1.341,.102,'Филиал №28  •  Йошкар-Ола','#1a659a','#ffe290')
  caption(w,-1.052,H+2.394,.321,.329,.375,'№28','#225385')
}
export function sidePlate(g,d){
  if(d.tenants.some(t=>t.semUnit==='housing9')){
    const w=entryFrame(g,d,true)
    w.box(0x756453,-1.741,1.576,.109,1.316,.556,.142)
    caption(w,-1.741,1.657,.189,1.263,.29,'Домоуправление','#625643','#fff6da')
    caption(w,-1.741,1.409,.189,1.263,.191,'№ 17','#625643','#fff6da')
  }
  const t=d.tenants.find(t=>t.source?.startsWith('olalib-'))
  if(!t)return
  const w=entryFrame(g,d,true),n=t.source.slice(7)
  const long=t.level===2
  const x=long?1.961:1.324,width=long?1.821:.472
  w.box(0x70553e,x,1.677,.093,width+.058,.477,.132)
  caption(w,x,1.734,.166,width,.259,long?'Библиотека №'+n:'№'+n,'#2d4f67')
  caption(w,x,1.518,.168,width,.129,long?'2 этаж':'ЦБС','#334863','#fed67c')
}
