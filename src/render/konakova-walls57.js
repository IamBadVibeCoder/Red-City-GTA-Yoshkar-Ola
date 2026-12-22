import {Wall} from './masonry.js'

const concrete=0xc4c5c0, zinc=0x9ca5a5, edge=0x727d7b, grey=0x6a726f
const wall=(g,f,material)=>new Wall(g.use(material),f.x,f.z,f.angle)

// The fenced roof deck links the two towers. Keep the rear half straight
// in its own frame: the two long sides aren't quite parallel.
export function konakovaPodium57(g,b,detail){
  const {east,west,vent}=b.konakovaPodium,h=b.h,p=b.p
  const corner=i=>[p[2*i],h,p[2*i+1]]
  g.use('court').quad(0x779888,corner(0),corner(1),corner(2),corner(3),[0,0,13,0,13,7.4,0,7.4])
  for(const f of [east,west]){
    const s=wall(g,f,detail?'details':'plain'),L=f.length
    const n=Math.ceil(L/2.28),d=-.095,top=h+1.54
    s.rect(concrete,L/2,(h-.08)/2,0,L,h+.08)
    s.box(edge,L/2,h-.063,d,L,.217,.279)
    s.box(zinc,L/2,h+.087,d,L,.079,.065)
    s.box(zinc,L/2,top,d,L,.062,.059)
    if(detail){
      s.box(zinc,L/2,h-.246,.055,L,.065,.044)
      const n=wall(g,f,'fineNet'),z=h+.091
      n.batch.quad(0x768886,n.point(0,z,d),n.point(L,z,d),n.point(L,top,d),n.point(0,top,d),
        [0,0,L*.54,0,L*.54,.781,0,.781])
    }
    for(let i=0;i<=n;i++){
      const u=i*L/n
      s.box(zinc,u,h+.753,d,.059,1.582,.063)
      if(detail){
        s.box(edge,u,h-.168,.076,.067,.65,.081)
        s.bar(grey,[u,h-.451,.055],[u,h-.112,.244],.025,4)
        s.rect(0x9ea098,u,h*.39,.006,.02,h*.78)
      }
    }
  }
  const m=wall(g,east,detail?'details':'plain'),{u,front,back,left,right,h:top}=vent
  m.box(0xdcded8,u,top*.5,(front+back)*.5,right-left,top,front-back)
  m.box(zinc,u,.19,(front+back)*.5,right-left+.14,.37,front-back+.139)
  m.box(edge,u,top,.5*(back+front),right-left+.24,.122,front-back+.281)
  m.rect(0x929996,u-.368,top-.533,front+.011,.641,.631)
  if(detail){
    for(let i=0;i<8;i++)m.rect(0x5f6866,u-.368,top-.796+.073*i,front+.02,.576,.035)
    for(const k of [-.573,.573])m.rect(0x737475,u+k,1.49,front+.042,.112,.156)
    for(let i=0;i<9;i++)m.rect(0xcdcecd,u-.83+.208*i,top*.5,front+.006,.021,top-.039)
  }
  // Exercise ladder, multicoloured pull-up and parallel bars on the deck.
  const teal=0x388b8c,red=0xc55432,yellow=0xe6b147
  function ladder(x,z){
    for(const X of [x,x+1.53,x+3.36])m.box(teal,X,h+1.164,z,.084,2.326,.083)
    m.box(red,x+1.702,h+2.227,z,3.407,.074,.068)
    m.box(yellow,x+2.447,h+1.688,z,1.863,.074,.067)
    if(detail)for(let i=1;i<=7;i++)m.box(zinc,x+.753,h+.258*i,z,1.533,.049,.048)
  }
  ladder(13.9,-4.75)
  ladder(22.8,-7.12)
  for(const z of [-4.26,-5.01]){
    for(const x of [23.68,25.64])m.box(teal,x,h+.653,z,.079,1.306,.076)
    m.box(yellow,24.66,h+1.323,z,2.217,.071,.074)
  }
}

function hut(m,k,near){
  const {left:l,right:r,back:b,front:t,h,brick}=k
  const u=(l+r)/2,d=(b+t)/2,width=r-l,depth=t-b
  m.box(brick?0xb5ab90:0x9c9b95,u,h/2-.038,d,width,h+.076,depth)
  m.box(0x78776e,u,.177,d,width+.046,.396,depth+.045)
  m.box(brick?0x666456:edge,u,h,d,width+.257,.15,depth+.282)
  const tone=0x493a36
  const n=width>5?2:1,span=1.75,door=2.06
  const front=(x,y,z,dx,dy,color)=>m.rect(color,x,y,t+z,dx,dy)
  if(brick){
    m.box(0x736550,l-.035,1.022,d,.1,2.045,1.116)
    m.box(0x663e39,l-.089,.986,d,.049,1.973,1.017)
    if(near){
      m.box(zinc,l-.163,1.028,d-.325,.117,.037,.14)
      for(let i=0;i<17;i++){
        const y=.462+i*.121
        m.box(0xd0c8b3,l-.013,y,d,.018,.016,depth)
        for(let j=0;j<8;j++){
          const v=b+.117+.395*j+(i%2)*.164
          m.box(0xcfc5aa,l-.009,y-.057,v,.021,.113,.017)
        }
      }
      m.box(0x72685a,l-.145,2.36,d,.127,.201,.383)
    }
  }
  if(brick&&near){
    for(let i=0;i<18;i++)front(u,.423+i*.12,.008,width,.014,0xcac1aa)
    for(let i=0;i<13;i++)front(l+.181+i*.337,1.55,.006,.023,2.16,0xc4bda9)
  }
  if(brick)return
  for(let i=0;i<n;i++){
    const x=l+width*(i+.5)/n
    front(x,door/2+.065,.034,span+.145,door+.143,0x535550)
    front(x,door/2+.079,.041,span,door,tone)
    if(near){
      front(x+.09,1,.047,.024,1.942,0x3e3734)
      m.box(zinc,x+.17,1.083,t+.081,.125,.044,.12)
      for(const q of [-1,1])front(x+q*.5*span,1.346,.049,.033,.631,edge)
    }
  }
}

export function konakovaCourt57(g,b,detail){
  const {north,lamp,kiosks}=b.konakovaCourt
  const s=wall(g,north,detail?'details':'plain')
  for(const k of kiosks)hut(s,k,detail)
  const {u,v}=lamp
  s.bar(0xa6a49a,[u,-.08,v],[u,6.14,v],.109,6)
  s.bar(edge,[u,5.63,v],[u,6.037,v-1.304],.043,5)
  s.box(edge,u,6.024,v-1.455,.291,.127,.684)
  s.box(0xe4e0c2,u,5.939,v-1.455,.243,.069,.588)
  if(detail){
    s.box(edge,u,.18,v,.32,.475,.314)
    s.box(0x797974,u,1.39,v,.24,.452,.222)
  }
}
