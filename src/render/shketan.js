import {square,artsSteps,shketanColumns,stalls} from '../geo/academic-square.js'
import {lathe,oval} from './masonry.js'
import {venueWall,flank,caption,pavement} from './venue-parts.js'
import {face,sash,timber,cream,ivory,stone,brass,bronze,iron} from './academic-base.js'

const sand=0xe6b66f,warm=0xeabc76,red=0x9f252a,plinth=0x764b3c,granite=0x68544d
const {left,right,front,back,half,h,base,first,inner,outer,n,m}=artsSteps
const top=h+base,wall=18.41,apex=24.35,roof=0x666b6b,gold=0xf5c15f

function pillar(w,c){
  const {u,d}=c
  const side=c.square
  w.box(stone,u,top+.138,d,2.38,.276,2.38)
  w.box(cream,u,top+.298,d,2.191,.066,2.191)
  if(side){
    w.box(ivory,u,8.558,d,1.888,13.276,1.947)
    w.box(stone,u,14.481,d,2.027,.362,2.081)
  }else if(w.detail){
    lathe(w,ivory,u,top,d,[[.281,1.02],[.402,1.107],[.545,1.09],[.616,.999],
      [2.474,1.01],[12.109,.833],[12.18,.911],[12.33,.831]],12)
    lathe(w,0xd4cab5,u,top,d,[[12.331,.852],[12.69,.881],[13.17,1.039],[13.43,1.121]],10)
    lathe(w,cream,u,top,d,[[13.267,1.094],[13.327,1.181],[13.499,1.197]],10)
    for(let i=0;i<6;i++){
      const a=i/5*Math.PI+.17
      const x=u+Math.cos(a),z=d+Math.sin(a)
      w.bar(ivory,[u+(x-u)*.861,14.737,d+(z-d)*.861],[x+.066,15.003,z+.081],.107,4)
    }
  }else{
    w.cylinder(ivory,u,top+.303,d,1.022,12.251,.881,8)
    w.cylinder(0xebe4d9,u,14.325,d,.843,1.022,1.091,8)
  }
  w.box(ivory,u,15.344,d,2.346,.318,2.346)
  w.box(0xd0c3ac,u,15.61,d,2.425,.236,2.425)
}

function archWindow(w,u,y,d,width,h){
  const e=width/2,v=y+h-e
  if(!w.detail){
    w.arch(ivory,u,y-.113,d,width+.563,h+.415)
    w.arch(0x2d4150,u,y,d+.066,width,h)
    return
  }
  w.arch(ivory,u,y-.113,d,width+.563,h+.415)
  w.arch(0x51412e,u,y,d+.046,width,h)
  w.arch(0x2d4150,u,y+.096,d+.069,width-.234,h-.227)
  w.rect(iron,u,y+(v-y)*.57,d+.092,.135,(v-y)*1.028)
  w.rect(iron,u,v,d+.096,width-.148,.126)
  w.box(cream,u,y-.067,d+.094,width+.643,.159,.319)
  if(!w.detail)return
  for(const k of [-1,1]){
    w.rect(0x68503e,u+k*width*.196,y+(v-y)*.519,d+.095,.074,v-y)
    w.rect(0x68503e,u,y+(v-y)*(.53+k*.197),d+.091,width-.189,.069)
    w.bar(iron,[u,v,d+.116],[u+e*k*.707,v+e*.707,d+.116],.046,4)
  }
  w.ring(0x936444,u,v,d+.106,e*.43,e*.43-.054,10,0,Math.PI)
  w.box(ivory,u,y+h+.505,d+.108,.641,.731,.224)
}

