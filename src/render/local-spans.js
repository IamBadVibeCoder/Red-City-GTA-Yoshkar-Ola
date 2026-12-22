import {
  parkRise,parkSteps,parkLandings,parkT,pontoonT,floatLevel,archLevel,archSteps,floatCenter
} from '../geo/local-spans.js'
import {Wall} from './masonry.js'

const iron=0x293133,pipe=0x717777,cable=0x3d474e,chalk=0xdedbc8,cement=0xaaa99e
// Four corners are the same in deck, handrail and arch. Keep the end
// elevations as separate coordinates, also on the low-detail model.
function slab(f,top,edge,a,b,h,k,v,w,depth,bottom=true){
  const q=(c,...p)=>f.batch.quad(c,...p.map(u=>f.point(...u)))
  const l=v-w*.5,r=v+w*.5
  q(top,[a,h,l],[a,h,r],[b,k,r],[b,k,l])
  q(edge,[a,h,l],[b,k,l],[b,k-depth,l],[a,h-depth,l])
  q(edge,[b,k,r],[a,h,r],[a,h-depth,r],[b,k-depth,r])
  if(bottom)q(edge,[a,h-depth,l],[b,k-depth,l],[b,k-depth,r],[a,h-depth,r])
}
function picket(f,col,t,v,y,h,w){
  f.rect(col,t,y+h*.5,v,w,h)
  const p=(j,d)=>f.point(t,y+d,v+j)
  f.batch.quad(col,p(-w*.5,0),p(w*.5,0),p(w*.5,h),p(-w*.5,h))
}
function baluster(f,b,lo,hi,sign,detail,col,space,classic){
  const v=sign*b.right,slices=detail?Math.ceil((hi-lo)/space):Math.ceil((hi-lo)/5.5)
  const N=classic?11:8,dy=classic?1.09:1.034
  for(let i=0;i<slices;i++){
    const t=lo+(hi-lo)*i/slices,u=t+(hi-lo)/slices,y=b.deck(t),k=b.deck(u)
    slab(f,col,col,t,u,y+dy,k+dy,v,.071,.061,false)
    if(i===0)picket(f,col,t,v,y+.02,dy-.02,.067)
    picket(f,col,u,v,k+.02,dy-.02,.067)
    if(!detail)continue
    slab(f,col,col,t,u,y+.213,k+.213,v,.044,.042,false)
    if(classic){
      slab(f,col,col,t,u,y+.94,k+.94,v,.037,.031,false)
      for(let j=1;j<N;j++){
        const a=t+(u-t)*j/N
        f.rect(col,a,b.deck(a)+.572,v,.026,.754)
        if(j%2)picket(f,col,a,v,b.deck(a)+.94,.13,.021)
      }
    }else if(col===iron)for(let j=1;j<N;j++){
      const a=t+(u-t)*j/N
      f.rect(col,a,b.deck(a)+.604,v,.027,.842)
    }
    else slab(f,col,col,t,u,y+.588,k+.588,v,.041,.039,false)
  }
}
function parkFlight(f,b,side,detail){
  const end=side?b.length:0,cap=parkLandings[side]
  const at=k=>parkT(k,b.length,side),s=side?-1:1,step=parkRise/parkSteps
  // Each landing interrupts the sloping channels and starts a new flight.
  const breaks=[0,8,16,parkSteps]
  for(let i=0;i<3;i++){
    const j0=breaks[i],j1=breaks[i+1],a=at(j0),u=at(j1)-(j1===parkSteps?0:.694*s)
    const h=j0*step+.026,k=j1*step+.026
    for(const v of [-1,1]){
      const p=(t,y,v1)=>f.point(t,y,(b.right+.072+v1)*v)
      f.batch.quad(0x888576,p(a,-.08,0),p(u,-.08,0),p(u,k,0),p(a,h,0))
      slab(f,cement,0x848582,a,u,h+.073,k+.073,v*(b.right-.014),.177,.179,false)
    }
    if(!detail)slab(f,cement,0x777368,a,u,h,k,0,b.width,.14,false)
    else{
      for(let j=j0;j<j1;j++){
        const t=a+(u-a)*(j-j0)/(j1-j0),x=t+(u-a)/(j1-j0)
        const y=(j+.5)*step+.026
        const l=-b.right,r=b.right
        const p=(u,y,v)=>f.point(u,y,v)
        f.batch.quad(j%4?0xb7b5a8:0xb1b1a6,p(t,y,l),p(t,y,r),p(x,y,r),p(x,y,l))
        f.batch.quad(0x8c897e,p(t,y,l),p(t,y-step,l),p(t,y-step,r),p(t,y,r))
      }
      for(const v of [1.42,2.116]){
        slab(f,0xbfbfb3,0x767970,a,u,h+.084,k+.084,v,.306,.189,false)
        for(const z of [v-.151,v+.151])slab(f,cement,0x777972,a,u,h+.143,k+.143,z,.035,.16,false)
      }
    }
    const finish=j1===parkSteps?cap:at(j1),len=Math.abs(finish-u)
    f.box(cement,(finish+u)*.5,k*.5-.026,0,len,k+.052,b.width+.144)
    if(detail&&j1<parkSteps)f.box(0x756f62,(finish+u)*.5,k-.009,0,.032,.024,b.width)
  }
  for(const z of [-1,1]){
    const v=b.right*z
    baluster(f,b,side?cap:at(parkSteps),side?at(parkSteps):cap,z,detail,0x557992,2,true)
    if(detail){
      f.box(0x94a9b5,at(parkSteps),parkRise+.817,v,.12,1.66,.102)
      f.box(0x617988,at(parkSteps),parkRise+1.328,v,.173,.244,.173)
    }
    // The pair of back stays transfers its load to the concrete cheek
    // outside the wheel track. Draw the shoe and anchor on both LODs.
    const toe=at(parkSteps)-s*3.071,y=b.deck(toe)+.116,top=b.joints[side]
    f.box(0x9a9587,toe,(y-.208)*.5,v+z*.171,.804,y+.342,.51)
    f.box(0x4f5355,toe,y+.158,v+z*.166,.7,.082,.461)
    for(const delta of detail?[-.078,.078]:[0]){
      const d=v+z*(.162+delta)
      f.bar(cable,[toe,y,d],[top,b.deck(top)+10.28,d],detail?.046:.072,4)
      if(detail)f.bar(0x7d817c,[toe,y,d],[toe+s*.44,y+.441,d],.068,4)
    }
  }
  // Fill the vertical end of the landing without obstructing the low path.
  f.box(0x878379,cap-s*.074,(parkRise-.08)*.5,0,.148,parkRise+.132,b.width+.305)
}
function parkTower(f,b,t,detail){
  const h=b.deck(t),H=h+10.28
  f.box(0x827d72,t,(h-4.01)*.5,0,2.338,h+3.066,5.527)
  f.box(0x9d9587,t,h-.756,0,2.568,.477,5.704)
  f.box(0x4d5650,t,h-.101,0,1.341,.251,5.381)
  for(const sign of [-1,1]){
    const v=sign*(b.right+.168)
    f.box(chalk,t,h+4.921,v,1.31,10.971,.547)
    f.box(0x585956,t,H+.144,v,1.33,.142,.597)
    f.box(0x6d716a,t,H+.216,v,.581,.154,.559)
    const a=H-1.071
    for(const dx of [-.311,.311]){
      const p=(v,y)=>f.point(t+dx,y,v)
      const z=sign*2.236
      f.batch.quad(0xc9c5b7,p(0,a-.779),p(0,a),p(z,a),p(z,a-1.234))
    }
    f.batch.quad(0x96948b,f.point(t-.311,a-.779,0),f.point(t+.311,a-.779,0),
      f.point(t+.311,a-1.234,v),f.point(t-.311,a-1.234,v))
    if(detail){
      f.box(0x998e7c,t,h+.312,v,1.35,.683,.614)
      for(const d of [1.518,4.521,7.552])f.box(0xb7b4a9,t,h+d,v,1.349,.06,.56)
      for(let j=0;j<4;j++){
        f.box(0x736e62,t,h-3.859+j*.847,v,2.351,.026,.55)
        const x=t+.364-j*.177
        f.rect(0xbfbaaa,x,h+.95+(j%3)*.338,v-sign*.276,.052,.856+(j%2)*.37)
      }
      for(const dx of [-.634,.634])f.box(0xf0f0d7,t+dx,h+4.994,v,.078,10.173,.579)
    }
  }
  f.box(0xaba99e,t,H-1.076,0,.742,.143,4.8)
  f.box(0x6d7778,t,H-.167,0,.251,.175,4.587)
  f.box(0x797f78,t,H-.578,0,.186,.889,.17)
}
function suspend(f,b,sign,detail){
  const [a,u]=b.joints,n=detail?24:12
  const d=sign*(b.right+.168)
  const cableY=t=>{
    const f=(t-a)/(u-a)
    return b.deck(a)*(1-f)+b.deck(u)*f+10.28-8.225*4*f*(1-f)
  }
  for(let i=0;i<n;i++){
    const x=a+(u-a)*i/n,z=a+(u-a)*(i+1)/n,y=cableY(x)
    f.bar(cable,[x,y,d],[z,cableY(z),d],detail?.064:.098,detail?5:3)
    if(i){
      picket(f,cable,x,d,b.deck(x)-.378,y-b.deck(x)+.378,detail?.037:.072)
      if(detail){
        f.box(0x707476,x,y,d,.252,.175,.183)
        f.box(0x5d6260,x,b.deck(x)-.337,d-sign*.132,.231,.186,.352)
      }
    }
  }
}
function parkModel(f,b,detail){
  const [a,u]=parkLandings,n=detail?40:18
  for(let i=0;i<n;i++){
    const t=a+(u-a)*i/n,z=a+(u-a)*(i+1)/n,y=b.deck(t),h=b.deck(z)
    slab(f,0x8a8882,0x465765,t,z,y+.026,h+.026,0,b.width+.09,.793)
    if(!detail)continue
    for(const side of [-1,1]){
      slab(f,0xa69880,0x726f61,t,z,y+.064,h+.064,b.right*side,.298,.137,false)
      slab(f,0x495963,0x495963,t,z,y-.72,h-.72,side*b.right,.258,.108)
      if(i%2===0)f.box(0x34444b,t,y-.836,0,.197,.191,b.width+.133)
      f.bar(pipe,[t,y-.797,side*1.14],[z,h-.797,side*1.14],.151,6)
    }
    if(i%5===0)f.box(0x565652,t,y+.026,0,.039,.014,b.width-.284)
  }
  for(const t of b.joints)parkTower(f,b,t,detail)
  for(const z of [-1,1]){
    baluster(f,b,a,u,z,detail,0x53738b,2.177,true)
    suspend(f,b,z,detail)
    parkFlight(f,b,z===1?1:0,detail)
  }
}

