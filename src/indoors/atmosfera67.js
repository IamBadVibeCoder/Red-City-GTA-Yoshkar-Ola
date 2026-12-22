import {display,desk} from './retail-fixtures.js'
const black=0x1f2121,oak=0x995831,sage=0x829087,dark=0x232527,brass=0xad935c
const sides=[-1,1],pi=Math.PI

function leafPanel(c,w,h){
  c.fillStyle='#192d24';c.fillRect(0,0,w,h)
  for(let i=0;i<870;i++){
    const x=(i*89.528)%w,y=(i*53.229)%h
    c.fillStyle=['#243624','#52613a','#213d26','#5d713d','#2d421d','#1b371d'][i%6]
    c.beginPath();c.ellipse(x,y,4.2,12.8,Math.sin(i*3.438),0,pi*2);c.fill()
  }
  c.shadowBlur=15;c.shadowColor='#ffcf39';c.strokeStyle='#ffde75';c.lineWidth=4
  for(let i=0;i<3;i++){
    const d=w*(.147-i*.034)
    c.beginPath();c.moveTo(w/2-d,h*.669-i*14);c.lineTo(w/2,h*.138+i*19)
    c.lineTo(w/2+d,h*.669-i*14);c.lineTo(w/2-.307*d,h*.669-i*14);c.stroke()
  }
  c.fillStyle='#ffef9f';c.textAlign='center';c.font='bold 30px sans-serif'
  c.fillText('A T M O S F E R A',w/2,h*.886)
}

function couch(f,s){
  const z=s*.836
  f.box(black,0,.259,z,1.888,.118,.681)
  for(const t of sides){
    const u=t*.466
    f.box(sage,u,.388,z,.918,.184,.707)
    f.box(0x75837a,u,.677,z+s*.348,.92,.592,.165,0,0,.124*s)
    const x=t*.924
    for(const k of sides)f.box(black,x,.337,z+k*.311,.04,.67,.041)
    f.box(black,x,.68,z,.057,.043,.746)
    f.box(black,x,.12,z,.051,.035,.68)
  }
}
function booth(r,x,z,occupied){
  const k=display(r,x,z)
  for(const s of sides){
    couch(k,s)
    const u=.554*s
    for(const t of sides)k.box(black,u,.35,.246*t,.049,.692,.053)
    k.box(black,u,.031,0,.066,.059,.632)
    if(occupied)r.waiting.push({
      variant:s===1?10:17,x,z:z+s*.756,yaw:s===1?0:pi,seated:.48,speed:0,phase:s>0?1.509:2.398,
      table:{snack:true,side:s,height:.726,distance:.756}
    })
  }
  k.box(oak,0,.696,0,1.49,.065,.713)
  k.box(0x643a25,0,.73,0,1.486,.006,.02)
  k.rod(0x323837,.247,.814,.073,.198,.164,.188)
  k.rod(black,.247,.91,.073,.172,.028,.169)
  k.rod(0x1b1716,.247,.936,.073,.039,.037,.039)
  k.rod(0x909088,.122,.842,.073,.043,.134,.043,0,.992)
  for(const s of sides){
    k.rod(0x1f2726,-.237,.778,s*.198,.106,.099,.108)
    k.rod(0x976541,-.237,.827,s*.198,.076,.008,.075)
  }
  k.block(0,0,1.932,2.573)
}
function planter(f,x,z){
  f.box(black,x,.328,z,1.922,.644,.421)
  f.box(0x432d24,x,.65,z,1.865,.015,.387)
  for(let j=0;j<16;j++){
    const u=x-.832+j*.11
    for(const s of sides)f.box([0x69833e,0x405725,0x64813a][j%3],u,.73+j%3*.037,z+s*.08,
      .079,.252+j%4*.029,.085,.761*j,s*.444,.472*s)
  }
  f.block(x,z,1.942,.427)
}
function screen(f,u){
  f.box(black,u,1.735,.118,1.831,1.061,.12)
  f.box(0x435865,u,1.735,.184,1.739,.945,.017)
  for(let j=0;j<7;j++){
    const x=u-.743+j*.249
    f.box(0x293d44,x,1.42,.196,.24,.254+j%3*.154,.016)
    f.lamp(0xe4c583,x,1.37,.208,.121,.043,.011)
  }
  f.lamp(0xe9c77f,u+.468,1.963,.207,.163,.161,.018)
}
export function atmosfera67(r){
  const {width:w,depth:d,height:h,kit:k}=r
  r.lighting.color.set(0xdad7ca)
  const back=display(r,0,-d/2),left=display(r,-w/2,0,pi/2),right=display(r,w/2,0,-pi/2)
  for(const f of [left,right,back]){
    const len=f===back?w:d
    f.box(dark,0,h*.5,.033,len,h,.066)
    f.box(black,0,.203,.047,len,.405,.071)
  }
  back.label('atm67-leaves',512,264,leafPanel,0,1.941,.091,3.407,1.755,false)
  for(const s of sides){
    const x=s*2.186
    back.box(0x493126,x,1.499,.138,.778,2.359,.208)
    for(let i=0;i<4;i++){
      const y=.673+i*.505
      back.box(oak,x,y,.223,.807,.063,.331)
      back.lamp(0xffdf99,x,y+.414,.245,.751,.023,.082)
      for(let j=-1;j<=1;j++){
        back.rod([0x4c5937,0x664337,black][j+1],x+j*.24,y+.182,.23,.166,.294,.166)
        back.rod(brass,x+j*.24,y+.335,.23,.169,.034,.169)
      }
    }
    back.block(x,.196,.821,.392)
  }
  desk(r,black,oak,4.873)
  const bar=display(r,0,r.zCounter)
  for(let j=0;j<29;j++)bar.box(0x35312d,-2.31+j*.165,.451,.401,.071,.587,.041)
  bar.lamp(0xffde95,0,.932,.425,4.71,.031,.042)
  for(const s of sides){
    const x=s*3.201
    booth(r,x,-2.309,s===1)
    booth(r,x,1.134,s===-1)
    booth(r,x,4.574,false)
    const f=s<0?left:right
    for(const z of [-.586,2.849])planter(bar,x,z-r.zCounter)
    for(const z of [-2.309,1.134,4.574]){
      const u=z*s
      if(s>0||z===1.134)screen(f,u)
      else f.label('atm67-leaves',512,264,leafPanel,u,1.849,.096,2.28,1.178,false)
    }
    k.box(black,x,h-.1,.533,.095,.134,d-1.144)
    for(let j=0;j<7;j++){
      const z=1.726*j-4.635
      k.rod(black,x,h-.244,z,.17,.237,.17)
      k.lamp(0xfff0d7,x,h-.375,z,.144,.034,.144)
    }
  }
  for(let i=-16;i<=16;i++)k.box(0x232424,i*.283,h-.038,0,.034,.071,d-.057)
}
