import {edge} from '../geo/blocks.js'
import {venueWall,steps,doors,caption,glint} from './venue-parts.js'

const white=0xe3e0d9,rim=0xbcbeba,red=0xc23124,metal=0xa9acab,bright=0xf5f3e8,grey=0x5d6670
function panes(w,l,r,y,h,n){
  const u=(l+r)/2,width=(r-l)/n
  w.rect(bright,u,y,.034,r-l+.092,h+.102)
  for(let i=0;i<n;i++){
    const x=l+width*(i+.5)
    glint(w,x,y,.042,width-.062,h-.026,i%3?0x4f616b:0x54636a)
    if(w.detail&&h>2)w.rect(metal,x,y+.504,.055,width,.04)
  }
}

function bay(w,d){
  const {u,ramp:r}=d.family66,p=d.stairs,h=p.height
  steps(w,u,p,false,0xb7b8b2)
  doors(w,u,h,.096,p.half*1.72,2.273,white,0x82919b)
  const l=u+p.half,end=l+r.depth,near=.056,far=p.start-.056
  const point=(x,d,y=0)=>w.point(x,h*(end-x)/r.depth+y,d)
  w.batch.quad(0x9a9892,point(l,near),point(l,far),point(end,far),point(end,near))
  w.batch.quad(grey,point(l,far),w.point(l,0,far),w.point(end,-.023,far),point(end,far))
  if(!w.detail)return
  for(const a of [near,far]){
    for(const y of [.22,.58,.915])w.bar(metal,[l,h+y,a],[end,y,a],.029)
    for(let i=0;i<=4;i++)w.cylinder(bright,l+r.depth*i/4,h*(1-i/4),a,.025,.936,.025,6)
  }
  for(const side of [-1,1]){
    const x=u+side*p.half
    for(const y of [.47,.916]){
      if(side<0)w.bar(metal,[x,h+y,.04],[x,h+y,p.start],.023)
      w.bar(metal,[x,h+y,p.start],[x,y,p.depth],.024)
    }
    for(const t of [0,.5,1])w.cylinder(bright,x,h*(1-t),p.start+(p.depth-p.start)*t,.02,.938,.023,6)
  }
}

function cladding(w,L){
  const H=w.b.h
  w.rect(white,L*.5,H*.5,0,L,H)
  w.rect(0x817e78,L*.5,.123,.009,L,.246)
  w.box(rim,L*.5,H,.004,L,.104,.121)
  if(!w.detail)return
  const n=Math.max(1,Math.round(L/3.52))
  for(let i=1;i<n;i++)w.rect(rim,L*i/n,H*.5,.004,.021,H)
  for(let i=1;i<8;i++)w.rect(0xcccac4,L*.5,H*i/8,.005,L,.018)
  if(L<22)return
  for(let i=1;i<L;i+=5.82){
    w.bar(grey,[i,H-.061,.028],[i,H+.158,1.08],.022)
    w.box(0x343b3c,i,H+.145,1.076,.308,.085,.149)
  }
}

function western(w,L,west){
  const H=w.b.h
  w.rect(red,L*.5,H-.499,.016,L,.907)
  w.rect(red,L*.5,3.682,.017,L,.906)
  panes(w,7.44,43.89,1.936,2.646,23)
  w.box(red,28.065,3.676,1.77,15.67,.822,3.54)
  for(const x of [20.41,26.59,34.06])w.cylinder(white,x,0,3.24,.078,3.263,.08,7)
  doors(w,west.family66.u,.078,.107,3.98,2.71,0x8c9393,0x5e7279,3)
  caption(w,26.9,6.102,.182,20.33,2.423,'М  СЕМЕЙНЫЙ','#deded8','#b42019')
  w.box(red,5.88,6.046,.078,6.85,4.556,.082)
  caption(w,5.88,6.035,.13,6.246,3.992,'МАГНИТ','#b23428','#fff4e6')
  caption(w,1.48,4.718,.078,1.592,.388,'20','#af2219','#ffffff')
  for(const [a,b]of [[.692,.215],[.211,.692]])w.box(0x178644,1.277,3.567,.166,a,b,.194)
  caption(w,1.25,2.744,.148,.69,.467,'OZON','#532167','#f9f4ef')
  if(!w.detail)return
  for(let i=0;i<2;i++)caption(w,11.98+i*3.4,.474,.099,3.09,.392,'ВЕЛОПАРКОВКА','#444a47','#e3e1d7')
}

