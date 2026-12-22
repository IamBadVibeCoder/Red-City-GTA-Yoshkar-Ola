import {display} from './retail-fixtures.js'
import {clockFace} from './station-board.js'
import {text} from './press.js'
import {espresso} from './food-display.js'
import {dance} from './night-dance.js'
import {tables66,rack66,lounge66} from './bar-dining66.js'

const iron=0x251e1d,metal=0xa4978a,dark=0x4c3021,cognac=0x734728,blue=0x2e5966
const pi=Math.PI,sides=[-1,1]
function label(c,w,h){
  c.fillStyle='#212021';c.fillRect(0,0,w,h)
  text(c,'НА, СТОЙ-КА!',w*.5,h*.373,w*.91,'900 54px sans-serif','#fcc633')
  text(c,'Н А С Т О Е Ч Н А Я',w*.5,h*.806,w*.842,'bold 22px serif','#ddc9a9')
}
function picture(c,w,h){
  c.fillStyle='#c6b086';c.fillRect(0,0,w,h)
  c.fillStyle='#5e382d';c.fillRect(0,h*.627,w,h*.4)
  for(let i=0;i<9;i++){
    const x=(i+.5)*w/9,y=h*(.293+.058*Math.sin(i*2.7))
    c.fillStyle=['#a03d27','#466a63','#4e4248'][i%3]
    c.fillRect(x-16,y,33,h*.286)
    c.fillStyle='#f6d092';c.beginPath();c.arc(x,y-5,14,0,2*pi);c.fill()
    c.fillStyle='#3f3227';c.fillRect(x-15,y-18,30,7)
    for(const s of sides)c.fillRect(x+s*4,y-8,3,3)
    c.fillStyle='#f5e1bb';c.fillRect(x-17,h*.664,34,h*.068)
  }
  c.fillStyle='#f0daac';c.fillRect(w*.09,h*.864,w*.82,h*.048)
}
function decanters(f,u){
  const colors=[0xf1d78d,0xb02c26,0xd66a25,0xefb747,0xad6e36,0x768034]
  f.box(0x935c34,u,1.311,.092,2.553,2.329,.162)
  for(let i=0;i<3;i++){
    const y=.876+i*.536
    f.box(cognac,u,y,.222,2.58,.056,.348)
    f.lamp(0xffc583,u,y+.44,.258,2.36,.018,.047)
    for(let j=0;j<7;j++){
      const x=u+(j-3)*.338,color=colors[(j+3*i)%6]
      f.box(color,x,y+.159,.242,.19,.261,.187)
      f.rod(color,x,y+.321,.242,.067,.135,.067)
      f.box(0xdbcdb0,x,y+.396,.242,.118,.074,.083)
      f.box(0xffe6b2,x-.072,y+.156,.341,.013,.205,.012)
    }
  }
  f.block(u,.211,2.567,.416)
}
function bar(r){
  const z=r.zCounter,back=display(r,0,-r.depth/2),top=lounge66(r,0,z,5.641,blue,dark)
  for(let j=0;j<7;j++){
    const u=.783*(j-3)
    top.box(0x234a58,u,.52,.386,.664,.689,.033)
    top.box(blue,u,.521,.409,.593,.625,.034)
  }
  rack66(back,1.582,2.441,cognac,0xe5ac61)
  decanters(back,-1.653)
  espresso(r.kit,1.311,1.01,z-.047,0xc0ad9a)
  const c=0xe6d6ba
  for(let i=0;i<5;i++)top.rod(c,.995+i*.153,1.566,-.074,.095,.07,.092)
  back.label('stoika-sign',430,115,label,0,2.964,.182,3.396,.867,false)
  back.label('banquet66',349,175,picture,-4.257,1.829,.081,2.349,1.421)
  back.box(0x52412c,-4.257,1.823,.03,2.477,1.544,.073)
  back.box(cognac,-4.257,.446,.411,2.233,.892,.816)
  back.block(-4.257,.412,2.241,.839)
  for(let i=0;i<5;i++)back.rod(0x6a8b86,-4.979+i*.359,1.034,.503,.171,.282,.163)
  const clock=r.clock={minute:0,tick(t){
    const minute=Math.floor(t)%1440
    if(minute===clock.minute)return false
    clock.minute=minute
    return true
  }}
  clockFace(r,clock,4.118,2.295,-r.depth/2+.189,.675,true)
}
function music(r){
  const f=display(r,r.width*.5,0,-pi/2)
  f.box(iron,0,.512,.654,3.896,1.024,.929)
  f.box(cognac,0,1.044,.676,3.967,.07,1.055)
  f.block(0,.635,3.986,1.185)
  for(let i=-9;i<=9;i++){
    const u=i*.203
    f.box(dark,u,.501,1.111,.081,.886,.09)
    f.box(0x916746,u,.462,1.172,.026,.713,.029)
  }
  for(const s of sides){
    const u=2.443*s
    f.box(0x1d1b1b,u,.735,.552,.762,1.47,.687)
    f.block(u,.456,.791,.959)
    for(const y of [.394,1.044]){
      f.rod(0x4d4644,u,y,.891,.541,.024,.541,0,0,pi*.5)
      f.rod(iron,u,y,.918,.46,.044,.46,0,0,pi*.5)
      f.ball(0x382f2a,u,y,.946,.188,.18,.093)
    }
    const x=s*.698
    f.box(0x22232a,x,1.131,.611,.638,.105,.539)
    f.rod(metal,x,1.189,.624,.413,.023,.413)
    f.rod(iron,x,1.201,.624,.376,.022,.376)
    f.rod(s<0?0xc4442a:0x36668a,x,1.216,.624,.161,.011,.161)
  }
  f.box(iron,0,1.152,.62,.659,.14,.561)
  for(let i=0;i<7;i++){
    const x=.078*(i-3)
    f.lamp(i%2?0xf24522:0x70cac9,x,1.232,.451,.044,.021,.046)
    f.box(metal,x,1.245,.597,.049,.048,.045)
  }
  dance(r,f)
}
export function stoika66(r){
  const k=r.kit,w=r.width,d=r.depth,h=r.height
  const side=display(r,-w/2,0,pi/2)
  for(let i=0;i<16;i++)side.box(0xdacbb5,0,.116+i*.231,.048,d,.224,.081)
  const frames=[0x724032,0x72583e,0x4b625d]
  for(let i=0;i<5;i++){
    const u=(i-2)*2.144
    side.box(iron,u,1.748,.124,1.379,1.408,.083)
    side.box(frames[i%3],u,1.748,.172,1.276,1.306,.045)
    side.label('banquet66',349,175,picture,u,1.748,.204,1.221,.749)
  }
  const beam=h-.195
  for(const z of [-3.321,0,3.321]){
    k.box(dark,0,beam,z,w,.314,.294)
    for(const s of sides){
      if(s>0&&z===0)continue
      const x=(w/2-.157)*s
      k.box(cognac,x,beam/2,z,.254,beam,.243)
      k.box(cognac,x-s*.582,beam-.588,z,.151,1.64,.173,0,-s*.762)
      r.block(x,z,.337,.306)
    }
  }
  for(let j=0;j<5;j++){
    const x=(j-2)*1.47
    k.box(iron,x,h-.47,0,.014,.014,d-.517)
    for(let i=-5;i<=5;i++){
      const z=1.074*i,y=h-.736-.118*Math.cos(i*.9+j)
      k.rod(iron,x,(h-.469+y)*.5,z,.024,h-.472-y,.022)
      k.rod(0x82412c,x,y,z,.073,.131,.075)
      k.lamp((i+j)%3?0xffba70:0xffe3af,x,y-.109,z,.078,.115,.084)
    }
  }
  for(const z of [-3.155,-.139,2.884])tables66(r,-4.16,z,0,z<0)
  tables66(r,-2.286,1.961,0)
  tables66(r,3.638,4.689,0)
  bar(r)
  music(r)
}