function banner(w,u,d,bottom=5.968){
  // The repertory card is an original autumn motif, not a copied poster.
  w.box(0x802629,u,bottom+4.105,d,3.737,8.21,.059)
  if(!w.detail)return
  w.rect(red,u,bottom+4.162,d+.035,3.617,8.023)
  caption(w,u,bottom+6.438,d+.046,2.968,.866,'ШКЕТАН','#9f252a','#fff3d4')
  caption(w,u,bottom+5.681,d+.046,2.615,.442,'ТЕАТР ДРАМЫ','#9f252a','#ffce7e')
  caption(w,u,bottom+.858,d+.046,2.553,.471,'ОСЕНЬ • 2026','#9f252a','#fff1d2')
  w.ring(gold,u,bottom+3.377,d+.061,1.493,1.419,19)
  for(const k of [-1,1]){
    w.ring(cream,u+.476*k,bottom+3.449+k*.319,d+.087,.706,0,12,0,Math.PI*2,1.184)
    for(const j of [-1,1])w.ring(red,u+.476*k+j*.293,bottom+3.527+k*.319,d+.105,.164,0,7,0,Math.PI*2,.68)
    w.ring(red,u+.476*k,bottom+3.154+k*.372,d+.112,.322,.247,9,k>0?0:Math.PI,k>0?Math.PI:Math.PI*2)
  }
}

function pediment(w){
  const b=w.batch
  const nose=(u,y,d=.043)=>w.point(u,y,d)
  const tri=(d,c)=>b.quad(c,nose(-18.774,wall,d),nose(18.774,wall,d),nose(0,apex,d),nose(0,apex,d))
  tri(-64.279,warm)
  tri(.014,warm)
  for(const k of [-1,1]){
    const x=19.302*k
    b.quad(roof,nose(0,apex+.224,.303),nose(x,wall+.084,.303),
      nose(x,wall+.084,-64.626),nose(0,apex+.224,-64.626))
    w.bar(ivory,[0,apex+.076,.063],[x,wall-.067,.063],.292,6)
    w.bar(ivory,[0,apex+.076,-64.349],[x,wall-.067,-64.349],.259,5)
    w.bar(stone,[0,apex-.337,.04],[18.763*k,wall-.448,.04],.095,4)
    w.box(leadTrim,k*18.831,wall-.017,-32.12,.553,.256,64.654)
    if(w.detail)for(let i=0;i<24;i++){
      const u=.91+i*.733
      w.box(ivory,u*k,apex-.722-u*.318,.071,.261,.27,.39)
    }
  }
  w.box(stone,0,18.059,.063,37.962,.224,.438)
  w.box(ivory,0,18.199,.136,38.145,.128,.471)
  // Recess, white archivolt and a three-part sculptural group on the shelf.
  w.ring(cream,0,18.269,.044,14.317,0,32,0,Math.PI,.267)
  w.ring(0xbdb6a6,0,18.323,.083,13.458,0,28,0,Math.PI,.253)
  w.ring(0x53463b,0,18.361,.137,12.911,0,28,0,Math.PI,.245)
  w.ring(ivory,0,18.263,.188,14.011,13.572,27,0,Math.PI,.263)
  for(const k of [-1,1]){
    const a=6.548*k,r=12.916*k
    b.quad(0xe4ddca,nose(a,18.286,.161),nose(a,21.122,.161),nose(10.941*k,19.885,.161),nose(r,18.248,.161))
    w.box(cream,k*6.582,19.587,.244,.268,2.621,.338)
    w.box(ivory,k*10.334,18.586,.194,7.416,.41,.191)
  }
  w.box(stone,0,18.427,.456,8.298,.287,.829)
  w.box(ivory,0,19.202,.578,2.089,1.517,.422)
  w.ring(cream,0,19.951,.804,.993,0,12)
  w.ring(0xbbac8c,0,19.948,.838,.685,.61,12)
  w.box(ivory,0,20.979,.524,.271,.596,.347)
  for(const k of [-1,1]){
    const x=k*2.091
    lathe(w,ivory,x,18.587,.649,[[0,1.126,.498,.256*k],[.254,.872,.523,.317*k],
      [.92,.693,.491,.287*k],[1.176,.427,.291],[1.626,.567,.335],[1.87,.246,.235]],7)
    oval(w,cream,x,20.759,.683,.265,.368,.249,7)
    w.bar(ivory,[x,20.187,.711],[x+.721*k,19.608,.726],.158,6)
    w.bar(cream,[x+.721*k,19.608,.726],[x+.952*k,19.953,.726],.137,6)
    w.bar(cream,[x,20.096,.787],[x-.743*k,19.478,.94],.151,6)
    if(w.detail){
      w.bar(ivory,[x+.37*k,19.166,.69],[x+1.006*k,19.082,.69],.291,6)
      w.bar(ivory,[x+1.006*k,19.082,.69],[x+1.235*k,18.701,.69],.228,6)
      for(let j=0;j<4;j++)w.bar(cream,[x+.157*k,19.443,.982],[x+(j*.156+.542)*k,18.71,1.025],.068,4)
    }
  }
}
const leadTrim=0xa79e88

