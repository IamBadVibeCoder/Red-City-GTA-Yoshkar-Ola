import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {segment,pi,sides,white,ink,blue,chrome,red,medals} from './sport-floor.js'
import {spectators} from './stands45.js'

function museum(r){
  const k=r.kit,x=r.width/2
  // A separate gallery reached by walking behind the short side. The two
  // display cases use the same local materials as the training lobby.
  const west=x-10.831,center=(west+x)/2
  for(const s of sides){
    const f=display(r,west,6.432*s,-pi/2)
    f.box(0xd0d5d4,0,2.104,0,9.978,4.208,.197)
    f.block(0,0,9.978,.197)
    f.box(blue,0,1.142,.126,9.977,.297,.072)
    f.box(0x567b8d,0,2.691,.133,8.674,1.861,.108)
    for(let i=-3;i<=3;i++)f.box(white,i*1.208,2.673,.215,.055,1.904,.054)
    k.box(0xe4e4dc,center,2.119,11.38*s,x-west,4.238,.207)
    r.block(center,11.38*s,x-west,.207)
    const displayCase=display(r,center,11.152*s,s>0?pi:0)
    for(let j=-3;j<=3;j++){
      if(j%2){medals(displayCase,j*1.196,.725,.361);continue}
      const u=j*1.196
      displayCase.box(chrome,u,.378,.348,1.173,.756,.466)
      displayCase.box(0x596c78,u,1.299,.181,1.133,1.126,.06)
      for(let a=-1;a<=1;a++){
        displayCase.box(0xece3d6,u+a*.344,1.414,.236,.296,.456,.034)
        for(let q=0;q<3;q++)displayCase.box(0x947f73,u+a*.344,1.307+q*.067,.258,.213,.026,.008)
        displayCase.box(0xb48954,u+a*.344,1.04,.216,.139,.142,.065,0,.785)
        displayCase.box(blue,u+.272*a,.548,.59,.056,.05,.016)
      }
    }
    displayCase.block(0,.333,8.472,.77)
    for(let j=-3;j<=3;j++)displayCase.box(white,j*1.196,1.829,.582,1.159,.062,.059)
    for(let j=0;j<4;j++)for(const u of [-2.526,2.526])
      k.lamp(0xfafbe9,center+u,3.98,s*(1.371+j*2.664),1.234,.043,.663)
    const counter=display(r,x-.51,s*4.85,-pi/2)
    counter.block(0,.131,3.407,.819)
    counter.box(0xa6aaad,0,.427,.109,3.422,.848,.829)
    for(const u of [-1.137,0,1.137]){
      counter.box(0xece7df,u,.454,.54,1.074,.744,.043)
      counter.box(0x4c575c,u,.944,.156,1.133,.096,.726,0,0,.18)
      counter.box(white,u,.998,.153,.777,.021,.582,0,0,.18)
      counter.box(0x738ba9,u-.156,1.013,.111,.286,.043,.349,0,0,.18)
    }
  }
  k.box(0xe6e8df,center,4.134,0,x-west,.166,22.857)
  k.box(0xceccc2,center,.022,0,x-west,.033,22.607)
  for(const s of sides)k.box(0x5e7183,center+3.719*s,.041,0,.341,.015,22.62)
  const door=display(r,west,0,-pi/2)
  door.box(0xe9e7de,0,3.289,0,3.386,1.834,.184)
  plaque(door,0,2.957,.157,4.165,.772,'МУЗЕЙ СПОРТИВНОЙ СЛАВЫ',blue,'РЕСПУБЛИКА МАРИЙ ЭЛ')
  const board=display(r,x,0,-pi/2)
  plaque(board,0,1.996,.128,3.551,.816,'СПОРТИВНАЯ ИСТОРИЯ',blue,'МАРИЙ ЭЛ')
  const bust=display(r,x-1.773,0,-pi/2)
  bust.block(0,0,.911,.911)
  bust.box(0xedebe3,0,.627,0,.693,1.254,.702)
  bust.box(0x373534,0,1.278,0,.771,.058,.761)
  bust.ball(0x956b45,0,1.556,0,.477,.478,.472)
  for(let i=0;i<5;i++)bust.box(0x674832,.141*Math.sin(i*pi/2.5),1.539,.141*Math.cos(i*pi/2.5),.111,.107,.116,0,.14)
  r.canopy=(u,v)=>u>west-.23&&Math.abs(v)<11.62?
    Math.abs(u-west)<.37&&Math.abs(v)<1.569?2.287:3.817:r.height-1.659
}
function ceiling(r){
  const {width:w,depth:d,height:h,kit:k}=r
  const n=14
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    for(let i=0;i<12;i++){
      const z=d*(i/12-.5),Z=z+d/12
      const top=u=>h-1-2.85*(2*u/d)**2
      const a=top(z),b=top(Z)
      segment(k,white,x,a,z,x,b,Z,.311)
      segment(k,white,x,a-1.51,z,x,b-1.51,Z,.17)
      segment(k,white,x,a-1.51*(i%2),z,x,b-1.51*(1-i%2),Z,.132)
      if(i%2&&i>1&&i<11){
        k.box(0x778383,x,a-1.75,z,1.959,.453,.856)
        k.lamp(0xfffce9,x,a-1.98,z,1.791,.077,.723)
      }
    }
    for(const s of sides){
      k.box(blue,x,(h-3.612)/2,s*(d/2-.224),.456,h-3.612,.349)
      k.box(white,x,7.873,s*(d/2-.444),.535,.102,.862)
    }
  }
  for(const z of [-18,-11,-4,4,11,18])k.box(blue,0,h-2.527,z,w,.299,.271)
  for(const s of sides){
    const f=display(r,0,s*d/2,s>0?pi:0)
    for(let j=0;j<3;j++)f.box(0x3569a2,0,4.032+3.214*j,.074,w,1.185,.146)
    for(let i=-3;i<=3;i++)if(i)plaque(f,i*11.967,6.126,.367,10.22,1.413,
      i%2?'ЙОШКАР-ОЛА':'МАРИЙ ЭЛ',i%2?blue:0x287991)
  }
  const screen=display(r,w/2,0,-pi/2)
  for(let j=0;j<4;j++)screen.box(0x316ca6,0,2.662+3.378*j,.078,d,1.278,.145)
  plaque(screen,0,10.926,.426,13.859,5.51,'МАРИЙ ЭЛ',0x183a68,'ЛЕДОВЫЙ ДВОРЕЦ')
  const flags=display(r,w/2-2,-14.27,-pi/2)
  for(let j=0;j<3;j++)flags.box([white,blue,red][j],0,11.97-j*1.621,0,7.321,1.634,.112)
}
export function mainIce(r){
  spectators(r)
  ceiling(r)
  museum(r)
  for(const s of sides){
    r.kit.box(ink,30.22,1.528,s*1.526,.101,3.067,.109)
    r.block(30.22,s*1.526,.101,.109)
  }
}