// The centre span allows boats under a fixed seven metre opening. The
// flanking modular floats are only about 38 cm above the river, so the
// stairs ascend inwards. Board ramps descend from the two dry banks.
function pontoonArch(f,b,detail){
  const k=archLevel+.026,h=floatLevel+.026,w=b.width
  const p=(t,y,v)=>f.point(t,y,v)
  const [a,u]=pontoonT.slice(4,6)
  slab(f,0x959b99,0x596568,a,u,k,k,0,w,.279)
  const step=(k-h)/archSteps
  for(const s of [-1,1]){
    const x=s<0?a:u,t=x+s*3.01
    if(!detail)slab(f,cement,0x6e7576,x,t,k,h,0,w,.19)
    else{
      for(let j=0;j<archSteps;j++){
        const d=x+s*3.01*j/archSteps,z=d+s*3.01/archSteps
        const y=k-step*(j+.5)
        f.batch.quad(0xb4b8b2,p(d,y,-.92),p(d,y,.92),p(z,y,.92),p(z,y,-.92))
        f.batch.quad(0x5d6869,p(z,y,-.92),p(z,y,.92),p(z,y-step,.92),p(z,y-step,-.92))
        f.box(0x343e45,z-s*.044,y+.006,0,.048,.01,1.786)
      }
      f.box(0x697377,x,k-.138,0,.063,.272,2.01)
      for(const v of [-.941,.941])slab(f,0xd3d2c0,0x5f686c,x,t,k+.08,h+.08,v,.163,.312)
    }
    const support=floatCenter+s*6.3
    f.box(0x6b7376,support,floatLevel-.275,0,2.137,.526,5.132)
    if(detail){
      for(const v of [-1.4,-1.925,-2.337,1.4,1.925,2.337])
        f.box(0x9ca5a5,support,floatLevel,v,2.113,.079,.493)
      for(const v of [-2.341,2.341]){
        f.cylinder(iron,support,floatLevel-.01,v,.048,.887,.048,5)
        f.cylinder(0x6b6961,support,floatLevel+.854,v,.066,.059,.066,5)
      }
    }
  }
  if(detail)for(let i=1;i<=27;i++)f.box(0x666d6b,a+.25*i,k+.002,0,.013,.008,1.814)
}
function floatPanels(f,a,b,detail){
  const h=floatLevel+.026
  f.box(0x636e72,(a+b)*.5,h-.295,0,b-a,.438,2.028)
  if(!detail){
    f.box(0x929e9d,(a+b)*.5,h-.057,0,b-a,.114,2)
    return
  }
  const n=Math.round((b-a)*2),w=(b-a)/n
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
    const t=a+w*(i+.5),v=(j-1.5)*.5
    f.box((i+j)%3?0x96a1a1:0x9fa7a3,t,h-.046,v,w-.009,.092,.492)
    f.cylinder(0x526266,t+w*.5,h-.003,v+.25,.058,.013,.053,6)
    for(const sign of [-1,1]){
      const p=(x,z)=>f.point(t+x,h+.004,v+z*sign)
      f.batch.quad(0xc3c6b8,p(-.167,-.156),p(-.157,-.173),p(.167,.154),p(.148,.171))
    }
  }
}
function warning(f,b,side){
  const t=side?b.length-.851:7.18,v=side?-1.353:1.393
  const q=b.at(t,v)
  const a=new Wall(f.batch,q.x,q.z,b.angle+(side?-1:1)*Math.PI*.5)
  f.cylinder(pipe,t,-.38,v,.031,2.714,.031,6)
  a.box(0xb8282b,0,1.983,0,.725,.736,.044)
  a.rect(0xfaf8ef,0,1.89,.025,.648,.48)
  a.ring(iron,.162,2.019,.03,.066,0,9)
  a.bar(iron,[-.212,2.019,.031],[.102,1.897,.031],.031,4)
  for(const k of [1.745,1.811]){
    for(let i=0;i<6;i++)a.bar(iron,[-.255+i*.085,k+(i%2)*.034,.03],[-.17+i*.085,k+((i+1)%2)*.034,.03],.013,3)
  }
  a.bar(0xc5232b,[-.304,2.116,.065],[.292,1.667,.065],.029,4)
}
function pontoonModel(f,b,detail){
  const p=pontoonT
  // OSM starts its bridge tag where the last approach path ends. The
  // western boardwalk extends over that path to the 50 m overall length.
  const approach=b.length-50
  slab(f,0x8c8271,0x786f63,approach,p[1],.026,.026,0,2,.119)
  slab(f,0x8c8271,0x786f63,p[8],b.length,.026,.026,0,2,.119)
  for(const side of [0,1]){
    const t=side?p[8]:p[1],u=side?p[7]:p[2],n=31
    slab(f,0x99714f,0x654e3a,t,u,.026,floatLevel+.026,0,2,.172)
    if(detail){
      for(let j=1;j<n;j++){
        const z=t+(u-t)*j/n
        f.box(j%5?0x58473b:0x6c5a49,z,b.deck(z)+.026,0,.019,.012,1.978)
      }
      warning(f,b,side)
    }
  }
  floatPanels(f,p[2],p[3],detail)
  floatPanels(f,p[6],p[7],detail)
  pontoonArch(f,b,detail)
  for(const sign of [-1,1])for(let i=0;i<8;i++){
    const front=i===0||i===7,bright=i>=3&&i<=5
    baluster(f,b,i?p[i]:.78,p[i+1],sign,detail,
      bright?chalk:front?pipe:iron,bright?1.612:1.373,false)
  }
}

export function localModel(f,b,detail){
  if(b.pontoon)pontoonModel(f,b,detail)
  else parkModel(f,b,detail)
}
