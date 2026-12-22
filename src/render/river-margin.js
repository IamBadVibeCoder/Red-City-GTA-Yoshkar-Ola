import {Wall} from './masonry.js'

// A freestanding enamel inscription above the river, not a billboard.
// Each polyline below is the spine of a letter in a 4 × 6 grid.
const glyphs={
  Й:[[0,6,0,0,4,6,4,0],[1,7.47,2,7.05,3,7.47]],
  О:[[1.3,0,.4,.6,0,1.9,0,4.1,.4,5.4,1.3,6,2.7,6,3.6,5.4,4,4.1,4,1.9,3.6,.6,2.7,0,1.3,0]],
  Ш:[[0,6,0,0,4,0,4,6],[2,6,2,0]],
  К:[[0,6,0,0],[4,6,.1,2.8],[1.5,4,4,0]],
  А:[[0,0,1.93,6,2.07,6,4,0],[1.01,2.1,2.99,2.1]],
  Р:[[0,0,0,6,2.86,6,3.77,5.39,4,4.21,3.63,3.19,2.9,2.71,0,2.71]],
  '-':[[.86,2.27,3.14,2.27]],
  Л:[[0,0,.59,.65,1.13,6,4,6,4,0]]
}
export function cityInscription(batch,detail){
  const w=new Wall(batch,1123.818,-261.378,2.623)
  for(const u of [-2.526,-.86,.86,2.526])w.box(0x30292b,u,1.498,0,.069,2.997,.078)
  w.box(0xa32a24,0,2.772,.043,5.574,.374,.076)
  w.box(0x572a22,0,3.056,0,5.41,.039,.037)
  let index=0
  for(const ch of 'ЙОШКАР-ОЛА'){
    const left=(index++-4.5)*.546-.183
    for(const points of glyphs[ch])for(let i=2;i<points.length;i+=2){
      const x=left+points[i-2]*.0915,y=3.102+points[i-1]*.102
      const dx=left+points[i]*.0915-x,dy=3.102+points[i+1]*.102-y
      const r=.052/Math.hypot(dx,dy),u=r*dx,v=r*dy
      const p=(s,t,d)=>w.point(x+dx*s+u*(s-.5)-v*t,y+dy*s+v*(s-.5)+u*t,d)
      const a=p(0,1,.082),b=p(0,-1,.082),c=p(1,-1,.082),d=p(1,1,.082)
      batch.quad(0xd42a24,a,b,c,d)
      if(!detail)continue
      const f=p(0,1,-.038),g=p(0,-1,-.038),h=p(1,-1,-.038),j=p(1,1,-.038)
      batch.quad(0xa52821,f,j,h,g)
      batch.quad(0x8e2420,a,d,j,f)
      batch.quad(0x6d221f,b,g,h,c)
    }
  }
  if(detail)for(let i=-7;i<=7;i++){
    const u=i*.36
    for(const s of [-1,1])for(const t of [-1,1]){
      const x=u+s*.071,y=2.772+t*.071
      w.rect(0xffefd7,x,y,.089,.056,.056)
      w.rect(0xffefd7,x+s*.043,y+t*.043,.089,.036,.036)
    }
    w.rect(0xffefd7,u,2.772,.089,.076,.076)
  }
}

// On the low lip of the apron grow shallow, discontinuous tufts. The
// stone surface continues underneath, so swimming and landing use the
// very same waterline as the rest of the river.
export function riverGrass(bank,a,b,u,v,index){
  const n=Math.ceil(Math.hypot(v.x-u.x,v.z-u.z)/.96)
  let seed=index*7291+1
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)|0)>>>0
  const unit=()=>rand()/4294967296
  const point=(t,y,h)=>[
    u.x+(v.x-u.x)*t+((a.x-u.x)*(1-t)+(b.x-v.x)*t)*h,
    y,
    u.z+(v.z-u.z)*t+((a.z-u.z)*(1-t)+(b.z-v.z)*t)*h
  ]
  const color=[0x74752e,0x95904a,0x5e6429,0x898033,0x665f2d]
  for(let i=0;i<n;i++){
    const t=i/n,s=(i+1)/n,clump=Math.sin(index*3.68+i*.22)*.221+.39+unit()*.265
    if(clump<.29||unit()<.052)continue
    bank.quad(0x464c21,point(t,-3.283,-.018),point(s,-3.283,-.018),
      point(s,-3.157+clump*.34,.027),point(t,-3.17+clump*.31,.023))
    for(let k=0;k<3;k++){
      const left=t+(k-.22)/(n*3),right=t+(k+1.36)/(n*3)
      const high=clump*(.78+unit()*.61)-3.163,drift=(unit()-.5)*.73/n
      bank.quad(color[rand()%5],point(left,-3.23,-.024),point(right,-3.245,-.022),
        point(right-.091/n+drift,high-.146,.026),point(left+.167/n+drift,high,.031))
    }
  }
}