function facadeLadder(w,x,H){
  if(!w.detail)return
  for(const r of [-.38,.38])w.cylinder(metal,x+r,.142,.326,.032,H+.766,.032,5)
  for(let i=0;i<H/.367;i++){
    const y=.32+.367*i
    w.box(metal,x,y,.326,.777,.042,.062)
    if(i>7&&i%4===0)for(const r of [-1,1]){
      w.bar(metal,[x+.38*r,y,.306],[x+.343*r,y,.922],.021)
      w.bar(metal,[x+.343*r,y,.922],[x,y,1.081],.021)
    }
  }
}

function serviceStairs(w){
  const top=5.45,mid=2.39
  w.box(0x67696b,56.235,top-.097,.849,2.69,.195,1.662)
  for(const y of [0,top])doors(w,55.788,y+.108,.09,1.185,2.146,white,grey,1)
  for(const x of [46.98,58.49])panes(w,x-.689,x+.689,7.032,.964,2)
  for(const [a,b,y,z,count] of [[57.58,61.16,top,mid,16],[62.27,65.48,mid,.089,13]]){
    const dx=(b-a)/count,dy=(y-z)/count
    for(let i=0;i<count;i++)w.box(metal,a+(i+.5)*dx,y-i*dy-.041,.841,dx+.015,.082,1.52)
    for(const v of [.137,1.531]){
      for(const h of [-.16,.386,.933])w.bar(metal,[a,y+h,v],[b,z+h,v],h<0?.075:.028)
      for(let i=0;i<=6;i++)w.cylinder(white,a+(b-a)*i/6,y+(z-y)*i/6-.155,v,.026,1.097,.026,6)
    }
  }
  w.box(metal,61.714,mid-.086,.84,1.12,.172,1.551)
  for(const v of [.137,1.531])for(const x of [61.22,62.12])w.cylinder(grey,x,0,v,.061,mid+.94,.06,6)
  for(const [x,y,length]of [[56.22,top,2.67],[61.714,mid,1.112]]){
    for(const h of [.48,.93])w.box(metal,x,y+h,1.587,length,.054,.045)
    for(const v of [-1,0,1])w.cylinder(white,x+length*v*.5,y,1.579,.026,.964,.026,5)
  }
}

function southern(w,L,door){
  const H=w.b.h
  w.rect(red,26.12,3.148,.015,37.928,1.102)
  for(const [a,c,y,h]of [[4.1,8.744,H/2,H],[30.823,35.6,7.68,3.54],[45.1,60.16,5.778,11.552]]){
    const x=(a+c)*.5
    w.rect(red,x,y,.023,c-a,h)
  }
  const x=(45.1+64.14)/2
  w.box(white,x,10.584,-4.8,19.04,2.172,9.6)
  for(const y of [.883,3.194,5.517,7.845,10.464])w.rect(white,47.51,y,.034,4.818,1.066)
  panes(w,8.772,35.621,5.284,1.077,24)
  caption(w,11.414,7.823,.112,4.528,1.011,'МАГНИТ АПТЕКА','#eff0ea','#00685e')
  w.box(0xda4336,30.834,3.225,1.406,10.05,.664,2.81)
  for(const u of [28.21,29.469]){
    w.box(white,u,4.179,.341,1.012,.631,.518)
    w.ring(grey,u,4.179,.611,.211,.116,9)
  }
  const p=door.stairs
  const left=door.family66.u-4.121
  steps(w,left,w.b.family66.outgoing,true)
  doors(w,left,p.height,.075,2.471,2.225,white,0x859091)
  bay(w,door)
  facadeLadder(w,3.107,H);facadeLadder(w,44.063,H)
  serviceStairs(w)
}

export function familyStore(g,b,detail){
  const {south,west,pickup}=b.family66
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),w=venueWall(g,b,detail,e)
    cladding(w,e.length)
    if(i===4)western(w,e.length,west)
    if(i===5)southern(w,e.length,south)
    if(i===3){
      w.rect(red,39.039,6.139,.012,54.351,.947)
      panes(w,13.18,58.721,4.905,.865,25)
      facadeLadder(w,55.21,b.h)
      const u=pickup.family66.u
      w.rect(red,u,1.606,.018,3.563,3.172)
      bay(w,pickup)
      w.box(red,u,3.137,.993,3.681,.574,1.984)
      caption(w,u,3.148,2.01,2.239,.433,'OZON','#54267a','#ffffff')
    }
  }
  g.use('plain').horizontal(0x918d87,b,b.h+.005)
}
