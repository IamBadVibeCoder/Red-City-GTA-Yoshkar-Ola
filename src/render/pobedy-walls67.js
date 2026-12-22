import {Wall} from './masonry.js'
import {victoryStairs} from '../geo/pobedy67.js'
import {residenceSeed} from './home-lights.js'
import {texture} from './suburb-venues41.js'
import {entryFrame,panes,outerWalls,equipment,white,steel} from './arrival-parts.js'
import {caption,doors,venueWall} from './venue-parts.js'

const brick=0xe6bf7c,red=0xb65e49,base=0x803633
// The gallery with the two gables belongs to the boulevard. Behind the
// block it breaks at each stairwell into isolated glazed balcony stacks.
export function victoryYard(w,e,h,i,atlas){
  const L=e.length
  if(i!==2){
    w.rect(0xebe0c7,L/2,h/2,.017,L,h)
    w.rect(base,L/2,.711,.046,L,1.43)
    for(const t of [.055,.418,.582,.945])
      w.rect(base,t*L,h/2,.054,L*(t===.055||t===.945?.111:.073),h)
    for(const y of [5.2,12.88,h-.265])w.rect(base,L/2,y,.069,L,.524)
    w.box(0x6a4940,L/2,h,.049,L+.18,.155,.211)
    return
  }
  texture(w,L,h,brick,3)
  w.rect(base,L/2,.489,.048,L,.986)
  w.rect(red,L/2,1.083,.049,L,.211)
  w.rect(red,L/2,3.911,.049,L,.456)
  w.box(0xb9ae9d,L/2,h-.078,.111,L+.109,.296,.278)
  const rise=(h-4.09)/4
  let j=0
  for(const [,u]of victoryStairs){
    const sample=j++,seed=k=>residenceSeed(w.b.id,i,sample,k)
    w.rect(0xc47356,u,9.81,.062,2.597,12.19)
    for(const side of [-1,1]){
      const x=u+side*1.234
      w.rect(0xf0c786,x,9.822,.071,.236,12.208)
      if(w.detail){
        w.cylinder(0xbbb2a1,x+side*.131,1.043,.121,.047,h-1.11,.047,6)
        w.bar(0x999389,[x+side*.131,1.116,.121],[x+side*.131,.904,.397],.055)
      }
    }
    for(let k=0;k<4;k++){
      const y=4.31+rise*k
      w.rect(white,u,y,.084,1.47,1.37)
      atlas(w,20+seed(k)%10,0xf5ebd8,u,y,.111,1.343,1.244,seed(k))
    }
    const ends=[sample===0?.37:(victoryStairs[sample-1][1]+u)*.5,
      sample===4?L-.48:(victoryStairs[sample+1][1]+u)*.5]
    for(const side of [-1,1]){
      const outer=ends[side===1?1:0],width=Math.abs(outer-u)-1.96,x=u+side*(1.79+width*.5)
      const pier=x+side*(width*.5+.16)
      if(side===1&&sample!==4)w.rect(red,pier,9.919,.089,.29,11.99)
      const ge=width/3
      for(let m=-1;m<=1;m++){
        const a=x+m*ge,s=seed(m+4+(side===1?3:0))
        w.rect(0xf1dfcb,a,2.381,.095,1.401,1.927)
        atlas(w,20+s%10,0xf9f6ec,a,2.427,.126,1.252,1.743,s)
        if(w.detail)w.box(white,a,1.531,.155,1.421,.072,.191)
      }
      w.box(brick,x,9.839,.144,width+.037,11.598,.318)
      w.box(red,x,4.228,.302,width+.055,.369,.156)
      for(let k=0;k<4;k++){
        const y=4.98+k*rise
        for(let l=0;l<2;l++){
          const a=x+(l-.5)*width*.479,s=residenceSeed(w.b.id,2,sample*4+(side+1)+l,k+1)
          const b=width*.477
          w.rect(white,a,y+.443,.32,b+.047,1.626)
          atlas(w,30+s%10,s%11===5?0xc7b392:0xf3f4ea,a,y+.443,.352,b,1.512,s)
          if(w.detail){
            for(const sign of [-1,1])w.rect(white,a+sign*b*.171,y+.443,.388,.031,1.517)
            if(s%31===3)equipment(w,a,y-.83,.37,.66)
          }
        }
        w.rect(white,x,y-.388,.39,width+.047,.073)
      }
    }
  }
}

export function terminusKiosk(g,b,detail){
  const d=b.doors[0],w=entryFrame(g,d,detail),plinth=0x976358,red=0x9b4432
  outerWalls(w,b,b.h,0xe0dace,(v,e,h,i)=>{
    const l=e.length
    v.rect(plinth,l/2,.321,.031,l,.644)
    v.box(steel,l/2,h-.124,.063,l+.112,.256,.203)
    if(detail)for(let y=.782;y<h-.25;y+=.253)v.rect(0xb8afa0,l/2,y,.039,l,.013)
    if(i===2){
      for(let j=0;j<7;j++){
        const u=(j+.5)*1.928+.788
        panes(v,u,1.881,.093,1.811,1.622,white,0x939fa1)
        v.rect(red,u,1.226,.163,1.712,.243)
      }
    }else if(i===3)for(const u of [5.37,7.743]){
      panes(v,u,1.861,.091,2.16,1.698,white,0x91a7af)
      v.rect(red,u,1.299,.171,2,.202)
    }
  })
  doors(w,0,.043,.144,1.833,2.353,white,0x9fb3bb,2)
  w.box(steel,0,2.61,.511,4.242,.18,1.088)
  w.box(0x789193,0,2.97,.884,4.192,.62,.243)
  if(detail){
    caption(w,0,2.97,1.018,4.167,.607,'ЛАСТОЧКА','#356b70','#fdf7e5')
    caption(w,-1.431,2.173,.137,.512,.357,'6','#214579','#fcf7e8')
  }
}

