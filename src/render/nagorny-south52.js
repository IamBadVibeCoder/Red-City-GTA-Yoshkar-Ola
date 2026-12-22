import {residenceSeed} from './home-lights.js'

const white=0xe6e1d3
// The base masonry, foundation and gable cuts are common with the
// neighbouring houses. Only replace the measured street-facing bays.
export function southFront(w,s,face,window,triangle,shutter,L,i,b,detail){
  const c=L*.5,h=b.h,id=b.id
  const pane=(u,y,v,a,frame=white,d=.068)=>
    window(w,s,face,u,y,v,a,residenceSeed(id,i,Math.floor(u),Math.floor(y)),detail,d,frame)
  if(id===6557&&i===2){
    // No. 77. Two-storey glazing behind a shallow projecting balcony.
    const cocoa=0x5f3a2f,brick=0x815242
    face(w,1,0xeedbc0,L*.194,h*.5,.014,L*.388,h)
    face(w,0,brick,L*.688,h*.5,.017,L*.623,h)
    for(const y of [1.681,4.823]){
      pane(L*.187,y,.9,1.71,cocoa)
      pane(L*.422,y,.83,2.77,cocoa)
      pane(L*.775,y,2.471,2.03,cocoa)
      s.rect(cocoa,L*.775,y,.107,.079,2.044)
    }
    for(const u of [.565,.962])s.box(cocoa,L*u,h*.5,.221,.162,h,.473)
    s.box(0x51352d,L*.768,3.221,.383,L*.464,.209,.819)
    s.box(0x423430,L*.768,4.178,.758,L*.408,.088,.083)
    for(let k=0;k<8;k++)s.box(0x463731,L*(.574+k*.056),3.715,.757,.045,.905,.048)
    if(detail){
      s.box(0xccc6b8,c+.17,5.51,.304,.815,.463,.413)
      s.rect(0x73706a,c+.292,5.51,.521,.38,.349)
      for(let k=0;k<4;k++)s.rect(0xbdb6a6,c+.292,5.376+k*.081,.529,.362,.024)
    }
    return true
  }
  if(id===6559&&i===4){
    // No. 81. Attic clad in light boards above a yellow ground floor.
    const green=0x628636
    triangle(s,c,h,.092,L,3.347,0xe4e3d6)
    face(w,5,0xe6e6de,c,h+.647,.115,L*.612,1.268)
    pane(c,h+.827,1.65,1.21,white,.142)
    s.rect(green,c,h+.074,.163,L+.19,.221)
    for(const a of [.177,.415,.657])pane(a*L,1.988,.929,1.44,white)
    if(detail)for(let k=0;k<2;k++){
      const u=L*(.211+k*.564)
      s.rect(0x81583e,u,.734,.086,.084,.173)
    }
    return true
  }
  if(id===6559&&i===6){
    shutter(s,c,L*.691,2.710,0x235943,detail)
    face(w,0,0xbaa372,c,3.073,.062,L,.69)
    return true
  }
  if(id===6555&&i===0){
    // Low, dark double garage and a square brick parapet behind it.
    const fascia=0x4d3b34
    face(w,0,0x5f4b43,c,1.685,.044,L,3.37)
    s.rect(fascia,c,3.302,.115,L,.191)
    for(const t of [.311,.706]){
      const x=L*t
      s.rect(0x2c2523,x,1.352,.097,L*.343,2.696)
      s.rect(0x493935,x,1.281,.118,L*.312,2.56)
      if(detail)for(let k=1;k<14;k++)s.rect(0x372d29,x,k*.181,.133,L*.312,.024)
    }
    face(w,0,fascia,c,5.089,.054,L*.336,3.272)
    pane(c,4.548,L*.21,1.804,0xb7af9f,.096)
    for(const k of [-1,0,1])s.rect(0x9d573c,c+L*.091*k,6.19,.12,.559,.449)
    return true
  }
  if(id===6687&&i===4){
    for(let j=0;j<6;j++){
      const x=L*(j+.5)/6
      if(j>=3)for(const y of [1.62,4.86])face(w,1,0xe8dfce,x,y,.018,L/6,3.24)
      for(const y of [1.983,4.831])pane(x,y,1.522,1.376)
    }
    return true
  }
  if(id===6629&&i===2){
    const dark=0x533531
    face(w,5,dark,c,.45,.042,L,.897)
    face(w,5,0xe3be74,c,h*.72,.025,L,h*.56)
    s.box(dark,c,h-.169,.099,L+.14,.206,.383)
    for(const a of [.211,.537,.821]){
      pane(a*L,1.854,1.301,1.525,dark)
      pane(a*L,4.855,1.136,1.716,dark)
    }
    if(detail){
      s.box(0xbdb4a0,L*.65,5.026,.336,.748,.511,.373)
      s.rect(0x6a6561,L*.686,5.043,.531,.343,.337)
    }
    return true
  }
  if(id===6646&&i===0){
    const dark=0x533831
    triangle(s,c,h,.181,L,2.74,dark)
    s.rect(0x3e322f,c,h+.823,.201,1.756,1.272)
    s.rect(0x594234,c,h+.818,.208,.073,1.313)
    for(const a of [.19,.5,.807]){
      const x=a*L
      s.arch(0x563d32,x,.93,.068,1.679,1.917,.55,10)
      s.arch(0x7d8b8b,x,1.083,.075,1.413,1.633,.51,10)
      s.rect(white,x,1.793,.093,.083,1.465)
      s.rect(white,x,2.251,.095,1.41,.077)
    }
    return true
  }
  return false
}
