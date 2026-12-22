import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {surface} from './retail-surface.js'
import {text} from './press.js'
import {metronome} from './sport-rhythm.js'
import {segment,blue,chrome,gray,ink,pi,red,sides,tan,white} from './sport-floor.js'

const wood=0x9b6641,green=0x408757,sun=0xecaa32,sky=0x6ab5c3
const palette=[0xff712e,0x297798,0xf0b249,0xc83548,0xb061a8,0x57974b]

export function climbing(room){
  const k=room.kit,g=surface(room,'Скалодром · нависание и грани')
  const half=room.width*.5
  const f=display(room,-half,-1.994,pi/2)
  const span=5.447
  const xAt=(i,j)=>(i-2)*span*.25+(i>0&&i<4?.243*Math.sin(j*2.7+i*2.2):0)
  const depth=(i,j)=>.476+j*.39+.254*Math.cos(i*1.912+j*.911)
  const colors=[0xca572e,0xe17e37,0x2d5391,0xe4b13b,0xbe373b,0x8a3962]
  f.block(0,1.154,span+.18,2.38)
  for(let i=0;i<4;i++){
    for(let j=0;j<3;j++){
      const point=(m,n)=>[xAt(m,n),.143+n*.81,depth(m,n)]
      const corners=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)]
      const shade=colors[(i+2*j)%colors.length]
      g.quad(...corners.map(v=>g.point(shade,...f.point(...v))))
      for(let l=0;l<2;l++)for(let q=0;q<3;q++){
        const key=q+3*l+6*j+18*i
        const a=.138+q*.336+.083*Math.cos(key*1.313)
        const b=.326+.434*l+.151*Math.sin(key*2.174)
        const [u,y,v]=corners[0].map((p,r)=>(1-b)*(p*(1-a)+corners[1][r]*a)+b*(corners[3][r]*(1-a)+corners[2][r]*a))
        const size=.129+.068*Math.abs(Math.sin(key*1.9))
        f.ball((key+1)%4?palette[(3*i+q+j+2)%palette.length]:white,
          u,y,v+.041,size*1.173,size*.865,.221,key*.158,key*.621,.446)
        f.rod(ink,u,y,v+.134,.027,.039,.026,0,0,pi/2)
      }
    }
    const a=depth(i,3),b=depth(i+1,3)
    const u=xAt(i,3),v=xAt(i+1,3)
    g.quad(g.point(ink,...f.point(u,2.572,a)),g.point(ink,...f.point(v,2.572,b)),
      g.point(ink,...f.point(v,2.572,0)),g.point(ink,...f.point(u,2.572,0)))
    const x=(i-1.5)*span/4
    f.box(i%2?0x4e5968:0x5c6275,x,.101,1.297,span/4-.008,.193,2.129)
  }
  for(const s of [0,4])for(let i=0;i<3;i++){
    const u=xAt(s,i),y=.143+.81*i
    g.quad(g.point(gray,...f.point(u,y,0)),g.point(gray,...f.point(u,y,depth(s,i))),
      g.point(gray,...f.point(u,y+.81,depth(s,i+1))),g.point(gray,...f.point(u,y+.81,0)))
  }
  g.finish()
  const back=display(room,half,-3.094,-pi/2)
  back.block(0,.271,1.727,.528)
  for(const s of sides)back.box(wood,s*.751,1.206,.221,.088,2.356,.092)
  for(let i=0;i<11;i++)back.rod(tan,0,.276+.214*i,.238,.064,1.53,.063,0,pi/2)
  for(let j=0;j<4;j++)k.box(j%2?0x4d5571:0x943133,half-.524,.12+.213*j,3.588,.749,.209,2.102)
  room.block(half-.524,3.588,.829,2.123)
  metronome(room,.224)
}