// Lesnaya 20. The two high bays have a red brick stairwell between
// them and a short pediment. The roof behind the parapet remains flat.
function pediment(s,x,y){
  const half=3.458,a=[x-half,y,.42],b=[x+half,y,.42],tip=[x,y+1.061,.42]
  s.box(brick,x,y-.119,.203,half*2,.24,.46)
  s.batch.quad(brick,s.point(...a),s.point(...b),s.point(...tip),s.point(...tip))
  for(const end of [a,b]){
    const rear=[end[0],y,-1.47],ridge=[x,y+1.061,-1.47]
    const q=end===a?[a,tip,ridge,rear]:[tip,b,rear,ridge]
    s.batch.quad(0x714037,...q.map(p=>s.point(...p)))
    s.bar(0x8e3932,end,tip,.097,4)
  }
}
export function lesnaya20(g,b,e,detail,face){
  const s=venueWall(g,b,detail,e),v=new Wall(g.use('district'),e.x,e.z,e.angle)
  const L=e.length,step=L/2,baseY=1.28,rise=(b.h-baseY-.27)/9
  const ochre=0xe0ac63,terra=0xbe5d42,shadow=0x8a4434
  const pane=(u,y,width,height,d,seed,bay)=>{
    s.rect(0xe5e6da,u,y,d-.021,width+.119,height+.119)
    face(v,(bay?30:20)+seed%10,seed%14===9?0xccb8a4:white,u,y,d,width,height,.922,seed)
    if(detail&&bay)for(const j of [-1,1])s.rect(0xe4e3d8,u+width*j*.172,y,d+.026,.036,height+.035)
  }
  for(let n=0;n<18;n++){
    const u=(n+.5)*L/18
    for(let k=0;k<9;k++)face(v,3,k<2?terra:ochre,u,baseY+rise*(k+.5),.016,L/18+.009,rise+.039)
  }
  s.rect(0x735444,L/2,.654,.031,L,1.321)
  s.rect(0xdac6a0,L/2,baseY+2*rise,.036,L,.128)
  s.box(0xe7d2ab,L/2,b.h-.133,.116,L+.17,.336,.332)
  s.box(shadow,L/2,b.h+.036,.123,L+.21,.133,.361)
  for(const [j,entry]of [20,49].entries()){
    const origin=j*step
    const centre=origin+14.83
    s.rect(terra,centre,b.h*.518,.082,3.669,b.h*.965)
    s.box(shadow,centre,b.h-.032,.156,3.971,.328,.315)
    pediment(s,centre,b.h)
    for(const side of [-1,1]){
      const x=centre+side*1.694
      s.box(shadow,x,b.h*.498,.133,.211,b.h,.23)
      if(detail)s.cylinder(0x856e57,x,1.183,.289,.067,b.h-1.304,.067,6)
    }
    for(let k=0;k<9;k++){
      const y=baseY+(k+.5)*rise
      const seed=n=>residenceSeed(b.id,1,16*j+n,k)
      for(const [n,p]of [1.764,5.251,23.111,26.618].entries()){
        pane(origin+p,y,1.654,1.563,.121,seed(n),false)
        if(detail&&k<3)s.box(white,origin+p,y-.829,.132,1.854,.078,.193)
      }
      if(k<8)pane(centre,y+rise*.506,1.156,1.49,.195,seed(5),false)
      else s.rect(0xb5a798,centre,y+.154,.193,.854,.586)
    }
    for(const q of [-1,1]){
      const u=centre+q*4.97,width=5.185
      const start=q===1?1:0
      const low=baseY+start*rise,top=b.h-.119
      s.box(ochre,u,(low+top)*.5,.406,width,top-low,.793)
      s.box(terra,u,(low+top)*.5,.769,width-.344,top-low,.131)
      for(let k=start;k<9;k++){
        const y=baseY+k*rise
        if(k>start)s.box(0xead8ac,u,y,.462,width+.049,.126,.943)
        for(let l=0;l<2;l++)pane(u+(l-.5)*width*.453,y+1.977,width*.447,1.672,.884,
          residenceSeed(b.id,1,j*15+(q+1)+l+6,k),true)
        if(detail&&k<4)s.box(white,u,y+1.077,.884,width-.255,.096,.201)
      }
      s.box(shadow,u,b.h-.118,.472,width+.216,.207,1.027)
      if(start){
        s.box(shadow,entry,3.914,.415,width+.109,.151,.93)
        s.rect(0x863e2f,entry,2.097,.064,3.905,3.722)
      }
    }
  }
}