function portico(w){
  w.box(0xb39d7d,0,15.884,-6.308,37.332,.583,12.698)
  w.box(sand,0,17.119,-6.259,37.252,2.183,12.77)
  for(const [y,dy,d,c] of [[15.711,.171,.187,stone],[15.811,.153,.279,ivory],[16.19,.147,.156,cream],[17.987,.162,.277,ivory]]){
    w.box(c,0,y,-6.229,37.769,dy,12.736+d)
  }
  for(const c of shketanColumns)pillar(w,c)
  // The covered ceiling and recessed doors are part of the street scene.
  for(const u of [-15.58,-10.984,-6.502,-2.116,2.116,6.502,10.984,15.58]){
    w.box(ivory,u,15.64,-7.082,.206,.257,10.941)
    if(w.detail)w.cylinder(brass,u,15.344,-5.172,.271,.226,.173,6)
  }
  for(const d of [-2.149,-6.633,-11.276])w.box(stone,0,15.544,d,36.838,.14,.369)
  for(const x of [-5.514,0,5.514]){
    timber(w,x,top+.012,back+.034,1.823,3.238)
    archWindow(w,x,6.532,back+.071,2.824,6.634)
  }
  for(const u of [-8.514,-2.663,2.662,8.512]){
    w.box(cream,u,9.638,back+.122,.32,7.564,.247)
    w.box(iron,u,5.021,back+.317,.227,.514,.454)
    w.box(0xffcd83,u,5.02,back+.539,.163,.337,.044)
  }
  w.box(cream,0,6.281,back+.087,37.332,.257,.29)
  w.box(ivory,0,13.979,back+.087,37.332,.25,.303)
  for(const k of [-1,1]){
    w.box(iron,k*3.667,3.593,back+.11,.976,1.491,.163)
    w.rect(0xdec89e,k*3.667,3.593,back+.208,.838,1.334)
    w.box(bronze,k*9.711,3.971,back+.131,1.483,.696,.19)
    caption(w,k*9.711,3.971,back+.236,1.339,.401,k<0?'КАССА':'ТЕАТР','#39322c','#ecdb9a')
    if(w.detail)for(let j=0;j<5;j++)w.rect(0x997540,k*3.667,3.95-j*.187,back+.219,.711-j*.031,.041)
    sash(w,k*12.23,9.583,back+.065,1.717,4.873,k+2)
  }
  banner(w,0,back+.741)
  pediment(w)
}

function rear(w){
  const f=flank(w,.219,-64.239,Math.PI)
  f.len=37.42
  f.box(plinth,0,.49,.038,37.416,1.026,.155)
  for(let i=-5;i<=5;i++){
    const u=i*3.266
    if(i)sash(f,u,2.688,.07,1.433,2.741,i)
    else timber(f,0,0,.09,1.722,2.656)
    for(let j=1;j<=3;j++)sash(f,u,2.614+j*4.066,.093,1.437,2.289,i+j,0xacb7c3,true)
  }
  f.box(iron,0,2.95,.47,3.521,.178,1.124)
  caption(f,0,3.496,.158,3.81,.778,'ВУАЛЯ','#66372b','#f2e7ca')
}

