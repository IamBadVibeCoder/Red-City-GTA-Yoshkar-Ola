import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {rodCanopy} from '../geo/rodnichok70.js'
import {venueWall,steps,caption,glint} from './venue-parts.js'
import {entryFrame} from './arrival-parts.js'

const white=0xe7e2db,porcelain=0xe0cfc4,raspberry=0x9d4541,smoke=0x514d47
const ochre=0xc9983f,iron=0x98989b,zinc=0x626568,edge=0x404346

// Low brick row on the west side of the school. On the street side the
// four-window groups face the verge. All three stairs face the yard.
export function lesnayaWalls70(g,b,e,i,detail,face){
  const w=venueWall(g,b,detail,e),a=new Wall(g.use('district'),e.x,e.z,e.angle)
  const L=e.length,H=b.h,X=L*.5
  const n=Math.max(1,Math.round(L/3.44))
  for(let f=0;f<2;f++)for(let j=0;j<n;j++)
    face(a,1,f?0xe1d7c8:0xd9d0c0,(j+.5)*L/n,(f+.5)*H/2,.006,L/n+.006,H/2+.011)
  w.rect(smoke,X,.287,.021,L,.646)
  w.box(0x5e5147,X,H-.107,.147,L+.143,.181,.331)
  if(detail){
    w.rect(0x989082,X,.614,.024,L,.079)
    w.rect(0x8e8477,X,H-.22,.028,L,.084)
  }
  function window(u,y,W,f){
    const seed=residenceSeed(b.id,i,Math.floor(u*2),f)
    const frame=seed%9===1?0x745a41:seed%7===1?0xb7af9f:white
    const h=1.392
    w.rect(frame,u,y,.059,W+.105,h+.102)
    face(a,20+seed%10,0xeee7db,u,y,.083,W,h,.958,seed)
    if(!detail)return
    w.rect(0xa6a6a4,u,y-.79,.103,W+.18,.075)
    w.rect(frame,u-.13*W,y,.112,.05,h+.002)
    if(seed%4===0)w.rect(frame,u,y+.395,.11,W,.044)
  }
  if(i===2){
    for(let section=0;section<3;section++)for(const [u,W] of [[.098,1.306],[.321,1.297],[.605,.892],[.762,.911]]){
      for(let f=0;f<2;f++)window((section+u)*L/3,1.966+3.095*f,W,f)
    }
  }else if(i===0){
    for(const p of b.porches){
      for(const s of [-1,1]){
        for(let f=0;f<2;f++)window(p.u+3.63*s,1.966+3.095*f,1.375,f)
      }
      window(p.u,4.728,1.16,2)
    }
    // The existing district roof supplies one stack. The street
    // photographs show additional red brick flues near the ridge.
    for(const [k,t]of [.155,.281,.48,.673,.781,.865].entries()){
      const y=H+2.42+.2*(k%2),d=-5.85+(k%2?1.365:-1.17)
      w.box(k%3?0x9d5a40:0x9a8673,L*t,(H+y)/2,d,.518,y-H,.52)
      w.box(0x665045,L*t,y+.071,d,.593,.142,.595)
    }
    if(detail){
      w.bar(zinc,[.874,H-.133,.208],[.874,.52,.208],.055,6)
      w.bar(zinc,[L-.874,H-.133,.208],[L-.874,.52,.208],.055,6)
    }
  }
}

function hood(w,{u,h,half,reach},upper){
  const segments=w.detail?12:6
  for(let i=0;i<segments;i++){
    const a=half*(2*i/segments-1),b=half*(2*(i+1)/segments-1)
    const A=rodCanopy(h,half,a),B=rodCanopy(h,half,b)
    const pt=(x,y,d)=>w.point(u+x,y,d)
    w.batch.quad(upper?0x6a483d:0x504843,pt(a,A,0),pt(a,A,reach),pt(b,B,reach),pt(b,B,0))
    w.batch.quad(edge,pt(a,A,reach),pt(b,B,reach),pt(b,B-.071,reach),pt(a,A-.071,reach))
    if(w.detail&&i%3===0)w.bar(zinc,[u+a,A-.05,0],[u+a,A-.05,reach],.034,5)
  }
  for(const k of [-1,1]){
    w.bar(zinc,[u+k*half,h+2.317,reach],[u+k*half,h+2.317,0],.047,5)
    w.bar(zinc,[u+k*half,h+2.317,reach-.26],[u+k*half,h+1.846,.067],.027,5)
  }
}

