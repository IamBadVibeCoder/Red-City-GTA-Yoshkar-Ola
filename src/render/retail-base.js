import {Wall} from './masonry.js'
import {retailTile,tenantProfile} from './retail.js'
import {edge} from '../geo/blocks.js'
import {approachPath} from '../geo/walk.js'
import {clamp} from './mesh.js'

const white=0xe6e1d6,stone=0xc9c3ac,graphite=0x323d42,trim=0x415555,
  cyan=0x1772a5,blue=0x175e8a,ruby=0xb83229,grey=0x7d8891,lights=0xffeed9
function plane(g,b,i,detail,material='plain'){
  const e=edge(b.p,i),p=e.point(e.length*.5)
  const w=new Wall(g.use(material),p.x,p.z,e.angle)
  Object.assign(w,{g,b,detail,width:e.length,id:i,retail:g.use('retail')})
  return w
}
function byDoor(w,x,r=1.94){
  const [u,,v]=w.point(x,0,0)
  return [w.b.doors,w.b.porches].some(list=>list?.some(d=>Math.hypot(u-d.x,v-d.z)<r))
}
function panel(w,tile,u,y,d,width,h,c=0xffffff,ao=.81){
  const a=u-width*.5,b=u+width*.5,l=y-h*.5,t=y+h*.5
  w.retail.quad(c,w.point(a,l,d),w.point(b,l,d),w.point(b,t,d),w.point(a,t,d),
    retailTile(tile,tile>=40&&tile<56?2:1),ao)
}
function detail(w,c,u,y,d,width,h){
  if(w.detail)w.rect(c,u,y,d,width,h)
}
function label(w,u,y,d,width,h,text,bg,far=false){
  if(!w.detail&&!far)return
  const [x,,z]=w.point(u,0,d)
  w.g.sign(text,x,y,z,-w.sin,w.cos,width,h,bg)
}
function stock(w,u,d,width,bottom=0,top=3.267,kind=1){
  const n=Math.max(1,Math.round(width/3.826)),step=width/n,h=top-bottom
  for(let i=0;i<n;i++){
    const x=u+(i+.5)*step-width*.5
    panel(w,16+(kind===-1?([0,5,4,0,1,7,5,1][(i+w.id)%8]):kind)+(i%2?8:0),x,bottom+h*.5,d,step,h,0xdedbd6)
    if(w.detail){
      w.rect(graphite,x,bottom+h*.5,d+.028,.056,h)
      w.rect(graphite,x-step*.5,bottom+h*.5,d+.026,.092,h)
    }
  }
  detail(w,graphite,u,bottom+h*.765,d+.023,width,.063)
  w.rect(graphite,u,bottom+.158,d+.026,width,.322)
}
function glass(w,u,d,width,bottom,top,n,c=0xffffff){
  const step=width/n,h=top-bottom,m=(bottom+top)*.5
  for(let i=0;i<n;i++){
    const x=u+(i+.5)*step-width*.5
    panel(w,8+i%8,x,m,d,step+.009,h,c)
    detail(w,trim,x-step*.5,m,d+.027,.061,h)
  }
  if(w.detail){
    const count=Math.ceil(h/1.94)
    for(let i=1;i<count;i++)w.rect(trim,u,bottom+i*h/count,d+.019,width,.048)
    w.rect(iron,u,top,d+.051,width,.143)
  }
}
const iron=0x45535e

