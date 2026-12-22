import {SphereGeometry,MeshLambertMaterial} from 'three'
import {display} from './retail-fixtures.js'
import {text} from './press.js'
import {coachSign,pi,sides,red,blue,chrome,ink,white,segment,arc} from './sport-floor.js'
import {trial,scorecard,prop} from './sport-trial.js'

const aqua=0x65bfb9,pad=0x366caf,milk=0xeed7b2,slate=0x50687a
function mural(f){
  f.label('gymnastics-sky',756,293,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#749db6');sky.addColorStop(.618,'#dde3e5');sky.addColorStop(1,'#6e888d')
    g.fillStyle=sky;g.fillRect(0,0,w,h)
    // A hand-drawn frieze of gables, clock towers and their reflections.
    for(let i=0;i<34;i++){
      const tall=i===3||i===20||i===28,x=22*i,H=tall?81:32+12*Math.sin(i*3.79)
      g.fillStyle=tall?'#913524':['#e6d4ad','#a46146','#c57951'][i%3]
      g.fillRect(x,230-H,22,H)
      g.fillStyle='#45524d';g.beginPath();g.moveTo(x,230-H);g.lineTo(x+11,230-H*(tall?1.52:1.28));g.lineTo(x+22,230-H);g.fill()
      for(let j=0;j<3;j++)for(let a=0;a<3;a++)g.fillRect(x+4+j*6,229-(a+1)*H/4,3,5)
      g.fillStyle='rgba(151,99,63,.3)';g.fillRect(x,241,16,H/2)
    }
    text(g,'Республика Марий Эл',w*.5,h*.249,w*.83,'italic 46px Georgia',0x375364)
    g.fillStyle='#386256';g.fillRect(0,229,w,8)
    for(let i=0;i<270;i++){g.fillStyle=i%2?'#9db0b2':'#cfdbd9';g.fillRect(379+371*Math.sin(i*14),237+i%56,31,1)}
  },0,3.015,.056,14.611,5.68,true)
}
function fittings(room){
  const {width:w,depth:d,kit:k}=room
  for(const s of sides){
    const f=display(room,s*w/2,0,-s*pi/2)
    for(let j=0;j<17;j++){
      const u=(j-8)*4.259
      f.box(0xa6c8d6,u,6.426,.091,3.992,2.658,.128)
      for(const h of [5.07,6.389,7.764])f.box(white,u,h,.169,3.991,.066,.132)
      for(const a of [-1,0,1])f.box(white,u+a*1.969,6.462,.191,.064,2.719,.042)
    }
    for(const y of [1.052,3.49])f.box(aqua,0,y,.048,d,.197,.082)
    for(let j=0;j<4;j++)f.box(0x9ca5a6,0,2.383+j*.179,.182,d,.124,.091)
    for(const u of [-26,23]){
      f.block(u,.293,1.306,.563)
      f.box(0x8c999b,u,4.849,.27,1.248,9.698,.484)
      for(let j=1;j<=6;j++)f.box(chrome,u,j*1.407,.509,1.347,.033,.062)
      for(let j=0;j<6;j++)f.box(slate,u,1.178+.064*j,.521,1.06,.029,.03)
    }
  }
  // Standing room behind the last row, mint strips and railings.
  const f=display(room,-w/2,-13,pi/2)
  f.block(0,2.345,15.91,4.683)
  f.box(white,0,1.494,2.307,15.93,2.988,4.611)
  for(const h of [.481,2.586,2.921])f.box(aqua,0,h,4.629,15.93,.126,.055)
  for(let j=0;j<5;j++){
    const y=3.01+.311*j,v=4.066-j*.793
    if(j)f.box(slate,0,y-.156,v,15.912,.313,.829)
    for(let i=-12;i<=12;i++){
      if(!i)continue
      const u=.623*i,color=j===4?0x2a8865:white
      f.box(color,u,y+.338,v,.484,.116,.444)
      f.box(color,u,y+.609,v-.196,.493,.472,.082,0,0,-.155)
      f.box(ink,u,y+.157,v,.081,.307,.183)
    }
  }
  for(const y of [3.257,3.724,4.001])f.box(chrome,0,y,4.592,15.954,.05,.077)
  for(let i=-7;i<=7;i++)f.box(chrome,i*1.107,3.493,4.598,.054,1.043,.065)
  const end=display(room,-8.512,d/2,pi)
  mural(end)
  for(let j=0;j<5;j++)end.box(aqua,-17.65,2.576+j*.524,.056,16.366,.122,.082)
  for(let j=0;j<6;j++)k.box(0x959b99,-14+j*5.478,8.231,d/2-.157,.059,3.434,.059)
}
function beam(r,x,z){
  const f=display(r,x,z)
  f.block(0,0,5.052,.733)
  f.box(0xd0a780,0,1.23,0,5.01,.196,.183)
  for(const s of sides)for(const v of sides){
    segment(f,red,s*1.976,.095,.35*v,s*1.824,1.157,0,.117)
    f.box(ink,s*1.976,.089,.345*v,.25,.085,.149)
  }
}
function bars(r,x,z){
  const f=display(r,x,z)
  f.block(0,0,3.92,4.57)
  f.box(pad,0,.069,0,4,.141,5)
  for(const s of sides){
    const v=s*.926,h=v<0?2.492:1.738
    for(const a of sides){
      const u=a*1.285
      f.rod(red,u,h/2,v,.093,h,.093)
      f.box(chrome,u,h-.196,v,.097,.238,.095)
      f.box(red,u,.153,v,.47,.128,.321)
      segment(f,chrome,a*1.909,.218,s*2.186,u,h-.221,v,.021)
    }
    f.rod(milk,0,h,v,.063,2.668,.063,0,pi/2)
  }
}