function metalLanding(w,h){
  const g=entryFrame(w.g,{...h.steps,b:w.b},w.detail)
  const {start,depth,height,count,half}=h.steps
  const span=(depth-start)/count
  g.box(zinc,0,height-.079,start*.5,2*half,.142,start)
  for(let j=0;j<count;j++){
    const y=height*(1-j/count)
    g.box(iron,0,y-.023,start+span*(j+.5),2*half,.047,span+.017)
  }
  for(const sign of [-1,1]){
    const x=sign*half
    for(const y of [-.076,.96]){
      g.bar(y>0?iron:zinc,[x,height+y,start],[x,y+.068,depth],y>0?.038:.082,5)
      g.bar(iron,[x,height+y,0],[x,height+y,start],.042,5)
    }
    for(const d of [.04,start-.025]){
      g.box(iron,x,height*.5,d,.083,height+.014,.083)
      g.box(iron,x,height+.457,d,.062,.99,.058)
    }
    for(let j=0;j<=count;j+=w.detail?2:7){
      g.box(iron,x,height*(1-j/count)+.478,start+j*span,.037,1.021,.041)
    }
  }
  g.box(iron,0,height+.953,0,2*half,.062,.073)
  if(w.detail)for(let j=-3;j<=3;j++)g.box(iron,j*.164,height+.5,.023,.049,.935,.038)
}

function nurseryDoor(w,u,h,upper){
  w.rect(upper?white:edge,u,h+1.074,.133,1.201,2.18)
  w.rect(upper?0xa9a5a4:0x402c27,u,h+1.042,.151,1.02,2.043)
  if(upper)w.rect(0x62707d,u,h+1.552,.163,.918,.757)
  if(w.detail){
    w.box(0xc8bc98,u+.371,h+1.037,.173,.164,.035,.108)
    w.rect(0x414040,u,h+2.284,.104,.219,.182)
    w.rect(0xe4ddbd,u,h+2.284,.113,.163,.135)
  }
}

export function rodnichokWalls70(g,b,e,i,detail){
  const w=venueWall(g,b,detail,e),X=e.length/2,H=b.h
  w.rect(porcelain,X,H*.5,.014,e.length,H+.016)
  w.rect(raspberry,X,.462,.023,e.length,.961)
  const {low,high}=b.rodnichok70
  if(i===0||i===2){
    w.rect(raspberry,.918,H/2,.029,1.573,H)
    w.rect(raspberry,2*X-.918,H/2,.029,1.573,H)
  }
  const glass=(u,y,W=2.031,A=1.836)=>{
    w.rect(white,u,y,.071,W+.108,A+.123)
    if(!detail){w.rect(0x607382,u,y,.079,W-.036,A-.034);return}
    glint(w,u,y,.106,W-.044,A-.057,0x9aa3ae)
    if(W>1.5)for(const k of [-1,1])w.rect(white,u+k*W/6,y,.117,.063,A)
    w.rect(white,u,y+A*.243,.118,W,.055)
    w.box(white,u,y-A*.5-.06,.109,W+.194,.081,.208)
  }
  if(i===1||i===3){
    for(let j=0;j<15;j++){
      const u=i===1?1.82+j*3.332:(j+.5)*e.length/15
      if(i===1&&high.some(h=>Math.abs(h.u-u)<1.956))continue
      w.rect(raspberry,u,H/2,.027,2.256,H)
      glass(u,5.014)
      if(i!==1||!low.some(h=>Math.abs(h.u-u)<2.028))glass(u,1.973,1.478,1.437)
    }
    if(i===1)glass(28.43,2.478,1.74,.591)
  }
  w.box(zinc,X,H-.065,.166,e.length+.098,.116,.324)
  if(detail){
    for(let j=1;j<12;j++)w.rect(0x996c64,X,H*j/12,.035,e.length,.011)
    const n=Math.round(e.length/.73)
    for(let j=1;j<n;j++)w.rect(0xbda495,e.length*j/n,H/2,.036,.009,H-.084)
  }
  if(i!==1)return
  for(const h of high){
    hood(w,h,true)
    nurseryDoor(w,h.u,h.h,true)
    metalLanding(w,h)
  }
  for(const h of low){
    hood(w,h,false)
    nurseryDoor(w,h.u,h.h,false)
    steps(w,h.u,h.steps,true,0x93625a)
    for(const sign of [-1,1]){
      const x=h.u+h.steps.half*sign
      w.bar(ochre,[x,h.h+.919,1.267],[x,.941,2.192],.034,5)
      if(detail)for(let j=1;j<=6;j++)w.box(0x623c2b,x,.861,j*.182,.027,.88,.032)
    }
  }
  if(detail){
    w.rect(raspberry,28.432,1.761,.126,.31,.405)
    caption(w,26.055,1.598,.148,.571,.214,'РОДНИЧОК','#356b8b','#fffaf2')
  }
}