function theatreSteps(w){
  const stock=0x8e847c,nose=0xbbaea0
  w.box(stock,0,top*.5-.057,(front+back)*.5,right-left,top+.113,front-back+.21)
  w.box(0xb7aaa0,0,top-.041,(front+back)*.5,right-left+.142,.082,front-back+.281)
  pavement(w,-18.475,-6.266,18.475,-6.266,12.611,0x9f9084,top+.011)
  for(const {u,d} of shketanColumns){
    pavement(w,u-1.355,d,u+1.355,d,2.771,0x837467,top+.018)
  }
  for(let i=-3;i<=3;i++){
    const start=i*4.637
    face(w,sand,start,9.693,back+.023,4.662,17.249,3,.935)
  }
  const flight=(d,e,height,floor,count,width)=>{
    for(let i=0;i<count;i++){
      const t=d+(i+.5)*(e-d)/count,y=floor+height*(1-i/count)
      w.box(i%2?granite:stock,0,y-.167,t,width,.334,(e-d)/count+.007)
      w.box(nose,0,y-.025,t,width+.025,.05,(e-d)/count+.028)
      if(w.detail){
        w.rect(0x766c62,0,y-.037,t+(e-d)/count*.5+.023,width+.032,.068)
        pavement(w,-half+.056,t,half-.056,t,(e-d)/count-.019,0xc0ad9b,y+.006)
      }
    }
  }
  flight(front,first,h,base,n,half*2)
  flight(inner,outer,base,0,m,half*2)
  w.box(stone,0,base*.5-.016,(first+inner)*.5,half*2,base+.031,inner-first+.13)
  w.box(0xbab0a6,0,base-.035,(first+inner)*.5,half*2,.071,inner-first+.151)
  pavement(w,-half+.076,(first+inner)*.5,half-.076,(first+inner)*.5,inner-first,0xb4a799,base+.009)
  for(let i=1;i<13;i++)w.rect(0x78615d,-half+2*half*i/13,base*.43,inner,.029,base*.833)
  for(const k of [-1,1]){
    const u=k*half
    w.box(plinth,u,.345,(outer+first)*.5,.415,.747,outer-first+.205)
    w.box(0xad8370,u,.743,(outer+first)*.5,.451,.084,outer-first+.29)
    for(let i=0;i<13;i++){
      const d=front+(i+.5)*(first-front)/13,y=top+.251-h*i/13
      w.box(plinth,u,y*.5-.027,d,.427,y+.054,(first-front)/13+.015)
      w.box(0xac8273,u,y-.027,d,.463,.059,(first-front)/13+.027)
    }
  }
  for(const [x,d] of stalls){
    w.box(0x90614b,x,.48,d,2.775,1,.892)
    w.box(ivory,x,2.423,d,2.429,3.099,.421)
    w.box(0x54332b,x,2.328,d+.214,2.129,2.736,.048)
    w.box(cream,x,4.021,d,2.729,.238,.663)
    caption(w,x,3.286,d+.279,1.811,.481,'АФИША','#48251f','#fcdda8')
    caption(w,x,1.476,d+.279,1.824,.342,'ОКТЯБРЬ','#48251f','#f3d9b1')
    w.ring(red,x,2.421,d+.286,.488,0,13)
    w.ring(gold,x,2.421,d+.289,.299,.252,13)
  }
}

export function nationalStage(g,b,detail){
  const w=venueWall(g,b,detail,square)
  w.box(sand,0,wall*.5-.057,(back-64.246)*.5,37.429,wall+.114,64.246+back)
  for(const k of [-1,1]){
    const f=flank(w,18.727*k,(back-64.246)*.5,-k*Math.PI/2)
    f.len=64.246+back
    for(let i=-6;i<=6;i++){
      const x=f.len*i/13
      face(f,sand,x,9.722,.022,f.len/13+.017,16.854,3)
      if(!(k>0&&i===0))sash(f,x,3.984,.069,1.393,2.107,Math.abs(i))
      if(i>-5&&i<5)archWindow(f,x,6.718,.082,1.759,5.938)
      else sash(f,x,9.297,.08,1.419,2.88,i+7)
      sash(f,x,14.883,.083,1.314,1.479,i+3,0x899eaf,true)
      if(detail)f.box(ivory,x+f.len/26,9.506,.118,.218,14.637,.168)
    }
    for(const [y,h,c] of [[.913,1.92,plinth],[2.08,.226,stone],[6.281,.199,cream],
      [13.71,.232,cream],[16.687,.214,ivory],[17.931,.294,stone],[18.162,.289,cream]]){
      f.box(c,0,y,.092,f.len+.201,h,.253)
    }
    if(k>0)timber(f,0,.036,.201,1.878,3.142)
    if(detail)for(let i=0;i<31;i++)f.box(cream,(i-15)*1.62,17.635,.171,.318,.355,.251)
  }
  rear(w)
  theatreSteps(w)
  portico(w)
}