function toss(r){
  const x=r.width/2-2.936,o={x,z:0},f=display(r,x+2.271,0,-pi/2)
  const ball=prop(r,'Гимнастический мяч',new SphereGeometry(.13,18,12),
    new MeshLambertMaterial({color:0xb62253}))
  const show=scorecard(r,f,'Бросок и ловля',0,2.183,.178,2.056)
  f.block(0,.122,2.181,.312)
  for(const s of sides)f.box(slate,s*.96,1.061,.124,.063,2.094,.083)
  coachSign(f,0,.609,.131,1.947,'01','ЛОВЛЯ','Лови на спуске')
  f.box(0x239066,0,1.388,.176,1.842,.571,.091)
  for(const y of [1.119,1.648])f.box(white,0,y,.228,1.841,.039,.037)
  arc(r.kit,0xffd669,x,0,.51,0,2*pi,.042,.024)
  const state=ball.userData
  let clock=0,flight=0,best=0,turn=0
  function pose(h=1.152){ball.position.set(x+1.528,h,.429)}
  function reset(){
    pose()
    clock=0;turn=0
    state.ready=false;state.best=best
    show('Лови мяч','Серия за визит  '+best)
  }
  function launch(){
    clock=0;flight=.827+Math.sin(turn*11.37)*.092
    state.phase='toss'
    state.ready=false
    pose()
    show(turn?'Серия  '+turn:'Бросок','Лови на зелёной полосе')
  }
  function miss(cue){
    cue.note(4);cue.result(false)
    show('Промах','Серия  '+turn,0xff8862)
    state.phase='result';state.ready=false;clock=0
    pose(.154)
    return 'Мимо! Серия · '+turn
  }
  trial(r,o,state,{
    reset,
    prompt(){return state.phase==='idle'?'Ловля мяча':state.phase==='result'?'Повторить':state.ready?'Поймать!':'Следи за мячом'},
    press(cue){
      if(state.phase==='toss'){
        if(!state.ready)return miss(cue)
        turn++;state.best=best=Math.max(turn,best);cue.note(17);cue.result(true)
      }else turn=0
      launch()
      return turn?'Поймано подряд · '+turn:'Нажми ещё раз, когда мяч опустится на зелёную полосу.'
    },
    step(dt,cue){
      clock+=dt
      if(state.phase==='result'){if(clock>1.8)cue.stop();return}
      const h=1.152+4.905*clock*(flight-clock)
      if(h<.164){cue.hint(miss(cue));return}
      state.ready=clock>flight*.5&&h>=.957&&h<=1.656
      pose(h)
    }
  })
}
export function gymnastics(r){
  const {kit:k}=r
  fittings(r)
  // Two distinct floors. Keep the centre line from reception to the
  // entrance and the cross aisle to the rhythm exercise free.
  k.box(red,-8.71,.008,26.327,15.16,.031,15.497)
  k.box(0xecd2a2,-8.71,.028,26.327,14.21,.026,14.21)
  k.box(0x9dc6e4,8.564,.011,20.53,14.913,.034,14.988)
  for(const s of sides){
    k.box(0x9c463e,-8.71+6.531*s,.048,26.327,.057,.015,13.119)
    k.box(0x9c463e,-8.71,.048,26.327+6.531*s,13.119,.015,.057)
    k.box(red,8.564+7.443*s,.038,20.53,.168,.026,14.973)
    k.box(red,8.564,.038,20.53+7.443*s,14.97,.026,.188)
  }
  for(let j=0;j<7;j++)k.box(0x9fc6e5,-8.42,.022,4+j*1.837,12.764,.04,1.814)
  for(const z of [5.3,9.82])beam(r,-7.77,z)
  for(const [x,z] of [[4.39,7.74],[11.3,7.74],[-6.175,-22.77],[-7.55,-12.519]])bars(r,x,z)
  for(const [x,z] of [[14.354,-28],[-14,-28],[14.354,30.54],[-5.66,14.5]]){
    r.block(x,z,3.171,1.863)
    for(let j=0;j<7;j++){
      const c=j>4?red:pad
      k.box(c,x+.052*Math.sin(12*j),.116+j*.217,z,3.075,.209,1.839)
      for(const s of sides)k.box(ink,x+s*.576,.107+j*.217,z+.928,.287,.038,.019)
    }
  }
  const pit=display(r,8.1,-21.673)
  pit.block(0,0,7.246,3.728)
  pit.box(0xc8bd98,0,.229,0,7.066,.458,3.557)
  for(let i=0;i<20;i++)for(let j=0;j<10;j++){
    const q=Math.sin(i*27+j*183)
    pit.box(i%3?0xffefc3:0xf7edd5,(i-9.5)*.352,.533+.1*q,(j-4.5)*.35,.352,.351,.353,q,.384*q,.594*q)
  }
  for(const s of sides){
    pit.box(pad,0,.348,s*1.859,7.374,.701,.242)
    pit.box(pad,3.617*s,.348,0,.21,.701,3.54)
  }
  const vault=display(r,8.09,-16.983)
  vault.block(0,0,1.26,1.57)
  vault.box(0x365b93,0,.273,0,1.226,.55,1.414)
  vault.box(0xe4b82f,0,.802,0,.51,.979,.468)
  vault.box(0xe1c79f,0,1.26,0,1.09,.212,1.41,0,0,.061)
  vault.box(0x658893,0,.012,6.42,1.91,.023,11.331)
  toss(r)
}
