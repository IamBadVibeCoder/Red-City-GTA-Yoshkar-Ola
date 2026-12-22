import {alpha,library,corner} from './bank-fronts.js'
import {flowers,bridal,books,garden} from './shop-crafts.js'
import {bakery,pharmacy} from './shop-corner.js'
import {spares,wheels,service} from './shop-machines.js'
import {Wall} from './masonry.js'
import {faced,cladding,awning,steelDoor,white,green,coal,iron} from './shop-signs.js'
import {crepe,pod} from './shop-kitchens.js'
import {post,magnit} from './shop-services.js'
import {apron,label} from './retail-base.js'
import {approachPath} from '../geo/walk.js'

function greenPlate(w,x,y,wide=3.116){
  w.box(white,x,y,.162,wide,.859,.094)
  w.rect(0x76ad28,x,y-.317,.219,wide,.081)
  w.rect(green,x,y-.397,.218,wide,.076)
  label(w,x-.169*wide,y+.078,.24,wide*.486,.447,'СДЭК','#267344',true)
  label(w,x+.256*wide,y+.133,.24,wide*.314,.214,'Экспресс','#269053')
  label(w,x+.26*wide,y-.083,.24,wide*.314,.202,'доставка','#38966b')
}
function guard(w,u,v,a,z,y,d){
  // Paired rails follow the same two flights as the walkable surface.
  const length=Math.hypot(u-v,z-d)
  for(const offset of [.151,.918,1.012])
    w.bar(iron,[u,a+offset,z],[v,y+offset,d],.024,4)
  const n=Math.max(1,Math.round(length/.926))
  for(let i=0;i<=n;i++){
    const t=i/n
    w.cylinder(iron,u+(v-u)*t,a+(y-a)*t,z+(d-z)*t,.028,1.014,.028,4)
  }
  if(!w.detail)return
  const ornaments=n*3
  for(let i=0;i<ornaments;i++){
    const t=(i+.5)/ornaments
    const x=u+(v-u)*t,b=a+(y-a)*t,k=z+(d-z)*t
    if(u===v){w.cylinder(iron,x,b+.149,k,.012,.792,.012,3);continue}
    const wave=[[0,.15],[.056,.191],[.083,.277],[.057,.412],[-.059,.587],[-.086,.679],[-.079,.801],[0,.917]]
    for(let j=1;j<wave.length;j++){
      const [m,n]=wave[j-1],[q,r]=wave[j]
      w.batch.quad(iron,w.point(x+m-.013,b+n,k),w.point(x+q-.013,b+r,k),
        w.point(x+q+.012,b+r,k),w.point(x+m+.012,b+n,k))
    }
  }
}