function skiRack(f,n){
  f.block(0,.353,n*.467,.683)
  for(const side of sides){
    f.box(ink,side*n*.232,.961,.391,.059,1.918,.048)
    f.box(gray,0,.778+side*.534,.148,n*.467,.079,.208)
  }
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*.454,c=palette[(i+2)%palette.length]
    for(const s of sides){
      const u=x+s*.079
      f.box(c,u,1.026,.317,.087,1.834,.043,0,.038*s)
      f.box(c,u-.037*s,1.969,.357,.08,.221,.046,0,0,.395)
      f.box(white,u,1.596,.356,.083,.167,.019,0,.043*s)
      f.box(ink,u,.867,.356,.086,.311,.043)
      f.box(chrome,u,.972,.388,.092,.057,.032)
      f.box(ink,u,.713,.394,.071,.061,.041)
    }
    f.rod(chrome,x+.16,.807,.432,.021,1.541,.019,0,.044)
    f.rod(ink,x+.13,1.471,.431,.036,.217,.037)
    f.rod(ink,x+.193,.193,.431,.138,.022,.134)
  }
}

function dayHire(f,code,n){
  f.block(0,.301,.51*n,.511)
  f.box(ink,0,1.102,.138,.507*n,1.992,.104)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*.505
    for(const y of [.377,.982,1.574]){
      const blue=0x3f6185
      f.box(chrome,x,y-.218,.327,.51,.036,.391)
      if(code==='forest-kit'){
        f.ball(i%2?0x60764f:0x515649,x,y,.340,.366,.377,.311)
        f.box(0x243849,x,y+.033,.463,.34,.155,.099)
        f.box(0x9fbccb,x,y+.062,.521,.26,.049,.008)
        for(const s of sides)f.box(ink,x+.051*s,y-.083,.48,.012,.049,.024)
      }else if(code==='ski'){
        for(const s of sides){
          f.box(ink,x+s*.101,y,.362,.143,.216,.188)
          f.ball(i%2?blue:ink,x+s*.101,y-.084,.436,.172,.143,.318)
          f.box(red,x+s*.101,y+.052,.466,.137,.033,.021)
          f.box(white,x+s*.101,y-.139,.396,.161,.027,.311)
        }
      }else{
        const ball=(i+Math.round(y*3))%2===0
        if(ball){
          f.ball(i%2?0xc47722:white,x,y-.031,.316,.411,.421,.415)
          f.rod(ink,x,y-.033,.313,.39,.015,.392,0,i)
        }else for(let j=0;j<3;j++){
          f.flare(j%2?0xe46713:0xe9a537,x,y-.048+.029*j,.311,.257,.293,.255)
          f.box(white,x,y-.195+.029*j,.311,.27,.021,.262)
        }
      }
    }
  }
}

export function lodge(room){
  const {width:w,depth:d,profile:p}=room
  const side=w/2
  if(p.code==='pass'){
    const f=display(room,-side,-.036,pi/2)
    dayHire(f,p.code,3)
    metronome(room,.828)
    return
  }
  const f=display(room,-side,-1.479,pi/2)
  if(p.code==='ski')skiRack(f,8)
  else dayHire(f,p.code,7)
  const g=display(room,side,-d*.281,-pi/2)
  dayHire(g,p.code,4)
  const wall=display(room,side,d*.247,-pi/2)
  plaque(wall,0,2.329,.152,2.723,.491,p.code==='ski'?'ОСЕННИЕ ТРОПЫ':'ПРОКАТ',p.accent)
  wall.block(0,.216,2.566,.493)
  for(let i=0;i<6;i++){
    const u=(i-2.5)*.435
    wall.box(i%2?0x5d7789:0x4a697c,u,.986,.286,.417,1.828,.418)
    wall.box(white,u,1.55,.503,.171,.112,.029)
    wall.rod(chrome,u+.117,1.116,.507,.064,.043,.064,0,0,pi/2)
    for(let j=0;j<5;j++)wall.box(ink,u,.244+.056*j,.509,.209,.017,.024)
  }
  metronome(room,-.238)
}