function surround(w,c,u,d,width,top,bottom,depth=.364){
  const H=top-bottom
  for(const k of [-1,1])w.box(c,u+width*.5*k,bottom+H*.5,d,width*.046,H,depth)
  w.box(c,u,top,d,width*1.044,.33,depth+.079)
}
function ledge(w,u,d,width,h,color=white){
  const reach=d+.009
  w.box(color,u,h,reach*.5,width,.198,reach)
  w.rect(graphite,u,h-.087,reach+.014,width,.067)
  if(w.detail)for(let i=0;i<Math.floor(width/3);i++)
    w.box(lights,u-width*.5+(i+.591)*3,h-.115,reach*.711,.292,.041,.217)
}
function entrance(g,d,custom,recess=0){
  const p=d.retailEntry?.p||d
  const w=new Wall(g.use('details'),p.x,p.z,Math.atan2(-d.nx,d.nz),-recess)
  w.g=g;w.retail=g.use('retail');w.detail=true
  const name=d.retailEntry?.tenant.name||d.tenants?.[0]?.name
  const emergency=d.type==='emergency'
  const hall=d.b?.retailCentre==='services'&&d.retailEntry?.tenant?.type==='department_store'
  const anchor=d.mainHall||d.b?.retailCentre==='market'&&d.mapped&&d.tenants.some(t=>t.name==='Центральный рынок')
  const h=emergency?2.185:2.72,width=anchor?5.334:emergency?1.14:3.139
  const depth=emergency?.166:.284
  w.box(graphite,0,h*.5,.087,width+.178,h+.223,.252)
  if(emergency){
    w.rect(0x697077,0,1.119,.229,width-.132,2.095)
    w.rect(white,0,1.491,.248,.433,.156)
    w.box(iron,.328,1.093,.261,.181,.045,.086)
    return
  }
  const n=anchor?6:4,step=width/n
  for(let i=0;i<n;i++){
    const u=(i+.5)*step-width*.5
    w.rect(0xceccc6,u,h*.5+.114,depth,step-.018,h-.037)
    const pane=d.b?.branch==='coach'||hall?8+i:16+(tenantProfileSafe(d).i||0)+(i%2?8:0)
    panel(w,pane,u,h*.5+.102,depth+.018,step-.122,h-.267,0xc3c6c3)
    w.rect(0x7d9196,u,1.638,depth+.039,step-.09,.147)
    if((i===n/2||i===n/2-1))w.box(white,Math.sign(u)*.125,1.225,depth+.089,.037,.334,.048)
  }
  w.box(0xa6a5a1,0,.068,.49,width+.656,.15,1.137)
  w.box(0x454947,0,.149,.71,width*.724,.018,.591)
  if(!recess&&!hall&&d.b?.branch!=='coach'&&d.b?.retailCentre!=='forum'&&!d.mainHall)ledge(w,0,1.396,width+.706,3.546,grey)
  if(d.mainHall){
    const blue=0x203a75,yellow=0xffc72b
    w.box(blue,0,3.291,.264,6.17,.838,.397)
    w.box(0x233d61,0,3.753,.96,6.281,.199,1.975)
    w.rect(yellow,0,3.743,1.952,6.263,.082)
    for(const sign of [-1,1]){
      w.box(blue,2.833*sign,1.538,.224,.255,3.126,.529)
      w.box(0xd0d5df,sign*1.697,3.611,1.288,1.517,.121,.189)
      w.box(0x4e5661,sign*2.489,.174,1.026,.256,.298,.137)
      w.bar(0xa6a7a5,[sign*2.49,.192,1.014],[sign*2.49,.743,1.014],.048)
      w.rect(yellow,sign*.402,1.357,.382,.721,.133)
      w.ring(yellow,sign*1.324,1.357,.381,.143,0,13)
      w.rect(0x244683,sign*1.324,1.355,.385,.149,.046)
    }
    label(w,0,3.291,.477,2.811,.597,'ВХОД','#203a75')
    label(w,-2.047,3.268,.478,1.166,.259,'07 – 24','#203a75')
    label(w,2.047,3.268,.478,1.269,.259,'ЕЖЕДНЕВНО','#203a75')
    for(let i=0;i<8;i++)w.box(0x2d3539,0,.151,.621+i*.139,3.977,.048,.077)
  }else if(anchor){
    panel(w,40,0,3.119,.361,5.857,.767)
    for(const k of [-1,1])w.rect(k<0?0x4e8d36:0x9aab33,k*2.888,1.557,.307,.14,2.93)
  }else if(name&&!custom){
    const color=d.b?.retailCentre==='lenta'?'#243e76':'#'+tenantProfileSafe(d).accent.toString(16).padStart(6,'0')
    const text=d.b?.retailCentre==='lenta'&&d.tenants[0]?.type==='cafe'?'Кафе · Лента':name
    label(w,0,3.123,.351,clamp(text.length*.285+.618,2.721,4.809),.573,text,color)
  }
  if(d.tenants?.length>1){
    const k=d.b?.retailCentre==='lenta'?-1:1
    const width=1.2,u=k*((anchor?2.94:1.75)+width*.5)
    w.box(0x414c54,u,1.541,.276,width,.96,.08)
    for(let i=0;i<Math.min(3,d.tenants.length);i++){
      const n=d.tenants[i]?.name
      if(n)label(w,u,1.836-i*.292,.329,width-.047,.256,n,'#33414b')
    }
  }
  entranceWalk(g,d)
}
export function entranceWalk(g,d){
  if(d.b){
    const q=approachPath(g.world,d)
    let p=d,distance=0
    for(const t of q?.path||[]){
      distance+=Math.hypot(p.x-t.x,p.z-t.z)
      if(distance>80)break
      g.use('paving').strip(0xe2d6c6,p.x,p.z,t.x,t.z,2.76,.004,3.344,.279)
      p=t
    }
  }
}
const tenantProfileSafe=d=>d.tenants?tenantProfile(d)??{i:1,accent:0x39505e}:{i:4,accent:0x4e555c}

function body(w,h,tile,base=.44){
  const L=w.width
  const n=Math.max(1,Math.ceil(L/(w.detail?9.27:19.2))),step=L/n
  for(let i=0;i<n;i++)panel(w,tile,(i+.5)*step-L*.5,h*.5,0,step+.019,h,0xffffff,.607)
  w.rect(0x5a5d5c,0,base*.5,.019,L,base)
  w.rect(0xcfd2cb,0,h-.062,.016,L,.126)
  if(w.detail&&L>4.17){
    w.box(grey,0,h-.115,.039,L+.079,.178,.297)
    for(let j=1;j<n;j++)w.rect(0x626664,j*step-L*.5,h*.5,.036,.047,h)
  }
}
export {white,stone,graphite,trim,cyan,blue,ruby,grey,lights,iron,byDoor,
  plane,panel,detail,label,stock,glass,surround,ledge,entrance,body}

export function apron(g,b,detail){
  for(const [i,s] of b.shopWalks.entries()){
    const color=b.retailCentre==='essen'?0xd1c7bb:0xe4d8c6
    const y=.0016+(i%5)*.00043
    const pavement=g.use('paving')
    pavement.strip(color,s.a.x,s.a.z,s.b.x,s.b.z,s.depth,y,3.98)
    if(detail&&s.depth>1.8){
      pavement.strip(0x9b8e82,s.a.x,s.a.z,s.b.x,s.b.z,.294,y+.003,3.98,0,s.depth*.5-.529)
    }
  }
}