function stairs(w,s){
  const {height:H,left,depth:D,start,bottom,mid,end,count,low,rise}=s,L=low*rise
  for(const [a,b,y] of [[left,start,H],[bottom,mid,L]]){
    w.box(0x493537,(a+b)*.5,y-.08,D*.535,b-a,.16,D*.964)
    w.box(0x99928a,(a+b)*.5,y-.007,D*.526,b-a,.024,D*.931)
    guard(w,a,b,y,D,y,D)
  }
  for(const x of [left+.079,start-.079])for(const v of [.274,D-.054])
    w.box(0x594444,x,H*.5,v,.11,H,.129)
  for(const [a,b,h,n] of [[start,bottom,H,count],[mid,end,L,low]]){
    const step=(b-a)/n
    for(let i=0;i<n;i++){
      const u=a+step*(i+.5),y=h-rise*(i+.5)
      w.box(0x513a34,u,y-.059,D*.529,step+.008,.118,D-.16)
      if(w.detail)w.box(0xbbaf96,u,y-.009,D*.527,step+.022,.031,D-.147)
    }
    for(const z of [.181,D-.029]){
      w.batch.quad(0x503737,w.point(a,h-.113,z),w.point(b,h-rise*n-.113,z),
        w.point(b,h-rise*n+.048,z),w.point(a,h+.048,z))
      guard(w,a,b,h,z,h-rise*n,z)
    }
  }
  guard(w,left,left,H,D,H,.143)
  guard(w,bottom,mid,L,.181,L,.181)
}
function parcel(w,shop){
  const {lo,hi,d}=shop,s=d.stairs,H=s.height
  const width=hi-lo,u=(lo+hi)*.5
  cladding(w,lo,hi,H,5.697,0xf2947a,0)
  w.rect(0x76575a,u,H*.5,.111,width,H)
  for(let j=0;j<12;j++)w.rect(0x443335,lo+j*width/12,H*.5,.134,.029,H)
  for(let i=1;i<=3;i++)w.rect(0x443335,u,H*i*.25,.135,width,.026)
  w.box(0x856762,u,H-.021,.127,width,.098,.119)
  steelDoor(w,H,1.524,0x423449)
  awning(w,0,H+2.602,2.285,3.456,0xb5b0a7)
  stairs(w,s)
  greenPlate(w,3.036,H+1.973,3.197)
  w.box(0xe4ddca,.002,H-.454,.438,.891,.422,.452)
  for(const r of [.194,.147,.106,.064])w.ring(r===.194?0x343338:0x56545a,-.116,H-.436,.668,r,r-.028,12)
  if(w.detail){
    label(w,2.99,H+1.287,.193,1.261,.202,'Натяжные потолки','#284c85')
    label(w,3.383,H+1.017,.19,.592,.198,'Окна','#26467e')
    label(w,1.151,H+1.694,.194,.454,.669,'СДЭК','#338556')
    label(w,-2.085,3.452,.19,.676,.391,'115','#264379')
    w.bar(0xf4c96e,[lo,H+2.736,.214],[hi,H+2.736,.214],.047)
    w.bar(coal,[hi-.551,H+.057,.176],[hi-.551,5.543,.176],.024,4)
  }
}
function collect(w,shop){
  const {lo,hi}=shop
  cladding(w,lo,hi,0,3.361,0xf7f7ee,1)
  steelDoor(w,.218,1.123,0x343b3c)
  w.box(0xb9b1a3,0,.098,.626,1.956,.196,1.222)
  w.box(0x918a7f,0,.046,1.329,2.018,.092,.331)
  w.box(0x55595a,0,2.622,.786,2.188,.141,1.51)
  for(const v of [-5.773,-3.343,2.554,5.467]){
    faced(w,0xf7f7ec,25,v,1.651,.132,2.016,1.927)
    w.box(white,v,.643,.183,2.189,.109,.247)
    if(w.detail){
      for(const k of [-1,1])w.rect(white,v+1.025*k,1.647,.163,.137,2.068)
      for(let j=0;j<7;j++){
        const s=v+.259*(j-3)
        w.bar(0x657066,[s-.212,.745,.235],[s+.195,2.487,.235],.012,3)
        w.bar(0x657066,[s+.187,.745,.235],[s-.182,2.487,.235],.012,3)
      }
    }
  }
  greenPlate(w,2.575,3.014,2.553)
  label(w,-.037,1.848,.302,.383,.47,'СДЭК','#2a7353')
  label(w,-1.337,2.308,.178,.569,.412,'70','#2a4a8a')
}

const shops={alpha,library,corner,parcel,collect,crepe,pod,post,magnit,bakery,pharmacy,spares,wheels,service,flowers,bridal,books,garden}
export function storefront(g,b,detail){
  const s=b.showcase
  if(!s)return
  const build=shops[s.key]
  if(!build)return
  const d=s.d
  const w=new Wall(g.use('plain'),d.x,d.z,Math.atan2(-d.nx,d.nz))
  Object.assign(w,{g,detail,b,retail:g.use('retail')})
  apron(g,b,detail)
  build(w,s)
  if(!detail)return
  const path=approachPath(g.world,d)?.path
  if(path)for(let j=1;j<path.length;j++){
    const a=path[j-1],z=path[j]
    g.use('paving').strip(0xe9d8bd,a.x,a.z,z.x,z.z,1.855,.00551,3.83,.135)
  }
}
