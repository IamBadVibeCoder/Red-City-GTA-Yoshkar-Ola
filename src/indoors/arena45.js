import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {segment,line,pi,sides,white,ink,blue,red,chrome} from './sport-floor.js'
import {spectators} from './stands45.js'

function arch(r){
  const {kit:k,width:w,depth:d,height:h}=r
  const half=d/2,base=7.117
  const top=z=>base+(h-base-.17)*(1-(z/half)**2)
  const n=20,step=d/n,structure=0xd6d9d4
  for(let i=0;i<n;i++){
    const z=i*step-half,Z=z+step,y=top(z),Y=top(Z)
    k.box(i%2?0x777e81:0x777c81,0,(y+Y)/2,(z+Z)/2,w,.153,Math.hypot(step,Y-y)+.081,0,0,-Math.atan2(Y-y,step))
    k.box(0xabb3b4,0,y-.123,z,w,.163,.161)
  }
  const spans=14
  for(let j=0;j<spans;j++){
    const x=((j+.5)/spans-.5)*w
    for(const s of sides){
      const z=s*(half-.47)
      k.box(structure,x,base/2,z,.86,base,.75)
      k.box(0x969da4,x,.8,z,.98,1.6,.956)
      for(const q of [-1,1]){
        const v=s*(half*.517+q*7.016)
        k.box(0x7d848a,x,top(v)-2.36,v,2.77,.492,1.357)
        k.lamp(0xfafde0,x,top(v)-2.606,v,2.612,.077,1.247)
      }
    }
    for(let i=0;i<n;i++){
      const z=i*step-half,Z=z+step,y=top(z)-.31,Y=top(Z)-.31
      segment(k,structure,x,y,z,x,Y,Z,.467)
      segment(k,structure,x,y-1.621,z,x,Y-1.621,Z,.284)
      segment(k,structure,x,y,z,x,Y-1.62,Z,.123)
      segment(k,structure,x,y-1.62,z,x,Y,Z,.123)
    }
  }
  // Diffused daylight through both end walls, clipped to the arch.
  for(const s of sides){
    const f=display(r,s*w/2,0,-s*pi/2)
    for(let i=0;i<32;i++){
      const span=(d-7)/32,u=(i-15.5)*span,y=top(Math.abs(u)+span*.5)-1.5
      f.box(0xb7d3de,u,y*.5,.087,span-.082,y,.128)
      f.box(white,u-span*.5,y/2,.146,.114,y,.19)
      for(let q=1;q*3.12<y;q++)f.box(white,u,q*3.12,.148,span,.099,.166)
    }
    f.box(white,0,2.338,.182,d,4.677,.139)
    for(const u of [-42,42]){
      f.box(0x65768a,u,2.258,.286,4.461,4.512,.148)
      for(let j=0;j<9;j++)f.box(0x9ca5a8,u,.498+j*.408,.369,4.30,.034,.036)
    }
    const bank=display(r,0,s*d/2,s>0?pi:0)
    for(const u of [-21,21])plaque(bank,u,4.851,.18,29,1.861,'АРЕНА МАРИЙ ЭЛ',blue)
    bank.box(chrome,0,3.763,.096,w,.087,.185)
  }
  r.canopy=(x,z)=>Math.max(3.2,top(z)-2.877)
}

function runs(r){
  const {kit:k}=r
  const t=42.195,R=36.5,L=1.22,n=54
  // Four oval lanes. Inner measuring line is 30 cm outside the kerb.
  for(let j=0;j<=4;j++){
    const rad=R-.3+j*L
    for(const s of sides){
      line(k,white,-t,s*rad,t,s*rad,.046,.017)
      const point=i=>[s*(t+rad*Math.sin(i*pi/n)),rad*Math.cos(i*pi/n)]
      for(let i=0;i<n;i++)line(k,white,...point(i),...point(i+1),.048,.016)
    }
  }
  // Six lanes over the 100 m straight on the opposite side.
  for(let i=0;i<=6;i++)line(k,white,-60,-36.2-i*L,60,-36.2-i*L,.048,.025)
  for(const x of [-50,50])line(k,white,x,-36.2,x,-43.52,.083,.027)
  for(let i=0;i<6;i++)for(let j=-4;j<=4;j++){
    const z=-36.81-i*L,x=j*10
    line(k,i%2?0xebcb39:white,x-.316,z,x+.344,z,.067,.028)
  }
  // Jump boards, sand, separate padded landing zone and throwing circle.
  for(const s of sides){
    const x=s*84.93
    k.box(0x9c5e50,x,.009,3.654,1.541,.012,54.991)
    for(const q of sides)line(k,white,x+q*.785,-23,x+q*.785,31,.059,.011)
    k.box(white,x,.023,-21,1.559,.02,.299)
    k.box(ink,x,.014,-28.561,3.31,.026,8.107)
    k.box(0xddc692,x,.033,-28.561,3.171,.016,7.921)
  }
  k.rod(0xddd9cb,-65.89,.016,-3.54,2.142,.022,2.142)
  k.box(0x3c4041,-61.86,.374,13.164,5.691,.742,3.997)
  k.box(0x5c6381,-61.86,.761,13.164,5.697,.047,3.991)
  r.block(-61.86,13.164,5.691,3.997)
  for(const s of sides){
    k.box(white,-61.86+s*2.573,1.151,10.94,.085,2.302,.083)
    r.block(-61.86+s*2.573,10.94,.085,.083)
  }
  k.box(red,-61.86,1.69,10.94,5.146,.035,.04)
}

function turf(k){
  for(let i=0;i<16;i++){
    const x=-52.5+(i+.5)*6.5625
    k.box(i%2?0x477b43:0x518450,x,.005,0,6.566,.018,68)
  }
  const stripe=(...p)=>line(k,white,...p,.096,.019)
  function circle(x,z,r,a,b,n){
    const pt=t=>[x+r*Math.cos(t),z+r*Math.sin(t)]
    for(let i=0;i<n;i++)stripe(...pt(a+(b-a)*i/n),...pt(a+(b-a)*(i+1)/n))
  }
  stripe(0,-34,0,34)
  circle(0,0,9.15,0,2*pi,54)
  k.rod(white,0,.027,0,.28,.009,.28)
  for(const s of sides){
    const x=s*52.5
    stripe(-52.5,s*34,52.5,s*34)
    stripe(x,-34,x,34)
    for(const [w,d] of [[16.5,20.16],[5.5,9.16]]){
      const a=s*(52.5-w)
      for(const q of sides)stripe(a,d*q,x,d*q)
      stripe(a,-d,a,d)
    }
    const a=s>0?pi:0,span=Math.acos(5.5/9.15)
    circle(s*41.5,0,9.15,a-span,a+span,24)
    k.rod(white,s*41.5,.026,0,.313,.009,.313)
    for(const q of sides){
      const from=Math.atan2(-q,-s)-pi*.25
      circle(x,q*34,1,from,from+pi/2,7)
    }
  }
}

export function athleticsHall(r,net){
  arch(r)
  runs(r)
  turf(r.kit)
  spectators(r)
  net(display(r,-54.48,0,pi/2),false,3.66,2.44)
  for(const s of sides){
    r.kit.box(ink,54.352,1.916,s*1.584,.119,3.822,.122)
    r.block(54.352,s*1.584,.119,.122)
  }
}
